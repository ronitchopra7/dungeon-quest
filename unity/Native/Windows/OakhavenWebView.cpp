#include <windows.h>
#include <wincrypt.h>
#include <wrl.h>
#include <WebView2.h>

#include <atomic>
#include <filesystem>
#include <fstream>
#include <memory>
#include <string>
#include <thread>

using Microsoft::WRL::Callback;
using Microsoft::WRL::ComPtr;
namespace fs = std::filesystem;

namespace {
constexpr DWORD MaxSaveBytes = 4 * 1024 * 1024;
constexpr wchar_t GameHost[] = L"oakhaven.game";
constexpr wchar_t GameUrl[] = L"https://oakhaven.game/index.html";
constexpr wchar_t ViewClass[] = L"OakhavenUnityWebView";
constexpr UINT CloseView = WM_APP + 15;

struct Session {
    fs::path html;
    fs::path data;
    std::atomic<HWND> child = nullptr;
    std::atomic<int> status = 0;
    std::atomic<bool> stopping = false;
    HWND unityWindow = nullptr;
    ULONGLONG deadline = 0;
    RECT windowRect{};
    RECT clientRect{};
    ComPtr<ICoreWebView2Controller> controller;
};

std::shared_ptr<Session> session;
std::thread viewThread;

std::wstring ToWide(const char* utf8) {
    if (!utf8 || !*utf8) return {};
    const int length = MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS, utf8, -1, nullptr, 0);
    if (length <= 1) return {};
    std::wstring value(length, L'\0');
    MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS, utf8, -1, value.data(), length);
    value.pop_back();
    return value;
}

std::string ToUtf8(const std::wstring& value) {
    const int length = WideCharToMultiByte(CP_UTF8, WC_ERR_INVALID_CHARS, value.data(),
        static_cast<int>(value.size()), nullptr, 0, nullptr, nullptr);
    if (length == 0 || length > MaxSaveBytes) return {};
    std::string bytes(length, '\0');
    WideCharToMultiByte(CP_UTF8, WC_ERR_INVALID_CHARS, value.data(), static_cast<int>(value.size()),
        bytes.data(), length, nullptr, nullptr);
    return bytes;
}

std::wstring SaveScript(const fs::path& data) {
    std::ifstream input(data / "oakhaven-save.json", std::ios::binary | std::ios::ate);
    const auto size = input.tellg();
    if (size <= 0 || size > MaxSaveBytes) return {};
    std::string bytes(static_cast<size_t>(size), '\0');
    input.seekg(0);
    if (!input.read(bytes.data(), static_cast<std::streamsize>(bytes.size()))) return {};
    DWORD length = 0;
    constexpr DWORD flags = CRYPT_STRING_BASE64 | CRYPT_STRING_NOCRLF;
    auto buffer = reinterpret_cast<const BYTE*>(bytes.data());
    if (!CryptBinaryToStringW(buffer, static_cast<DWORD>(bytes.size()), flags, nullptr, &length))
        return {};
    std::wstring base64(length, L'\0');
    if (!CryptBinaryToStringW(buffer, static_cast<DWORD>(bytes.size()), flags, base64.data(), &length))
        return {};
    base64.resize(wcslen(base64.c_str()));
    return L"window.oakhavenSave = '" + base64 + L"';";
}

void Save(const Session& state, const std::wstring& snapshot) {
    if (snapshot.size() > MaxSaveBytes) return;
    const auto bytes = ToUtf8(snapshot);
    if (bytes.empty()) return;
    const auto file = state.data / "oakhaven-save.json";
    const auto temp = state.data / "oakhaven-save.tmp";
    std::ofstream output(temp, std::ios::binary | std::ios::trunc);
    output.write(bytes.data(), static_cast<std::streamsize>(bytes.size()));
    output.close();
    if (!output || !MoveFileExW(temp.c_str(), file.c_str(), MOVEFILE_REPLACE_EXISTING | MOVEFILE_WRITE_THROUGH))
        OutputDebugStringW(L"Abyssal Ascent could not write the save file.\n");
}

HWND FindUnityWindow() {
    HWND result = nullptr;
    EnumWindows([](HWND window, LPARAM parameter) -> BOOL {
        DWORD pid = 0;
        GetWindowThreadProcessId(window, &pid);
        wchar_t className[80]{};
        GetClassNameW(window, className, 80);
        if (pid != GetCurrentProcessId() || !IsWindowVisible(window) ||
            (wcscmp(className, L"UnityWndClass") != 0 && wcscmp(className, L"UnityContainerWndClass") != 0))
            return TRUE;
        *reinterpret_cast<HWND*>(parameter) = window;
        return FALSE;
    }, reinterpret_cast<LPARAM>(&result));
    return result;
}

void SizeView(Session& state) {
    RECT client{}, window{};
    HWND child = state.child.load();
    if (!child || !GetClientRect(state.unityWindow, &client))
        return;
    if (state.controller)
        state.controller->put_IsVisible(!IsIconic(state.unityWindow));
    if (!EqualRect(&client, &state.clientRect)) {
        state.clientRect = client;
        SetWindowPos(child, nullptr, 0, 0, client.right, client.bottom, SWP_NOACTIVATE | SWP_NOZORDER);
    }
    if (GetWindowRect(state.unityWindow, &window) && !EqualRect(&window, &state.windowRect)) {
        state.windowRect = window;
        if (state.controller)
            state.controller->NotifyParentWindowPositionChanged();
    }
}

LRESULT CALLBACK ViewProcedure(HWND hwnd, UINT message, WPARAM wparam, LPARAM lparam) {
    if (message == WM_NCCREATE) {
        auto args = reinterpret_cast<CREATESTRUCTW*>(lparam);
        SetWindowLongPtrW(hwnd, GWLP_USERDATA, reinterpret_cast<LONG_PTR>(args->lpCreateParams));
    }
    auto state = reinterpret_cast<Session*>(GetWindowLongPtrW(hwnd, GWLP_USERDATA));

    switch (message) {
    case WM_SIZE:
        if (state && state->controller) {
            RECT bounds{};
            GetClientRect(hwnd, &bounds);
            state->controller->put_Bounds(bounds);
        }
        break;
    case WM_SETFOCUS:
        if (state && state->controller)
            state->controller->MoveFocus(COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC);
        break;
    case WM_TIMER:
        if (state) {
            SizeView(*state);
            if (state->status == 0 && GetTickCount64() >= state->deadline)
                state->status = -2;
        }
        return 0;
    case CloseView:
        DestroyWindow(hwnd);
        return 0;
    case WM_DESTROY:
        PostQuitMessage(0);
        return 0;
    }

    return DefWindowProcW(hwnd, message, wparam, lparam);
}

HRESULT ConfigureView(const std::shared_ptr<Session>& state, ICoreWebView2Controller* controller) {
    state->controller = controller;
    ComPtr<ICoreWebView2> browser;
    HRESULT result = controller->get_CoreWebView2(&browser);
    if (FAILED(result)) return result;

    ComPtr<ICoreWebView2_3> mapped;
    result = browser.As(&mapped);
    if (FAILED(result)) return result;
    result = mapped->SetVirtualHostNameToFolderMapping(GameHost, state->html.parent_path().c_str(),
        COREWEBVIEW2_HOST_RESOURCE_ACCESS_KIND_DENY_CORS);
    if (FAILED(result)) return result;

    ComPtr<ICoreWebView2Settings> settings;
    if (SUCCEEDED(browser->get_Settings(&settings))) {
        settings->put_AreDefaultContextMenusEnabled(FALSE);
        settings->put_AreDevToolsEnabled(FALSE);
        settings->put_IsZoomControlEnabled(FALSE);
        ComPtr<ICoreWebView2Settings3> accelerators;
        if (SUCCEEDED(settings.As(&accelerators)))
            accelerators->put_AreBrowserAcceleratorKeysEnabled(FALSE);
    }

    EventRegistrationToken token{};
    result = browser->add_NavigationStarting(Callback<ICoreWebView2NavigationStartingEventHandler>(
        [](ICoreWebView2*, ICoreWebView2NavigationStartingEventArgs* args) -> HRESULT {
            LPWSTR uri = nullptr;
            if (SUCCEEDED(args->get_Uri(&uri))) {
                args->put_Cancel(!uri || wcscmp(uri, GameUrl) != 0);
                CoTaskMemFree(uri);
            }
            return S_OK;
        }).Get(), &token);
    if (FAILED(result)) return result;
    browser->add_NewWindowRequested(Callback<ICoreWebView2NewWindowRequestedEventHandler>(
        [](ICoreWebView2*, ICoreWebView2NewWindowRequestedEventArgs* args) -> HRESULT {
            return args->put_Handled(TRUE);
        }).Get(), &token);
    const std::weak_ptr<Session> weak = state;
    result = browser->add_WebMessageReceived(Callback<ICoreWebView2WebMessageReceivedEventHandler>(
        [weak](ICoreWebView2*, ICoreWebView2WebMessageReceivedEventArgs* args) -> HRESULT {
            const auto current = weak.lock();
            if (!current || current->stopping) return S_OK;
            LPWSTR origin = nullptr;
            if (FAILED(args->get_Source(&origin))) return S_OK;
            const bool trusted = origin && wcscmp(origin, GameUrl) == 0;
            CoTaskMemFree(origin);
            if (!trusted) return S_OK;
            LPWSTR raw = nullptr;
            if (SUCCEEDED(args->TryGetWebMessageAsString(&raw)) && raw) {
                const std::wstring message(raw);
                CoTaskMemFree(raw);
                if (message == L"ready") current->status = 1;
                else if (message == L"quit") current->status = 2;
                else if (message.rfind(L"save:", 0) == 0) Save(*current, message.substr(5));
            }
            return S_OK;
        }).Get(), &token);
    if (FAILED(result)) return result;

    RECT bounds{};
    GetClientRect(state->child, &bounds);
    controller->put_Bounds(bounds);
    controller->put_IsVisible(TRUE);
    controller->MoveFocus(COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC);

    const auto hydration = SaveScript(state->data);
    if (hydration.empty()) return browser->Navigate(GameUrl);
    return browser->AddScriptToExecuteOnDocumentCreated(hydration.c_str(),
        Callback<ICoreWebView2AddScriptToExecuteOnDocumentCreatedCompletedHandler>(
            [browser, weak](HRESULT installed, LPCWSTR) -> HRESULT {
                const auto current = weak.lock();
                if (!current || current->stopping) return S_OK;
                if (FAILED(installed) || FAILED(browser->Navigate(GameUrl))) current->status = -2;
                return S_OK;
            }).Get());
}

void RunView(const std::shared_ptr<Session>& state) {
    HRESULT com = CoInitializeEx(nullptr, COINIT_APARTMENTTHREADED);
    if (FAILED(com)) {
        state->status = -1;
        return;
    }

    while (!state->stopping && GetTickCount64() < state->deadline) {
        state->unityWindow = FindUnityWindow();
        if (state->unityWindow) break;
        Sleep(40);
    }
    if (!state->unityWindow || state->stopping) {
        state->status = -1;
        CoUninitialize();
        return;
    }

    WNDCLASSW definition{};
    definition.lpfnWndProc = ViewProcedure;
    definition.hInstance = GetModuleHandleW(nullptr);
    definition.hCursor = LoadCursorW(nullptr, IDC_ARROW);
    definition.lpszClassName = ViewClass;
    RegisterClassW(&definition);
    state->child = CreateWindowExW(0, ViewClass, L"", WS_CHILD | WS_VISIBLE | WS_CLIPCHILDREN | WS_CLIPSIBLINGS,
        0, 0, 1, 1, state->unityWindow, nullptr, definition.hInstance, state.get());
    if (!state->child) {
        state->status = -1;
        CoUninitialize();
        return;
    }
    SizeView(*state);
    SetTimer(state->child, 1, 100, nullptr);
    state->deadline = GetTickCount64() + 20'000;
    const auto profile = state->data / "WebView2";
    const std::weak_ptr<Session> weak = state;
    const HRESULT started = CreateCoreWebView2EnvironmentWithOptions(nullptr, profile.c_str(), nullptr,
        Callback<ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler>(
            [weak](HRESULT result, ICoreWebView2Environment* env) -> HRESULT {
                const auto current = weak.lock();
                if (!current || current->stopping) return S_OK;
                if (FAILED(result) || !env) {
                    current->status = result == HRESULT_FROM_WIN32(ERROR_FILE_NOT_FOUND) ? -3 : -2;
                    return S_OK;
                }
                result = env->CreateCoreWebView2Controller(current->child,
                    Callback<ICoreWebView2CreateCoreWebView2ControllerCompletedHandler>(
                        [weak](HRESULT created, ICoreWebView2Controller* controller) -> HRESULT {
                            const auto view = weak.lock();
                            if (!view || view->stopping) return S_OK;
                            if (FAILED(created) || !controller || FAILED(ConfigureView(view, controller)))
                                view->status = -2;
                            return S_OK;
                        }).Get());
                if (FAILED(result)) current->status = -2;
                return S_OK;
            }).Get());
    if (FAILED(started)) state->status = started == HRESULT_FROM_WIN32(ERROR_FILE_NOT_FOUND) ? -3 : -2;

    MSG message{};
    while (!state->stopping && GetMessageW(&message, nullptr, 0, 0) > 0) {
        TranslateMessage(&message);
        DispatchMessageW(&message);
    }
    if (state->controller) {
        state->controller->Close();
        state->controller.Reset();
    }
    if (IsWindow(state->child)) DestroyWindow(state->child);
    state->child = nullptr;
    CoUninitialize();
}

} // namespace

extern "C" __declspec(dllexport) int __cdecl OakhavenStart(const char* gamePath, const char* dataPath) {
    if (session) return -1;
    const auto html = ToWide(gamePath);
    const auto data = ToWide(dataPath);
    if (html.empty() || data.empty()) return -1;
    try {
        session = std::make_shared<Session>();
        session->html = html;
        session->data = data;
        session->deadline = GetTickCount64() + 12'000;
        viewThread = std::thread(RunView, session);
        return 0;
    } catch (...) {
        session.reset();
        return -1;
    }
}

extern "C" __declspec(dllexport) int __cdecl OakhavenPoll() {
    return session ? session->status.load() : -1;
}

extern "C" __declspec(dllexport) void __cdecl OakhavenStop() {
    if (!session) return;
    session->stopping = true;
    if (auto child = session->child.load()) PostMessageW(child, CloseView, 0, 0);
    if (viewThread.joinable()) {
        // A child window can send synchronous messages to Unity while it closes.
        HANDLE thread = viewThread.native_handle();
        while (MsgWaitForMultipleObjects(1, &thread, FALSE, INFINITE, QS_SENDMESSAGE) == WAIT_OBJECT_0 + 1) {
            MSG message{};
            PeekMessageW(&message, nullptr, 0, 0, PM_NOREMOVE | PM_QS_SENDMESSAGE);
        }
        viewThread.join();
    }
    session.reset();
}

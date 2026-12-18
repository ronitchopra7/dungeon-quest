cmake_minimum_required(VERSION 3.21)
project(OakhavenWebView LANGUAGES CXX)

set(WEBVIEW2_SDK "" CACHE PATH "Unpacked Microsoft.Web.WebView2 NuGet directory")
add_library(OakhavenWebView SHARED OakhavenWebView.cpp)
target_compile_features(OakhavenWebView PRIVATE cxx_std_17)
target_compile_definitions(OakhavenWebView PRIVATE UNICODE _UNICODE NOMINMAX WIN32_LEAN_AND_MEAN)
set_property(TARGET OakhavenWebView PROPERTY MSVC_RUNTIME_LIBRARY "MultiThreaded$<$<CONFIG:Debug>:Debug>")
target_include_directories(OakhavenWebView PRIVATE "${WEBVIEW2_SDK}/build/native/include")
target_link_libraries(OakhavenWebView PRIVATE
    "${WEBVIEW2_SDK}/build/native/x64/WebView2LoaderStatic.lib"
    ole32 oleaut32 user32 crypt32 advapi32 shlwapi version)
install(TARGETS OakhavenWebView RUNTIME DESTINATION .)

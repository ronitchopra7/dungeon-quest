# Abyssal Ascent for desktop

This Unity 6 project opens the restored 2D campaign in its own game window.
The original clocktower title, graphics, game logic, story, controls, and
soundtracks are bundled with the desktop player. Unity hosts the game;
WKWebView on macOS and WebView2 on Windows render the existing campaign.
Playing the packaged game requires no server.

The desktop version keeps its save and settings in
`Application.persistentDataPath/oakhaven-save.json`. Browser saves stay in
their original browser profile.

## Build

Open the `unity` folder in Unity Hub with Unity 6. Install the build module
for the target platform. The project version is recorded in
`ProjectSettings/ProjectVersion.txt`.

The bundled campaign is in `Assets/StreamingAssets/index.html`. Regenerate
it with `python3 Native/bundle_game.py` after editing the 2D game. Run the
native build on the target OS before building the Unity player.

| Platform | Native view | Unity menu |
| --- | --- | --- |
| macOS | Run `./Native/macOS/build.sh` with Xcode Command Line Tools. | Abyssal Ascent → Build → macOS |
| Windows x64 | Run `./Native/Windows/build.ps1` in PowerShell with CMake and Visual Studio's C++ desktop workload. This downloads the Microsoft WebView2 SDK. | Abyssal Ascent → Build → Windows x64 |

Use the standalone build to play. Editor Play mode shows the desktop
build entry point. The Windows player needs the
[WebView2 Evergreen Runtime](https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/distribution).
The macOS native view builds for Apple Silicon and Intel. Select the
corresponding Unity Player architecture in Unity when targeting either or both.

## Steam

Unity writes the players to `Builds/Windows` and `Builds/macOS`. After the
players pass launch and save testing, create a SteamPipe manifest using
your app and depot IDs.

```sh
python3 Steam/prepare_depots.py --app-id APP_ID --windows-depot WIN_DEPOT --macos-depot MAC_DEPOT
```

Pass only the depot flags for platforms you are shipping. The script
prints the path to the manifest. Configure these launch options in Steamworks.

| Platform | Launch path |
| --- | --- |
| Windows | `Abyssal Ascent.exe` |
| macOS | `Abyssal Ascent.app` |

Upload the generated manifest to a test branch using
[SteamPipe](https://partner.steamgames.com/doc/sdk/uploading). Follow
[Steamworks release review](https://partner.steamgames.com/doc/store/releasing)
before making the build public. Sign and notarize the macOS player with
your distribution identity if required for your target macOS release.

"""Create SteamPipe configuration for the desktop builds that are present."""

import argparse
from pathlib import Path

UNITY = Path(__file__).resolve().parents[1]


def steam_id(value):
    if not value.isdecimal() or not 0 < int(value) <= 0xFFFFFFFF:
        raise argparse.ArgumentTypeError("Enter the numeric ID assigned in Steamworks.")
    return str(int(value))


def vdf_string(value):
    return '"' + str(value).replace('\\', '\\\\').replace('"', '\\"').replace('\n', '\\n') + '"'


def create_manifest(app_id, builds, output, depots, preview=False):
    builds = builds.resolve()
    output = output.resolve()
    entries = []
    for folder, depot_id in depots.items():
        launch = builds / folder / ("Abyssal Ascent.exe" if folder == "Windows" else "Abyssal Ascent.app")
        if folder == "Windows":
            complete = launch.is_file() and launch.with_name("Abyssal Ascent_Data").is_dir()
        else:
            complete = (launch / "Contents" / "Info.plist").is_file() and (launch / "Contents" / "MacOS").is_dir()
        if not complete:
            raise ValueError(f"Missing complete Unity player: {launch}")
        entries.append(f'''        "{depot_id}"
        {{
            "FileMapping"
            {{
                "LocalPath" "{folder}/*"
                "DepotPath" "."
                "Recursive" "1"
            }}
            "FileExclusion" "*.DS_Store"
            "FileExclusion" "*_BackUpThisFolder_ButDontShipItWithYourGame/*"
        }}''')

    output.mkdir(parents=True, exist_ok=True)
    manifest = output / f"app_build_{app_id}.vdf"
    joined = "\n".join(entries)
    manifest.write_text(f'''"AppBuild"
{{
    "AppID" "{app_id}"
    "Desc" "Abyssal Ascent desktop build"
    "ContentRoot" {vdf_string(builds.as_posix())}
    "BuildOutput" {vdf_string((output / "cache").as_posix())}
    "Preview" "{int(preview)}"
    "Depots"
    {{
{joined}
    }}
}}
''', encoding="utf-8")
    return manifest


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--app-id", type=steam_id, required=True)
    parser.add_argument("--windows-depot", type=steam_id)
    parser.add_argument("--macos-depot", type=steam_id)
    parser.add_argument("--builds", type=Path, default=UNITY / "Builds")
    parser.add_argument("--output", type=Path, default=UNITY / "Steam" / "generated")
    parser.add_argument("--preview", action="store_true", help="Ask SteamPipe to preview the manifest without uploading.")
    args = parser.parse_args()
    depots = {platform: identifier for platform, identifier in {
        "Windows": args.windows_depot, "macOS": args.macos_depot,
    }.items() if identifier}
    if not depots or len(set(depots.values())) != len(depots):
        parser.error("Provide a distinct depot ID for each platform you want to package.")
    try:
        manifest = create_manifest(args.app_id, args.builds, args.output, depots, args.preview)
    except ValueError as error:
        parser.error(str(error))
    print(manifest)


if __name__ == "__main__":
    main()

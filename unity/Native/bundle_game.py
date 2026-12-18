"""Package the 2D campaign and its art as a self-contained desktop page."""

import argparse
import base64
import re
from pathlib import Path

NATIVE = Path(__file__).resolve().parent
PROJECT = NATIVE.parents[1]
MODULES = (
    "arts", "places", "oakhaven", "trials", "scenes", "journey", "data", "shop",
    "controls", "bosses", "sprites", "music", "audio", "game", "ui", "main",
)


def substitute_once(pattern, value, source):
    output, count = re.subn(pattern, lambda _: value, source)
    if count != 1:
        raise ValueError(f"Expected one HTML entry point for {pattern!r}.")
    return output


def bundle(desktop=True):
    index = (PROJECT / "index.html").read_text(encoding="utf-8")
    script = "\n".join(
        re.sub(r"^import .*\n|^export ", "", (PROJECT / "src" / f"{name}.js").read_text(encoding="utf-8"),
               flags=re.MULTILINE) for name in MODULES
    )
    if re.search(r"^\s*(?:import|export)\s", script, re.MULTILINE):
        raise ValueError("Unbundled module declaration found in the game.")
    stylesheet = (PROJECT / "styles.css").read_text(encoding="utf-8")
    icon = base64.b64encode((PROJECT / "favicon.svg").read_bytes()).decode("ascii")
    index = index.replace('href="favicon.svg"', f'href="data:image/svg+xml;base64,{icon}"')
    index = substitute_once(r'<link rel="stylesheet" href="styles\.css[^"]*" />', f"<style>{stylesheet}</style>", index)
    index = substitute_once(r'<script type="module" src="src/main\.js[^"]*"></script>',
                            f'<script type="module">{script}</script>', index)
    if desktop:
        bridge = (NATIVE / "desktop_bridge.js").read_text(encoding="utf-8")
        index = index.replace("</head>", f"<script>{bridge}</script>\n</head>", 1)
        controls = '<button id="btnCompendium" class="btn btn-ghost">CONTROLS &amp; KEYBINDS</button>'
        quit_button = '<button id="desktopQuit" class="btn btn-ghost" hidden>QUIT GAME</button>'
        index = substitute_once(re.escape(controls), f"{controls}\n          {quit_button}", index)
    return index


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--browser", action="store_true")
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    output = args.output or NATIVE.parent / "Assets" / "StreamingAssets" / "index.html"
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(bundle(not args.browser), encoding="utf-8")


if __name__ == "__main__":
    main()

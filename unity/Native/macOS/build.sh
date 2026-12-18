#!/bin/bash
set -eu

native_dir=$(cd "$(dirname "$0")" && pwd)
project_dir=$(cd "$native_dir/../.." && pwd)
bundle="$project_dir/Assets/Plugins/OakhavenWebView.bundle"
mkdir -p "$bundle/Contents/MacOS"

xcrun --sdk macosx clang++ -std=c++17 -arch arm64 -arch x86_64 -mmacosx-version-min=11.0 \
  -fobjc-arc -fvisibility=hidden -bundle -framework Cocoa -framework WebKit \
  "$native_dir/OakhavenWebView.mm" -o "$bundle/Contents/MacOS/OakhavenWebView"

cat > "$bundle/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>CFBundleIdentifier</key><string>com.oakhaven.abyssalascent.webview</string>
  <key>CFBundleExecutable</key><string>OakhavenWebView</string>
  <key>CFBundlePackageType</key><string>BNDL</string>
  <key>CFBundleVersion</key><string>1</string>
</dict></plist>
PLIST

codesign --force --sign - "$bundle"

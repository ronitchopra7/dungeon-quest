$ErrorActionPreference = "Stop"

$version = "1.0.3124.44"
$out = Join-Path $PSScriptRoot "../.build/windows"
$project = (Resolve-Path (Join-Path $PSScriptRoot "../..")).Path
$sdk = Join-Path $out "webview2-$version"
New-Item -ItemType Directory -Force $out | Out-Null
if (-not (Test-Path (Join-Path $sdk "build/native/include/WebView2.h"))) {
    $zip = Join-Path $out "webview2-$version.zip"
    $url = "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/microsoft.web.webview2.$version.nupkg"
    Invoke-WebRequest -UseBasicParsing $url -OutFile $zip
    Expand-Archive -Path $zip -DestinationPath $sdk -Force
}

cmake -S $PSScriptRoot -B "$out/cmake" -A x64 "-DWEBVIEW2_SDK=$sdk"
if ($LASTEXITCODE) { throw "Configuration failed." }
cmake --build "$out/cmake" --config Release
if ($LASTEXITCODE) { throw "The native WebView2 build failed." }
cmake --install "$out/cmake" --config Release --prefix "$project/Assets/Plugins/x86_64"
if ($LASTEXITCODE) { throw "Could not copy the game view into Unity." }

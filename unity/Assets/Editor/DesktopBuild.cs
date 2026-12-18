using System;
using System.IO;
using UnityEditor;
using UnityEditor.Build;
using UnityEditor.Build.Reporting;
using UnityEngine;

namespace Oakhaven
{
    public static class DesktopBuild
    {
        [MenuItem("Abyssal Ascent/Build/Windows x64")]
        public static void Windows()
        {
            Build(BuildTarget.StandaloneWindows64,
                "Assets/Plugins/x86_64/OakhavenWebView.dll",
                "Builds/Windows/Abyssal Ascent.exe");
        }

        [MenuItem("Abyssal Ascent/Build/macOS")]
        public static void Mac()
        {
            Build(BuildTarget.StandaloneOSX,
                "Assets/Plugins/OakhavenWebView.bundle",
                "Builds/macOS/Abyssal Ascent.app");
        }

        private static void Build(BuildTarget platform, string plugin, string output)
        {
            if (!BuildPipeline.IsBuildTargetSupported(BuildTargetGroup.Standalone, platform))
                throw new BuildFailedException($"Install Unity's build support for {platform}.");

            if (!File.Exists("Assets/StreamingAssets/index.html"))
                throw new BuildFailedException("Generate the bundled game with Native/bundle_game.py.");

            AssetDatabase.Refresh();
            if (!(AssetImporter.GetAtPath(plugin) is PluginImporter importer))
                throw new BuildFailedException($"Build the native game view before building the player. Missing {plugin}.");

            importer.SetCompatibleWithAnyPlatform(false);
            importer.SetCompatibleWithEditor(false);
            importer.SetCompatibleWithPlatform(BuildTarget.StandaloneWindows64, platform == BuildTarget.StandaloneWindows64);
            importer.SetCompatibleWithPlatform(BuildTarget.StandaloneOSX, platform == BuildTarget.StandaloneOSX);
            importer.SetPlatformData(platform, "CPU", platform == BuildTarget.StandaloneWindows64 ? "x86_64" : "AnyCPU");
            importer.SaveAndReimport();

            PlayerSettings.companyName = "Oakhaven";
            PlayerSettings.productName = "Abyssal Ascent";
            PlayerSettings.SetApplicationIdentifier(UnityEditor.Build.NamedBuildTarget.Standalone, "com.oakhaven.abyssalascent");
            PlayerSettings.defaultScreenWidth = 1280;
            PlayerSettings.defaultScreenHeight = 800;
            PlayerSettings.fullScreenMode = FullScreenMode.Windowed;
            PlayerSettings.resizableWindow = true;
            PlayerSettings.runInBackground = true;

            Directory.CreateDirectory(Path.GetDirectoryName(output) ?? throw new InvalidOperationException(output));
            var report = BuildPipeline.BuildPlayer(new BuildPlayerOptions
            {
                scenes = new[] { "Assets/Scenes/Desktop.unity" },
                target = platform,
                locationPathName = output,
                options = BuildOptions.None
            });
            if (report.summary.result != BuildResult.Succeeded)
                throw new BuildFailedException($"Desktop build failed. {report.summary.totalErrors} errors.");
        }
    }
}

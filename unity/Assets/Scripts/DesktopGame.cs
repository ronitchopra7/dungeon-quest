using System;
using System.IO;
using System.Runtime.InteropServices;
using UnityEngine;

namespace Oakhaven
{
    public sealed class DesktopGame : MonoBehaviour
    {
        private const string Plugin = "OakhavenWebView";
        private bool started;
        private string launchError;

        [DllImport(Plugin, CallingConvention = CallingConvention.Cdecl, EntryPoint = "OakhavenStart")]
        private static extern int StartView(
            [MarshalAs(UnmanagedType.LPUTF8Str)] string gamePath,
            [MarshalAs(UnmanagedType.LPUTF8Str)] string storagePath);

        [DllImport(Plugin, CallingConvention = CallingConvention.Cdecl, EntryPoint = "OakhavenPoll")]
        private static extern int PollView();

        [DllImport(Plugin, CallingConvention = CallingConvention.Cdecl, EntryPoint = "OakhavenStop")]
        private static extern void StopView();

        private void Start()
        {
#if UNITY_EDITOR
            launchError = "Build the desktop player from Abyssal Ascent → Build to play in the game window.";
#else
            try
            {
                Application.runInBackground = true;
                Application.targetFrameRate = 60;
                var gamePath = Path.Combine(Application.streamingAssetsPath, "index.html");
                if (!File.Exists(gamePath))
                {
                    launchError = "The installation is missing the game data. Verify the game files in Steam.";
                    return;
                }

                Directory.CreateDirectory(Application.persistentDataPath);
                var result = StartView(gamePath, Application.persistentDataPath);
                started = result == 0;
                if (!started)
                    ShowStartError(result);
            }
            catch (Exception error)
            {
                Debug.LogException(error);
                launchError = "The desktop game view is unavailable. Verify the game files in Steam.";
            }
#endif
        }

        private void Update()
        {
            if (!started)
                return;

            var status = PollView();
            if (status == 2)
            {
                Application.Quit();
            }
            else if (status < 0)
            {
                StopView();
                started = false;
                ShowStartError(status);
            }
        }

        private void ShowStartError(int result)
        {
            Debug.LogError($"Abyssal Ascent could not open its game view ({result}).");
#if UNITY_STANDALONE_WIN
            launchError = result == -3
                ? "Install the Microsoft Edge WebView2 Runtime, then reopen Abyssal Ascent."
                : "The game view could not start. Verify the game files in Steam.";
#else
            launchError = "The game view could not start. Verify the game files in Steam.";
#endif
        }

        private void OnDestroy()
        {
            if (started)
                StopView();
        }

        private void OnGUI()
        {
            if (started || launchError == null)
                return;

            var width = Mathf.Min(490, Screen.width - 24);
            var panel = new Rect((Screen.width - width) / 2, (Screen.height - 156) / 2, width, 156);
            GUILayout.BeginArea(panel, "Abyssal Ascent", GUI.skin.window);
            GUILayout.FlexibleSpace();
            GUILayout.Label(launchError);
            if (GUILayout.Button("Quit"))
                Application.Quit();
            GUILayout.FlexibleSpace();
            GUILayout.EndArea();
        }
    }
}

using System;
using System.Diagnostics;
using System.IO;
using System.Windows.Forms;
using Microsoft.Win32;

namespace Foxus {
    internal static class Launcher {
        private const string Site = "https://wardachouirdi-dot.github.io/study-with-viro/#foxus-native=windows";
        [STAThread]
        private static void Main() {
            try {
                string defaultBrowser = "";
                try {
                    using (var key = Registry.CurrentUser.OpenSubKey(@"Software\Microsoft\Windows\Shell\Associations\UrlAssociations\https\UserChoice")) {
                        if (key != null) defaultBrowser = Convert.ToString(key.GetValue("ProgId")) ?? "";
                    }
                } catch { /* Use the regular browser if the preference is unavailable. */ }

                string[] parts;
                if (defaultBrowser.StartsWith("ChromeHTML", StringComparison.OrdinalIgnoreCase))
                    parts = new[] { "Google", "Chrome", "Application", "chrome.exe" };
                else if (defaultBrowser.StartsWith("MSEdge", StringComparison.OrdinalIgnoreCase))
                    parts = new[] { "Microsoft", "Edge", "Application", "msedge.exe" };
                else
                    parts = null;

                if (parts != null) {
                    foreach (string basePath in new[] {
                        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                        Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86),
                        Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles)
                    }) {
                        if (String.IsNullOrEmpty(basePath)) continue;
                        string candidate = basePath;
                        foreach (string part in parts) candidate = Path.Combine(candidate, part);
                        if (!File.Exists(candidate)) continue;
                        try {
                            Process.Start(new ProcessStartInfo(candidate, "--app=\"" + Site + "\"") {
                                UseShellExecute = false
                            });
                            return;
                        } catch { /* A normal browser launch remains available. */ }
                    }
                }
                Process.Start(new ProcessStartInfo(Site) { UseShellExecute = true });
            } catch {
                MessageBox.Show("Foxus could not open. Please open your normal web browser and visit Foxus.",
                    "Foxus", MessageBoxButtons.OK, MessageBoxIcon.Information);
            }
        }
    }
}

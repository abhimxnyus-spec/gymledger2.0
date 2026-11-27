const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('Building GymLedger Desktop Executable...');

const rootDir = path.resolve(__dirname, '..');
const icoPath = path.join(rootDir, 'public', 'favicon.ico');
const outExePath = path.join(rootDir, 'GymLedger.exe');
const distDir = path.join(rootDir, 'dist');

if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}
const distExePath = path.join(distDir, 'GymLedger.exe');

const csCode = `using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Windows.Forms;

[assembly: AssemblyTitle("GymLedger")]
[assembly: AssemblyDescription("GymLedger Desktop — Private Gym Management & Attendance Platform")]
[assembly: AssemblyConfiguration("")]
[assembly: AssemblyCompany("GymLedger")]
[assembly: AssemblyProduct("GymLedger")]
[assembly: AssemblyCopyright("Copyright © 2026 GymLedger")]
[assembly: AssemblyTrademark("GymLedger")]
[assembly: AssemblyCulture("")]
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: AssemblyFileVersion("1.0.0.0")]

namespace GymLedgerDesktop
{
    static class Program
    {
        private const string AppUrl = "https://gymledger.online";
        private const string AppName = "GymLedger";

        [STAThread]
        static void Main(string[] args)
        {
            try
            {
                // Create dedicated local app data directory for isolated session & cache
                string localAppData = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
                string appDataDir = Path.Combine(localAppData, "GymLedger", "UserData");
                if (!Directory.Exists(appDataDir))
                {
                    Directory.CreateDirectory(appDataDir);
                }

                // Create Desktop Shortcut on first run if it doesn't exist
                CreateDesktopShortcut();

                // Locate Chromium browser (Edge or Chrome) for true standalone web app window
                string browserPath = FindChromiumBrowser();

                if (!string.IsNullOrEmpty(browserPath))
                {
                    // Launch standalone window mode (--app) with private profile
                    string arguments = string.Format(
                        "--app=\\"{0}\\" --user-data-dir=\\"{1}\\" --window-size=1360,860 --app-id=GymLedgerApp",
                        AppUrl,
                        appDataDir
                    );

                    ProcessStartInfo psi = new ProcessStartInfo
                    {
                        FileName = browserPath,
                        Arguments = arguments,
                        UseShellExecute = true,
                        WindowStyle = ProcessWindowStyle.Normal
                    };

                    Process.Start(psi);
                }
                else
                {
                    // Fallback to default browser
                    Process.Start(new ProcessStartInfo
                    {
                        FileName = AppUrl,
                        UseShellExecute = true
                    });
                }
            }
            catch (Exception ex)
            {
                MessageBox.Show(
                    "Unable to launch GymLedger: " + ex.Message,
                    "GymLedger Desktop",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error
                );
            }
        }

        private static string FindChromiumBrowser()
        {
            string[] possiblePaths = new string[]
            {
                // Microsoft Edge (Installed by default on all Windows 10/11)
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), "Microsoft\\\\Edge\\\\Application\\\\msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Microsoft\\\\Edge\\\\Application\\\\msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Microsoft\\\\Edge\\\\Application\\\\msedge.exe"),

                // Google Chrome
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Google\\\\Chrome\\\\Application\\\\chrome.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), "Google\\\\Chrome\\\\Application\\\\chrome.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Google\\\\Chrome\\\\Application\\\\chrome.exe"),

                // Brave
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "BraveSoftware\\\\Brave-Browser\\\\Application\\\\brave.exe")
            };

            foreach (string path in possiblePaths)
            {
                if (File.Exists(path))
                {
                    return path;
                }
            }

            return null;
        }

        private static void CreateDesktopShortcut()
        {
            try
            {
                string desktopPath = Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory);
                string shortcutPath = Path.Combine(desktopPath, "GymLedger.lnk");
                string currentExe = Assembly.GetExecutingAssembly().Location;

                if (!File.Exists(shortcutPath) && File.Exists(currentExe))
                {
                    Type shellType = Type.GetTypeFromProgID("WScript.Shell");
                    if (shellType != null)
                    {
                        dynamic shell = Activator.CreateInstance(shellType);
                        dynamic shortcut = shell.CreateShortcut(shortcutPath);
                        shortcut.TargetPath = currentExe;
                        shortcut.WorkingDirectory = Path.GetDirectoryName(currentExe);
                        shortcut.Description = "GymLedger — Gym Management & Attendance Platform";
                        shortcut.IconLocation = currentExe + ",0";
                        shortcut.Save();
                    }
                }
            }
            catch
            {
                // Non-critical; ignore if permissions prevent shortcut creation
            }
        }
    }
}
`;

const csFile = path.join(distDir, 'Program.cs');
fs.writeFileSync(csFile, csCode, 'utf8');

const cscPath = 'C:\\Windows\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe';
const compileCmd = `"${cscPath}" /target:winexe /platform:anycpu /optimize+ /win32icon:"${icoPath}" /out:"${outExePath}" "${csFile}"`;

console.log('Compiling C# standalone Windows executable...');
try {
  const output = execSync(compileCmd).toString();
  console.log(output);

  // Also copy to dist/
  fs.copyFileSync(outExePath, distExePath);

  const stats = fs.statSync(outExePath);
  console.log(`BUILD SUCCESS! Output executable created at:`);
  console.log(`- ${outExePath} (${Math.round(stats.size / 1024)} KB)`);
  console.log(`- ${distExePath}`);
} catch (err) {
  console.error('Build error:', err.message);
  process.exit(1);
} finally {
  if (fs.existsSync(csFile)) {
    fs.unlinkSync(csFile);
  }
}

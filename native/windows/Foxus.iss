[Setup]
AppId={{8F2B6DB9-E4F2-4ADB-93F0-7E04B6DF71CD}
AppName=Foxus
AppVersion=1.0.0
AppPublisher=Foxus
DefaultDirName={localappdata}\Programs\Foxus
DefaultGroupName=Foxus
PrivilegesRequired=lowest
DisableProgramGroupPage=yes
UninstallDisplayIcon={app}\Foxus.exe
OutputDir=..\..\dist\windows
OutputBaseFilename=Foxus-Setup-unsigned
SetupIconFile=build\foxus.ico
Compression=lzma2
SolidCompression=yes
WizardStyle=modern

[Tasks]
Name: desktopicon; Description: "Create a desktop shortcut"; Flags: unchecked

[Files]
Source: "build\Foxus.exe"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{autoprograms}\Foxus"; Filename: "{app}\Foxus.exe"
Name: "{autodesktop}\Foxus"; Filename: "{app}\Foxus.exe"; Tasks: desktopicon

[Run]
Filename: "{app}\Foxus.exe"; Description: "Open Foxus"; Flags: nowait postinstall skipifsilent

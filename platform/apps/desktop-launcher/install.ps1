# ╔══════════════════════════════════════════════════════════════════════════╗
# ║                                                                          ║
# ║   ██╗   ██╗ ██╗     ███████╗ ██████╗   █████╗            █████╗  ██╗     ║
# ║   ██║   ██║ ██║    ╚══██╔══╝ ██╔══██╗ ██╔══██╗          ██╔══██╗ ██║     ║
# ║   ██║   ██║ ██║       ██║    ██████╔╝ ███████║          ███████║ ██║     ║
# ║  ╚██╗   ██╔╝██║       ██║    ██╔══██║ ██╔══██║          ██╔══██║ ██║     ║
# ║    ╚████╔╝  ███████╗  ██║    ██║  ██║ ██║  ██║          ██║  ██║ ██║     ║
# ║     ╚═══╝   ╚══════╝  ╚═╝    ╚═╝  ╚═╝ ╚═╝  ╚═╝          ╚═╝  ╚═╝ ╚═╝     ║
# ║                                                                          ║
# ║ Project   : Ultra AI — Proprietary AI Platform                           ║
# ║ Developer : Ultra Cube Tech — ucubetech.com                              ║
# ║ Team      : Ultra Zone Team — ultra-zone.ucubetech.com                   ║
# ║ GitHub Org: github.com/Ultra-Cube                                        ║
# ║ Repository: github.com/Ultra-Cube/Ultra-AI                               ║
# ║ Copyright : (c) Ultra Cube Tech — All rights reserved                    ║
# ║ [UCUBETECH-COPYRIGHT]                                                    ║
# ║                                                                          ║
# ╚══════════════════════════════════════════════════════════════════════════╝

# install.ps1 - per-user install of the Ultra AI desktop launcher (no admin needed).
[CmdletBinding()]
param(
    [switch]$Silent,
    [string]$InstallDir = (Join-Path $env:LOCALAPPDATA 'UltraAI'),
    [string]$Version = '0.4.0'
)

$ErrorActionPreference = 'Stop'
$src = $PSScriptRoot
New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null

foreach ($f in 'UltraAI.ps1', 'uninstall.ps1', 'UltraAI.ico', 'README.md') {
    $p = Join-Path $src $f
    if (Test-Path $p) { Copy-Item -Force $p (Join-Path $InstallDir $f) }
    elseif ($f -ne 'README.md') { throw "missing $f next to install.ps1" }
}

$launcher = Join-Path $InstallDir 'UltraAI.ps1'
$icon = Join-Path $InstallDir 'UltraAI.ico'
$shell = New-Object -ComObject WScript.Shell
$links = @(
    (Join-Path ([Environment]::GetFolderPath('Programs')) 'Ultra AI.lnk'),
    (Join-Path ([Environment]::GetFolderPath('Desktop')) 'Ultra AI.lnk')
)
foreach ($l in $links) {
    $s = $shell.CreateShortcut($l)
    $s.TargetPath = "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"
    $s.Arguments = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$launcher`""
    $s.WorkingDirectory = $InstallDir
    $s.IconLocation = "$icon,0"
    $s.Description = 'Ultra AI - start the stack and open the control panel'
    $s.Save()
}

$key = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\UltraAI'
New-Item -Force -Path $key | Out-Null
$uninst = "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$(Join-Path $InstallDir 'uninstall.ps1')`""
$vals = @{
    DisplayName     = 'Ultra AI'
    DisplayVersion  = $Version
    Publisher       = 'Ultra Cube Tech'
    InstallLocation = $InstallDir
    DisplayIcon     = $icon
    UninstallString = $uninst
    URLInfoAbout    = 'https://ucubetech.com'
}
foreach ($k in $vals.Keys) { New-ItemProperty -Force -Path $key -Name $k -Value $vals[$k] -PropertyType String | Out-Null }
foreach ($k in 'NoModify', 'NoRepair') { New-ItemProperty -Force -Path $key -Name $k -Value 1 -PropertyType DWord | Out-Null }

Write-Output "Installed Ultra AI $Version to $InstallDir"
Write-Output ("Shortcuts: " + ($links -join '; '))
if (-not $Silent) {
    Add-Type -AssemblyName System.Windows.Forms
    [void][System.Windows.Forms.MessageBox]::Show("Ultra AI $Version installed.`nUse the Ultra AI shortcut on your Desktop or Start Menu.", 'Ultra AI')
}

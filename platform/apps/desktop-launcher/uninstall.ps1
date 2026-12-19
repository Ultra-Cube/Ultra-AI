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

# uninstall.ps1 - removes the per-user Ultra AI desktop launcher. Does not touch the WSL stack.
[CmdletBinding()]
param(
    [switch]$Silent,
    [string]$InstallDir = (Join-Path $env:LOCALAPPDATA 'UltraAI')
)

$ErrorActionPreference = 'Continue'
foreach ($l in @(
    (Join-Path ([Environment]::GetFolderPath('Programs')) 'Ultra AI.lnk'),
    (Join-Path ([Environment]::GetFolderPath('Desktop')) 'Ultra AI.lnk'))) {
    if (Test-Path $l) { Remove-Item -Force $l; Write-Output "Removed $l" }
}
$key = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\UltraAI'
if (Test-Path $key) { Remove-Item -Recurse -Force $key; Write-Output "Removed $key" }

# This script runs from inside the install dir, so delete the directory after we exit.
if (Test-Path $InstallDir) {
    Start-Process -FilePath 'cmd.exe' -WindowStyle Hidden -ArgumentList '/c', "ping -n 3 127.0.0.1 >nul & rmdir /s /q `"$InstallDir`""
    Write-Output "Scheduled removal of $InstallDir"
}
if (-not $Silent) {
    Add-Type -AssemblyName System.Windows.Forms
    [void][System.Windows.Forms.MessageBox]::Show('Ultra AI launcher uninstalled.', 'Ultra AI')
}

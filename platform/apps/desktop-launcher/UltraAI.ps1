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

# UltraAI.ps1 - Windows launcher: starts the Ultra AI dev stack in WSL (hidden),
# waits for Open WebUI on :8080 and opens it in an Edge app window. No tray icon.
[CmdletBinding()]
param(
    [string]$Distro = $(if ($env:ULTRAAI_WSL_DISTRO) { $env:ULTRAAI_WSL_DISTRO } else { 'Ubuntu' }),
    [string]$RepoPath = $(if ($env:ULTRAAI_REPO) { $env:ULTRAAI_REPO } else { '/home/pc/ucube/project/Ultra-AI' }),
    [string]$Url = 'http://localhost:8080',
    [int]$Port = 8080,
    [int]$TimeoutSec = 180,
    [switch]$NoStart   # skip starting the stack (use when it is already running)
)

$ErrorActionPreference = 'Stop'
$logDir = Join-Path $env:LOCALAPPDATA 'UltraAI'
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
$log = Join-Path $logDir 'launcher.log'
function Write-Log([string]$m) { Add-Content -Path $log -Value ("{0:s} {1}" -f (Get-Date), $m) }

function Test-Port([int]$p) {
    $c = New-Object System.Net.Sockets.TcpClient
    try {
        $iar = $c.BeginConnect('127.0.0.1', $p, $null, $null)
        if ($iar.AsyncWaitHandle.WaitOne(500) -and $c.Connected) { return $true }
        return $false
    } catch { return $false } finally { $c.Close() }
}

Write-Log "launcher start distro=$Distro repo=$RepoPath"

if (-not $NoStart -and -not (Test-Port $Port)) {
    $script = "$RepoPath/scripts/dev-stack.sh"
    Write-Log "starting stack: wsl -d $Distro -- bash $script up"
    Start-Process -FilePath 'wsl.exe' -ArgumentList @('-d', $Distro, '--', 'bash', $script, 'up') -WindowStyle Hidden | Out-Null
}

$deadline = (Get-Date).AddSeconds($TimeoutSec)
while (-not (Test-Port $Port) -and (Get-Date) -lt $deadline) { Start-Sleep -Seconds 2 }
$up = Test-Port $Port
Write-Log "port $Port up=$up"

$edge = $null
foreach ($cand in @(
    (Get-Command msedge.exe -ErrorAction SilentlyContinue | ForEach-Object { $_.Source }),
    "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
    "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe")) {
    if ($cand -and (Test-Path $cand)) { $edge = $cand; break }
}
if ($edge) {
    Write-Log "opening $Url in Edge app window"
    Start-Process -FilePath $edge -ArgumentList "--app=$Url"
} else {
    Write-Log "Edge not found; opening default browser"
    Start-Process $Url
}
if (-not $up) { Write-Log "WARNING: $Url did not answer within $TimeoutSec s; the window may show a connection error" }

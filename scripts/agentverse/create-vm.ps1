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

<#
.SYNOPSIS
  Creates a dedicated Ubuntu 24.04 VM for AgentVerse-OS with Multipass + cloud-init.yaml.

.DESCRIPTION
  Dry-run by default: prints what it would do. Use -Create to launch.
  -InstallMultipass installs Multipass via winget (needs consent; may prompt UAC).
  Driver: hyperv (needs Hyper-V role + admin) or virtualbox (VirtualBox is present on this host).
  RAM: this host has 15.5 GB and WSL is capped at 12 GB. An 8 GB VM will not fit next to a
  running WSL. Run `wsl --shutdown` first, or lower the VM with -MemoryGB 4 (below vendor minimum).
  Tailscale auth key: owner-supplied, read from the environment variable TS_AUTHKEY (never an argument,
  never written to the repo). It is piped into the VM and shredded after use.
#>
[CmdletBinding()]
param(
  [string]$Name = 'agentverse',
  [int]$Cpus = 4,
  [int]$MemoryGB = 8,
  [int]$DiskGB = 80,
  [ValidateSet('virtualbox', 'hyperv')][string]$Driver = 'virtualbox',
  [switch]$InstallMultipass,
  [switch]$Create
)
$ErrorActionPreference = 'Stop'
$src = Join-Path $PSScriptRoot 'cloud-init.yaml'
if (-not (Test-Path $src)) { throw "missing $src" }
# Multipass cannot read \\wsl.localhost UNC paths reliably: use a local copy.
$cloudInit = Join-Path $env:TEMP 'agentverse-cloud-init.yaml'
Copy-Item $src $cloudInit -Force

$mp = Get-Command multipass -ErrorAction SilentlyContinue
if (-not $mp) {
  if ($InstallMultipass) {
    winget install --id Canonical.Multipass -e --accept-package-agreements --accept-source-agreements
    $mp = Get-Command multipass -ErrorAction SilentlyContinue
    if (-not $mp) { throw 'Multipass installed but not on PATH yet. Open a new terminal and re-run.' }
  } else {
    Write-Host 'multipass not found. Install with:  winget install --id Canonical.Multipass -e   (or re-run with -InstallMultipass)'
  }
}

$totalGB = [math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory / 1GB, 1)
Write-Host "Host RAM: $totalGB GB. VM: $Cpus cpu / $MemoryGB GB RAM / $DiskGB GB disk, driver=$Driver"
if ($MemoryGB -gt ($totalGB - 4)) { Write-Warning 'VM memory leaves under 4 GB for Windows. Reduce -MemoryGB or run `wsl --shutdown` first.' }

$cmds = @(
  "multipass set local.driver=$Driver",
  "multipass launch 24.04 --name $Name --cpus $Cpus --memory ${MemoryGB}G --disk ${DiskGB}G --cloud-init `"$cloudInit`" --timeout 1200"
)
if (-not $Create) {
  Write-Host 'DRY RUN. Commands that -Create would run:'
  $cmds | ForEach-Object { Write-Host "  $_" }
  return
}
if (-not $mp) { throw 'multipass is required for -Create' }

multipass set "local.driver=$Driver"
multipass launch 24.04 --name $Name --cpus $Cpus --memory "${MemoryGB}G" --disk "${DiskGB}G" --cloud-init $cloudInit --timeout 1200
multipass exec $Name -- cloud-init status --wait

if ($env:TS_AUTHKEY) {
  # key goes through stdin, not through a command-line argument
  $env:TS_AUTHKEY | multipass exec $Name -- sudo bash -c 'umask 077; cat > /root/.ts-authkey'
  multipass exec $Name -- sudo /usr/local/sbin/agentverse-tailscale-up
} else {
  Write-Host 'TS_AUTHKEY not set: log in to Tailscale yourself:  multipass exec agentverse -- sudo tailscale up'
}
Write-Host "Next: multipass exec $Name -- sudo agentverse-install   (optionally pass /dev/disk/by-id/<disk>)"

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
  Prepares (and, only with -Apply, activates) a custom WSL2 kernel that contains ZFS.

.DESCRIPTION
  No reputable prebuilt "WSL kernel with ZFS" release was found during research (2026-12): the
  community projects (alexhaydock/zfs-on-wsl, multiheaded/zfs_on_wsl2, qawsed90/mod_zfs_on_wsl) are
  build-it-yourself recipes with no published binaries. This script therefore takes a kernel image
  YOU have reviewed or built, pinned by URL + SHA-256. It never guesses a source.

  Default (no -Apply): download to %USERPROFILE%\wsl-kernels, verify SHA-256, show the .wslconfig change.
  With -Apply: back up .wslconfig, set [wsl2] kernel=<path>, and tell you to run `wsl --shutdown`.
  It does NOT shut WSL down. Rollback: Restore-Item the .wslconfig.bak-* file, or run with -Rollback.

  WARNING: the dev distro runs the Ultra-AI stack. Applying a kernel affects it. Keep a backup distro export.

.EXAMPLE
  .\wsl-zfs-kernel.ps1 -KernelUrl https://example.org/bzImage-zfs -Sha256 <64 hex>
  .\wsl-zfs-kernel.ps1 -KernelUrl ... -Sha256 ... -Apply
  .\wsl-zfs-kernel.ps1 -Rollback
#>
[CmdletBinding()]
param(
  [string]$KernelUrl,
  [string]$Sha256,
  [string]$KernelDir = (Join-Path $env:USERPROFILE 'wsl-kernels'),
  [switch]$Apply,
  [switch]$Rollback
)
$ErrorActionPreference = 'Stop'
$cfg = Join-Path $env:USERPROFILE '.wslconfig'

if ($Rollback) {
  $bak = Get-ChildItem "$cfg.bak-*" -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 1
  if (-not $bak) { throw 'no .wslconfig backup found' }
  Copy-Item $bak.FullName $cfg -Force
  Write-Host "Restored $($bak.Name). Run: wsl --shutdown"
  return
}

if (-not $KernelUrl -or -not $Sha256) { throw 'Provide -KernelUrl and -Sha256 (pinned). See Get-Help for why there is no default.' }
if ($Sha256 -notmatch '^[0-9a-fA-F]{64}$') { throw 'Sha256 must be 64 hex characters' }
if ($KernelUrl -notmatch '^https://') { throw 'KernelUrl must be https' }

New-Item -ItemType Directory -Force $KernelDir | Out-Null
$file = Join-Path $KernelDir ([IO.Path]::GetFileName(([Uri]$KernelUrl).AbsolutePath))
if (-not (Test-Path $file)) {
  Write-Host "Downloading $KernelUrl"
  Invoke-WebRequest -Uri $KernelUrl -OutFile $file
}
$actual = (Get-FileHash $file -Algorithm SHA256).Hash.ToLower()
if ($actual -ne $Sha256.ToLower()) {
  Remove-Item $file -Force
  throw "SHA-256 mismatch (got $actual). File deleted."
}
Write-Host "SHA-256 verified: $actual"

$escaped = $file.Replace('\', '\\')
Write-Host "Planned .wslconfig change: [wsl2] kernel=$escaped"
if (-not $Apply) { Write-Host 'Not applied (no -Apply). Nothing in .wslconfig was changed.'; return }

if (Test-Path $cfg) { Copy-Item $cfg "$cfg.bak-$(Get-Date -Format yyyyMMdd-HHmmss)" }
$lines = if (Test-Path $cfg) { Get-Content $cfg } else { @() }
$lines = $lines | Where-Object { $_ -notmatch '^\s*kernel\s*=' }
if ($lines -notcontains '[wsl2]') { $lines = @('[wsl2]') + $lines }
$out = foreach ($l in $lines) { $l; if ($l -eq '[wsl2]') { "kernel=$escaped" } }
Set-Content -Path $cfg -Value $out -Encoding ascii
Write-Host 'Applied. Run `wsl --shutdown`, restart WSL, then verify in WSL: uname -r; lsmod | grep zfs (modprobe zfs).'

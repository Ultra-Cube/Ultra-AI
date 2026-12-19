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

# package-desktop-launcher.ps1 - builds release-assets\v<Version>\UltraAI-Desktop-<Version>.zip and
# UltraAI-Setup-<Version>.exe (IExpress), signing .ps1 files and the exe with a SELF-SIGNED
# code-signing certificate. The PFX and its random password live in %USERPROFILE%\.ultra-ai\signing\
# (outside the repo). The certificate is NOT added to any trusted root store.
[CmdletBinding()]
param(
    [string]$Version = '0.4.0',
    [string]$Subject = 'CN=Ultra Cube Tech (self-signed)',
    [string]$TimestampServer = 'http://timestamp.digicert.com',
    [switch]$NoSign   # build unsigned artifacts (no certificate is created or used)
)

$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$srcDir = Join-Path $repo 'platform\apps\desktop-launcher'
$outDir = Join-Path $repo "release-assets\v$Version"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

# ---- certificate (created once) ----------------------------------------------------------
$signDir = Join-Path $env:USERPROFILE '.ultra-ai\signing'
$pfx = Join-Path $signDir 'ultra-ai-codesign.pfx'
$pwFile = Join-Path $signDir 'pfx-password.txt'
$cert = $null
if ($NoSign) {
    Write-Warning 'NoSign: building UNSIGNED artifacts'
} else {
New-Item -ItemType Directory -Force -Path $signDir | Out-Null
$cert = Get-ChildItem Cert:\CurrentUser\My -CodeSigningCert |
    Where-Object { $_.Subject -eq $Subject -and $_.HasPrivateKey -and $_.NotAfter -gt (Get-Date).AddDays(30) } |
    Sort-Object NotAfter -Descending | Select-Object -First 1
if (-not $cert) {
    Write-Output "Creating self-signed code-signing certificate '$Subject'"
    $cert = New-SelfSignedCertificate -Type CodeSigningCert -Subject $Subject -CertStoreLocation Cert:\CurrentUser\My `
        -KeyExportPolicy Exportable -KeyAlgorithm RSA -KeyLength 3072 -HashAlgorithm SHA256 -NotAfter (Get-Date).AddYears(3)
}
if (-not (Test-Path $pfx) -or -not (Test-Path $pwFile)) {
    $bytes = New-Object byte[] 24
    [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
    $plain = [Convert]::ToBase64String($bytes)
    Set-Content -Path $pwFile -Value $plain -NoNewline -Encoding ASCII
    $sec = ConvertTo-SecureString -String $plain -AsPlainText -Force
    Export-PfxCertificate -Cert $cert -FilePath $pfx -Password $sec | Out-Null
    Write-Output "Exported PFX to $pfx (password in $pwFile)"
}
Write-Output "Signing certificate: $($cert.Thumbprint) $($cert.Subject) valid until $($cert.NotAfter)"
}

function Sign-File([string]$path) {
    if ($NoSign) { Write-Output ("unsigned {0}" -f (Split-Path $path -Leaf)); return }
    $r = $null
    try {
        $r = Set-AuthenticodeSignature -FilePath $path -Certificate $cert -HashAlgorithm SHA256 -TimestampServer $TimestampServer -ErrorAction Stop
        if (-not $r.SignerCertificate -or $r.TimeStamperCertificate -eq $null) { throw 'no timestamp' }
        $mode = 'timestamped'
    } catch {
        Write-Warning "timestamp failed for $(Split-Path $path -Leaf) ($($_.Exception.Message)); signing without timestamp"
        $r = Set-AuthenticodeSignature -FilePath $path -Certificate $cert -HashAlgorithm SHA256 -ErrorAction Stop
        $mode = 'no-timestamp'
    }
    if (-not $r.SignerCertificate) { throw "signing failed for $path : $($r.StatusMessage)" }
    Write-Output ("signed {0} ({1})" -f (Split-Path $path -Leaf), $mode)
}

# ---- stage ----------------------------------------------------------------------------------
$stage = Join-Path $env:TEMP ("ultraai-stage-" + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force -Path $stage | Out-Null
try {
    foreach ($f in 'UltraAI.ps1', 'install.ps1', 'uninstall.ps1', 'UltraAI.ico', 'README.md') {
        Copy-Item -Force (Join-Path $srcDir $f) (Join-Path $stage $f)
    }
    Get-ChildItem $stage -Filter *.ps1 | ForEach-Object { Sign-File $_.FullName }

    # ---- IExpress self-extracting installer --------------------------------------------------
    $exeName = "UltraAI-Setup-$Version.exe"
    $exeStage = Join-Path $stage $exeName
    $ps = 'cmd /c powershell.exe -NoProfile -ExecutionPolicy Bypass -File install.ps1'
    $sed = @"
[Version]
Class=IEXPRESS
SEDVersion=3
[Options]
PackagePurpose=InstallApp
ShowInstallProgramWindow=0
HideExtractAnimation=1
UseLongFileName=1
InsideCompressed=0
CAB_FixedSize=0
CAB_ResvCodeSigning=0
RebootMode=N
InstallPrompt=%InstallPrompt%
DisplayLicense=%DisplayLicense%
FinishMessage=%FinishMessage%
TargetName=%TargetName%
FriendlyName=%FriendlyName%
AppLaunched=%AppLaunched%
PostInstallCmd=%PostInstallCmd%
AdminQuietInstCmd=%AdminQuietInstCmd%
UserQuietInstCmd=%UserQuietInstCmd%
SourceFiles=SourceFiles
[Strings]
InstallPrompt=
DisplayLicense=
FinishMessage=
TargetName=$exeStage
FriendlyName=Ultra AI Setup $Version
AppLaunched=$ps
PostInstallCmd=<None>
AdminQuietInstCmd=$ps -Silent
UserQuietInstCmd=$ps -Silent
FILE0="UltraAI.ps1"
FILE1="install.ps1"
FILE2="uninstall.ps1"
FILE3="UltraAI.ico"
FILE4="README.md"
[SourceFiles]
SourceFiles0=$stage\
[SourceFiles0]
%FILE0%=
%FILE1%=
%FILE2%=
%FILE3%=
%FILE4%=
"@
    $sedPath = Join-Path $stage 'UltraAI.sed'
    # IExpress needs CRLF line endings (this file is LF in git).
    Set-Content -Path $sedPath -Value ($sed -replace "`r?`n", "`r`n") -Encoding ASCII
    # IExpress fails when the inherited working directory is a UNC path (\\wsl.localhost\...).
    $p = Start-Process -FilePath "$env:SystemRoot\System32\iexpress.exe" -ArgumentList '/N', '/Q', 'UltraAI.sed' `
        -WorkingDirectory $stage -Wait -PassThru -WindowStyle Hidden
    for ($i = 0; $i -lt 30 -and -not (Test-Path $exeStage); $i++) { Start-Sleep -Seconds 1 }
    if (-not (Test-Path $exeStage)) { throw "IExpress did not produce $exeStage (exit $($p.ExitCode))" }
    Sign-File $exeStage

    # ---- outputs -----------------------------------------------------------------------------------
    $exeOut = Join-Path $outDir $exeName
    Copy-Item -Force $exeStage $exeOut
    $zipOut = Join-Path $outDir "UltraAI-Desktop-$Version.zip"
    if (Test-Path $zipOut) { Remove-Item -Force $zipOut }
    $items = @('UltraAI.ps1', 'install.ps1', 'uninstall.ps1', 'UltraAI.ico', 'README.md', $exeName) | ForEach-Object { Join-Path $stage $_ }
    # Compress-Archive mishandles UNC destinations; zip locally, then copy.
    $zipLocal = Join-Path $env:TEMP ("UltraAI-Desktop-$Version-" + [guid]::NewGuid().ToString('N') + '.zip')
    Compress-Archive -Path $items -DestinationPath $zipLocal
    Copy-Item -Force $zipLocal $zipOut
    Remove-Item -Force $zipLocal
    foreach ($o in $zipOut, $exeOut) {
        $h = Get-FileHash -Algorithm SHA256 $o
        Write-Output ("{0}  {1} bytes  sha256 {2}" -f (Split-Path $o -Leaf), (Get-Item $o).Length, $h.Hash.ToLower())
    }
} finally {
    Remove-Item -Recurse -Force $stage -ErrorAction SilentlyContinue
}

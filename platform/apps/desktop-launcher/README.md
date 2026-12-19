<!--
╔══════════════════════════════════════════════════════════════════════════╗
║                                                                          ║
║   ██╗   ██╗ ██╗     ███████╗ ██████╗   █████╗            █████╗  ██╗     ║
║   ██║   ██║ ██║    ╚══██╔══╝ ██╔══██╗ ██╔══██╗          ██╔══██╗ ██║     ║
║   ██║   ██║ ██║       ██║    ██████╔╝ ███████║          ███████║ ██║     ║
║  ╚██╗   ██╔╝██║       ██║    ██╔══██║ ██╔══██║          ██╔══██║ ██║     ║
║    ╚████╔╝  ███████╗  ██║    ██║  ██║ ██║  ██║          ██║  ██║ ██║     ║
║     ╚═══╝   ╚══════╝  ╚═╝    ╚═╝  ╚═╝ ╚═╝  ╚═╝          ╚═╝  ╚═╝ ╚═╝     ║
║                                                                          ║
║ Project   : Ultra AI — Proprietary AI Platform                           ║
║ Developer : Ultra Cube Tech — ucubetech.com                              ║
║ Team      : Ultra Zone Team — ultra-zone.ucubetech.com                   ║
║ GitHub Org: github.com/Ultra-Cube                                        ║
║ Repository: github.com/Ultra-Cube/Ultra-AI                               ║
║ Copyright : (c) Ultra Cube Tech — All rights reserved                    ║
║ [UCUBETECH-COPYRIGHT]                                                    ║
║                                                                          ║
╚══════════════════════════════════════════════════════════════════════════╝
-->

# Ultra AI Desktop Launcher (Windows)

PowerShell launcher for the Ultra AI stack that runs in WSL.

| File            | Purpose                                                                                                                                                                      |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `UltraAI.ps1`   | Starts `scripts/dev-stack.sh up` in WSL (hidden), waits for `:8080`, opens Open WebUI with `msedge --app=http://localhost:8080`. Log: `%LOCALAPPDATA%\UltraAI\launcher.log`. |
| `install.ps1`   | Per-user install to `%LOCALAPPDATA%\UltraAI`, Start Menu and Desktop shortcuts, uninstall entry under `HKCU\...\Uninstall\UltraAI`. `-Silent` suppresses the dialog.         |
| `uninstall.ps1` | Removes shortcuts, registry entry and the install dir. The WSL stack is untouched.                                                                                           |
| `UltraAI.ico`   | Icon (copy of `distribution/assets/branding/icons/icon.ico`).                                                                                                                |

Defaults assume distro `Ubuntu` and repo `/home/pc/ucube/project/Ultra-AI`. Override with
`-Distro` / `-RepoPath` or the env vars `ULTRAAI_WSL_DISTRO` / `ULTRAAI_REPO`.

## Build the installer

```powershell
powershell -ExecutionPolicy Bypass -File distribution\scripts\package-desktop-launcher.ps1
```

Output goes to `release-assets\v0.4.0\`: `UltraAI-Desktop-0.4.0.zip` and `UltraAI-Setup-0.4.0.exe`
(IExpress self-extractor). Scripts and the exe are signed with a self-signed code-signing
certificate. The certificate and PFX stay under `%USERPROFILE%\.ultra-ai\signing\`, never in the repo.

## Signature caveat

The certificate is self-signed and is not added to any trusted root store. On other machines
`Get-AuthenticodeSignature` reports `UnknownError` / `NotTrusted`, and SmartScreen will warn,
until the binaries are signed with a certificate from a public CA.

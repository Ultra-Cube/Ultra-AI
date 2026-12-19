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

# Desktop launcher + VS Code extension build evidence (v0.4.0)

Date: 2026-12-19. Host: Windows + WSL Ubuntu, Node v24.16.0. No monorepo build or turbo was run. Nothing committed.

## Summary

| Deliverable                                                                                 | State                                                                                                                                        |
| ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| VS Code / Kiro / Code-OSS extension `ultra-ai-vscode-0.4.0.vsix`                            | Built with vsce, contents and activation verified                                                                                            |
| `scripts/release-packages.mjs` type `vsix`                                                  | Added. Tested against a throw-away tag and output, then removed                                                                              |
| Desktop launcher sources, `UltraAI-Desktop-0.4.0.zip`, `UltraAI-Setup-0.4.0.exe` (IExpress) | Built. Silent install and uninstall verified                                                                                                 |
| Authenticode signing (self-signed)                                                          | **Not done.** The agent sandbox blocked creating the certificate and exporting the PFX. The artifacts are **unsigned** (see "Signing" below) |

## A. Extension (`platform/extensions/ultra-ai-vscode/`)

Files: `package.json`, `extension.js` (plain CommonJS, no build step), `README.md`, `CHANGELOG.md`, `.vscodeignore`,
`LICENSE` (copy of repo-root `LICENSE`), `icon.png` (copy of `distribution/assets/branding/icons/icon-128.png`).

Endpoints were taken from the core-api sources:

- Route Selection: `POST {coreApiUrl}/route` with body `{ "task": "<selection>" }`. `task` (or `request`) must be a non-empty string of at most 2000 chars (`platform/backend/core-api/src/routes/route.routes.ts`). Optional `domain`, `dataClass`, `log` are not sent.
- Platform health: `GET /health` (Fastify, `platform/backend/core-api/src/index.ts` ~L367; rate limiting skips it) and `GET /engines/matrix` (`src/routes/control-surface.routes.ts` L51). The status bar polls `/health` every 30 s.
- Webviews embed the URL in an iframe, with `openExternal` as the fallback if panel creation throws. A site that sends `X-Frame-Options`/`frame-ancestors` renders blank, and the README documents this.

Build (`/home/pc/bin/ext-vsix.sh`: copies the extension to a temp dir, then):

```
timeout 600 npx --yes @vscode/vsce@latest package --no-dependencies -o $TMP/ultra-ai-vscode-0.4.0.vsix
 DONE  Packaged: .../ultra-ai-vscode-0.4.0.vsix (8 files, 19.75 KB)
```

Output: `release-assets/v0.4.0/ultra-ai-vscode-0.4.0.vsix` (gitignored by `.gitignore:169 release-assets/`).

| File                       | Bytes | sha256                                                           |
| -------------------------- | ----- | ---------------------------------------------------------------- |
| ultra-ai-vscode-0.4.0.vsix | 20227 | 1ac8698085aa5b4137e4cafda89cea6bac00b3a8a59801d276c5554e4023d511 |

Contents (`unzip` is not installed in WSL, so the listing came from Python `zipfile` and the vsce file list):

```
[Content_Types].xml, extension.vsixmanifest,
extension/LICENSE.txt 3080, extension/changelog.md 321, extension/readme.md,
extension/extension.js 5408, extension/icon.png 13728, extension/package.json 2148
vsix icon 13728 bb16b2f9...a1cb  == distribution/assets/branding/icons/icon-128.png sha256
```

Activation check (`node /home/pc/bin/ext-verify.js`: stub `vscode` module injected through `Module._load`):

```
registered: ultraAi.openControlPanel, ultraAi.openDashboard, ultraAi.openHermesDashboard, ultraAi.routeSelection, ultraAi.showHealth
declared == registered: true
openControlPanel ok
```

Incident: the first VSIX contained a 13726-byte `icon.png`, 2 bytes short. The cause was CR-byte stripping on the
binary copy, and running `fix-eol.sh` later corrupted `icon.png` and `UltraAI.ico` the same way. I restored both from
`distribution/assets/branding/icons/` (sha256 now matches the source) and rebuilt the VSIX (hashes above). **Note:**
`/home/pc/bin/fix-eol.sh` strips `\r` from any untracked file that contains one, binaries included. Until these icons
are committed, or the script skips binaries, running it again corrupts them.

### release-packages.mjs `vsix` type

The edit is additive: a `buildVsix()` helper, a `vsix` entry in `TYPES` with `custom: buildVsix`, and a `def.custom`
branch in the package loop. It copies **tracked** files under `platform/extensions/ultra-ai-vscode/` into a temp dir
and runs vsce there. If vsce fails or is unavailable it prints `[warn] vsix: ... skipping` and continues. The test ran
with a temporary `GIT_INDEX_FILE` and `git add -N`, so the real index was not touched:

```
node scripts/release-packages.mjs v0.4.0-vsixtest --type=vsix
[ok] vsix                    7 files       20 KiB
```

Afterwards the test output dir `release-assets/v0.4.0-vsixtest` was deleted. Until the extension is committed, `--type=vsix` reports `[skip] vsix: no tracked files`.

## B. Desktop launcher (`platform/apps/desktop-launcher/`)

Files: `UltraAI.ps1`, `install.ps1`, `uninstall.ps1`, `UltraAI.ico` (copy of the existing branding `icon.ico`, so no PNG
conversion was needed), `README.md`. Packager: `distribution/scripts/package-desktop-launcher.ps1`.

- `UltraAI.ps1` starts `wsl.exe -d Ubuntu -- bash /home/pc/ucube/project/Ultra-AI/scripts/dev-stack.sh up` hidden unless `:8080` already answers. It then waits up to 180 s for `:8080`, opens `msedge --app=http://localhost:8080` (or the default browser if Edge is missing) and logs to `%LOCALAPPDATA%\UltraAI\launcher.log`. It has no tray icon.
- `install.ps1 [-Silent]` installs to `%LOCALAPPDATA%\UltraAI`, creates Start Menu and Desktop `.lnk` files with the icon, and writes `HKCU\Software\Microsoft\Windows\CurrentVersion\Uninstall\UltraAI`.
- `uninstall.ps1 [-Silent]` removes the shortcuts and the registry key, then deletes the install dir after it exits.

Build command (signing skipped, see below):

```
powershell -ExecutionPolicy Bypass -File distribution\scripts\package-desktop-launcher.ps1 -NoSign
UltraAI-Desktop-0.4.0.zip  206945 bytes  sha256 12d7d23852c2d2a7b73347a48d7c2ac20fa1b033991fe6f344e2e015bb8ae382
UltraAI-Setup-0.4.0.exe  241664 bytes  sha256 483f9f1f6f207eb6c3a8374bf9fe2b45b633f054ff6da6d5198187bf108715d0
```

Packaging fixes needed along the way: IExpress exits 1 when its inherited working directory is a UNC path
(`\\wsl.localhost\...`), so it now runs with `-WorkingDirectory <local temp>`. The `.SED` is written with CRLF.
`Compress-Archive` rejects UNC destinations, so the zip is built in `%TEMP%` and then copied.

Zip entries:

```
2443 UltraAI.ps1 | 2463 install.ps1 | 1196 uninstall.ps1 | 45116 UltraAI.ico | 1572 README.md | 241664 UltraAI-Setup-0.4.0.exe
```

Silent install test (`UltraAI-Setup-0.4.0.exe /Q`, copied to `%TEMP%` first):

```
exit code: 0
install dir C:\Users\PC\AppData\Local\UltraAI: README.md 1572, UltraAI.ico 45116, UltraAI.ps1 2443, uninstall.ps1 1196
shortcut OK: ...\Start Menu\Programs\Ultra AI.lnk -> powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "C:\Users\PC\AppData\Local\UltraAI\UltraAI.ps1" icon=...\UltraAI.ico,0
shortcut OK: C:\Users\PC\Desktop\Ultra AI.lnk -> (same)
DisplayName Ultra AI | DisplayVersion 0.4.0 | Publisher Ultra Cube Tech | InstallLocation C:\Users\PC\AppData\Local\UltraAI
UninstallString powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "C:\Users\PC\AppData\Local\UltraAI\uninstall.ps1"
```

Uninstall (`uninstall.ps1 -Silent`):

```
Removed ...\Start Menu\Programs\Ultra AI.lnk / Removed C:\Users\PC\Desktop\Ultra AI.lnk
Removed HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\UltraAI
after: dir exists=False reg exists=False, both shortcuts exist=False
```

The launcher itself (`UltraAI.ps1` starting the WSL stack and opening Edge) was **not** run in this session. All `.ps1` files parse with 0 errors.

## Signing

The packager implements the requested flow without `-NoSign`. It creates `CN=Ultra Cube Tech (self-signed)` once with
`New-SelfSignedCertificate -Type CodeSigningCert` in `Cert:\CurrentUser\My` and exports
`%USERPROFILE%\.ultra-ai\signing\ultra-ai-codesign.pfx` with a random 24-byte password stored in `pfx-password.txt` in the same folder.
It then signs every `.ps1` and the `.exe` with `Set-AuthenticodeSignature -HashAlgorithm SHA256 -TimestampServer http://timestamp.digicert.com`,
falling back to no timestamp if the timestamp server is unreachable. It never touches the Root or TrustedPublisher stores.

When the agent tried to run that flow, the sandbox blocked it ("creates a self-signed code-signing certificate ... and exports a PFX").
I did not try to work around the block. Current state:

```
Get-AuthenticodeSignature UltraAI-Setup-0.4.0.exe, UltraAI.ps1, install.ps1, uninstall.ps1, package-desktop-launcher.ps1
  -> Status=NotSigned  "The file ... is not digitally signed."
existing self-signed certs in CurrentUser\My: 0
signing dir exists: False
```

To sign, the owner runs this in their own PowerShell session:

```
powershell -ExecutionPolicy Bypass -File distribution\scripts\package-desktop-launcher.ps1
Get-AuthenticodeSignature release-assets\v0.4.0\UltraAI-Setup-0.4.0.exe | Format-List *
```

**Expected result and caveat.** A self-signed signature only proves the file has not changed since signing. On this machine
the status is `UnknownError` ("A certificate chain processed, but terminated in a root certificate which is not trusted"),
because the certificate is deliberately not in any trusted root store. Other machines show `UnknownError`/`NotTrusted`,
SmartScreen warns, and AllSigned execution policies still refuse the scripts. That stays true until the binaries are
signed with a certificate from a public CA (an OV or EV code-signing certificate). The PFX and password live only
under `%USERPROFILE%\.ultra-ai\signing\`, outside the repo.

## Repo hygiene

- `release-assets/` is gitignored (`.gitignore:169`), and `.gitignore` was not changed.
- `git ls-files --others --exclude-standard | grep -iE 'pfx|password'` finds nothing.
- Files touched: `platform/extensions/ultra-ai-vscode/**`, `platform/apps/desktop-launcher/**`, `distribution/scripts/package-desktop-launcher.ps1`, `scripts/release-packages.mjs` (additive), this document.
- Helper scripts outside the repo: `/home/pc/bin/ext-vsix.sh`, `ext-verify.js`, `ext-relpkg.sh`, `ext-iconcheck.sh`.

## Signing run (lead, 2026-12-18)

`powershell -ExecutionPolicy Bypass -File distribution\scripts\package-desktop-launcher.ps1` (owner-approved):

- Created `CN=Ultra Cube Tech (self-signed)` code-signing certificate in `Cert:\CurrentUser\My`
  (thumbprint `361800D1818BCE5A708795C56ADCF3C89B9BE9CE`, valid until 2029-12-19). Not added to any root store.
- PFX: `%USERPROFILE%\.ultra-ai\signing\ultra-ai-codesign.pfx`, password file beside it. Outside the repo.
- Signed with DigiCert timestamp: `install.ps1`, `UltraAI.ps1`, `uninstall.ps1` (the copies inside the zip/exe) and `UltraAI-Setup-0.4.0.exe`.
- `UltraAI-Desktop-0.4.0.zip` 246253 bytes, sha256 `04de3459d9c0d62804ef6924acf70638886a400b34f328ce6e8f28c4bc0ab047`
- `UltraAI-Setup-0.4.0.exe` 261520 bytes, sha256 `8796df24609019dbdd726c8cef998b0b05f4538f9b1f230ccfec95d54280f052`
- `Get-AuthenticodeSignature UltraAI-Setup-0.4.0.exe` → `Status UnknownError`, signer `CN=Ultra Cube Tech (self-signed)`, timestamped. `UnknownError` is the expected result for a self-signed root; it becomes `Valid` only with a CA-issued code-signing certificate.
- The repo sources under `platform/apps/desktop-launcher/` stay unsigned on purpose (signatures are applied to the packaged copies).

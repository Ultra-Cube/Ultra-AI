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

# Pending Approvals — irreversible/external actions queued, NOT executed

| #     | action                                                     | exact command / note                                                              | phase       |
| ----- | ---------------------------------------------------------- | --------------------------------------------------------------------------------- | ----------- |
| PA-01 | Push work to remote release branch                         | `git push -u origin Release/Dev` (HTTPS; SSH key unavailable on Windows)          | P0+         |
| PA-02 | Merge `review/2026-11-14` bundle into work branch          | requires bundle file + lockfile regeneration (`npm install` on WSL)               | P2          |
| PA-03 | Open WebUI written permission / enterprise licence request | external email to Open WebUI maintainers                                          | P5          |
| PA-04 | Move/archive `.github/copilot-instructions.md` (P0-18)     | gated                                                                             | P10         |
| PA-05 | Token/crypto features (G-4.2)                              | need written legal opinion                                                        | gated       |
| PA-06 | Any move of baseline files / tags                          | `baseline/pre-planning-*`, `v0.2.0-planning`, `v0.3.0-planning`                   | gated       |
| PA-07 | Install proprietary software (Obsidian)                    | user-installed only, never bundled                                                | P7          |
| PA-08 | WSL service restart (admin)                                | `Restart-Service WSLService -Force` or reboot — unblocks all runtime verification | environment |

## Owner approvals recorded 2026-12-18 (chat, Arabic; owner: Ultra Cube Tech)

The owner approved the following in the working session. Each row records what was executed.

| #     | approval                                                     | executed                                                                                                                               | evidence                                                |
| ----- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| OA-01 | Create git tags and GitHub releases                          | `v0.4.0` tagged and released; later patch tags follow the same path                                                                    | `docs/RELEASE_PACKAGING.md`, prompt-phase-status CP-Z11 |
| OA-02 | Install the Hermes `ultra-state` plugin into `~/.hermes`     | installed and enabled (`hermes plugins list`)                                                                                          | prompt-phase-status B2.3                                |
| OA-03 | Activate agent teams (`active`) with live dispatch to Hermes | 5 teams `active`, daily cap 40 calls; Hermes provider = OmniRoute → local model                                                        | `docs/audit/agent-teams-activation-evidence.md`         |
| OA-04 | Cloud keys (Kimi/Moonshot) and Ultra-Core credentials        | approved, **values not yet supplied** — nothing to configure until the owner provides them                                             | waiting-queue                                           |
| OA-05 | Legal sign-off (C-012 / T2)                                  | approval stated in chat; PA-05 (token/crypto, G-4.2) still requires a **written legal opinion** before any external commercial release | this file                                               |
| OA-06 | Install AirLLM                                               | installed in `/home/pc/.venvs/airllm`                                                                                                  | `docs/audit/airllm-install-evidence.md`                 |
| OA-07 | AgentVerse-OS host attempt                                   | attempted twice; blocked by missing ZFS kernel module, Incus, Tailscale                                                                | `docs/audit/agentverse-os-install-attempt.md`           |
| OA-08 | Code signing                                                 | self-signed certificate created in `Cert:\CurrentUser\My` (not trusted root); PFX outside the repo                                     | `docs/audit/desktop-extension-build-evidence.md`        |
| OA-09 | Track `package-lock.json` (CI `npm ci` needs it)             | lock file committed; `.gitignore` entry removed                                                                                        | `docs/audit/ci-pipeline-fix.md`                         |

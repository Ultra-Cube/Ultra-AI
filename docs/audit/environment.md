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

# Environment probe — v3.1 audit run (2026-11-21)

Branch: `autopilot/2026-11-21` @ f01d2bfc · Host: WSL2 Ubuntu on Windows.

## Toolchain (WSL)

| Tool                          | Version / status                                                          |
| ----------------------------- | ------------------------------------------------------------------------- |
| node (system)                 | v18.19.1 — **below repo minimum (>=20); do not use**                      |
| node (nvm default)            | v24.16.0 — **use this** (`source ~/.nvm/nvm.sh && nvm use 24`)            |
| npm                           | 11.13.0 (nvm) / 11.11.0 (system)                                          |
| python3                       | not installed                                                             |
| docker (WSL)                  | CLI absent — `docker`/`docker compose` unavailable inside WSL             |
| docker compose (Windows host) | v5.0.2 — Docker Desktop may be usable via Windows side, daemon unverified |
| playwright                    | not installed as binary; `npx playwright` would fetch v1.65.2             |
| GPU                           | none                                                                      |
| disk `/`                      | 889 GB free (8% used)                                                     |
| network                       | github.com 200, registry.npmjs.org 200                                    |

## Notes

- `npm ci` first ran under system Node v18 (1366→1386 pkgs OK); re-running under nvm Node 24 for correctness.
- `platform/frontend/next-env.d.ts` shows a modified banner-stripped generated file — auto-generated churn, left uncommitted.
- Live Next.js preview still runs on the Windows copy at `http://localhost:3000` (outside this worktree).
- Untracked helpers (`.omni-*.sh`, `.audit-dirs.sh`, `.banner-cleanup.mjs`, `nul`, …) remain in tree; excluded from commits.
- Prior-run constraint stands: ~475 gitlink dirty entries (C-015/C-018) must never be staged.

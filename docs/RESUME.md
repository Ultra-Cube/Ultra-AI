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

# How to resume work on Ultra AI

Last refreshed: 2026-12-19, branch `Release/Dev`. The older root `RESUME.md`
(2026-12-10 checkpoint) is kept for history; this file replaces it as the entry point.

## 1. Environment rules

- Repo: WSL Ubuntu, `/home/pc/ucube/project/Ultra-AI` (UNC: `\\wsl.localhost\Ubuntu\home\pc\ucube\project\Ultra-AI`).
- Run git only inside WSL (`wsl -d Ubuntu -- bash -lc "cd ... && git ..."`). Windows git over UNC strips exec bits and breaks the `control/*` symlinks.
- Node 24: `source ~/.nvm/nvm.sh && nvm use 24` (the default node is v18).
- After editing files over the UNC path, run `bash /home/pc/bin/fix-eol.sh` (restores LF unless HEAD uses CRLF).
- Do not run turbo or full builds, and do not run jest or builds while many dev servers run: WSL has 12 GB (`C:\Users\PC\.wslconfig`) and wedges with `0x8007274c`. Recovery: `wsl --shutdown`, start Docker Desktop, then `bash scripts/dev-stack.sh up`.
- Docker Desktop must be running on Windows before containers (Ollama, n8n, Open WebUI, OmniRoute, Prometheus, Grafana, Postgres) answer. After a Windows or WSL restart, start Docker Desktop first.

## 2. Start and check the stack

```bash
cd /home/pc/ucube/project/Ultra-AI
bash scripts/dev-stack.sh up        # Hermes :9119, desktop-bridge :19477, core-api :4000, gateway :4100, frontend :3000
bash scripts/hermes.sh up           # Hermes dashboard :9120 and api_server :8642 (do not survive a WSL restart)
bash scripts/omniroute.sh status    # OmniRoute container, :20128
bash scripts/port-matrix.sh         # up/down for every port
bash scripts/verify-all.sh          # full re-verification (see section 5)
```

| Service                             | Port                | Started by                                                                                                                |
| ----------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Frontend (Next dev)                 | 3000                | `dev-stack.sh`                                                                                                            |
| core-api                            | 4000 (gateway 4100) | `dev-stack.sh`                                                                                                            |
| Open WebUI                          | 8080                | Docker container `ultra-ai-open-webui`; `scripts/openwebui-setup.sh` applies connections, tools and branding (idempotent) |
| Ollama                              | 11434               | Docker container `ultra-ai-ollama`                                                                                        |
| n8n                                 | 5678                | Docker container `ultra-ai-n8n`; `scripts/n8n-import-workflows.sh` imports workflows                                      |
| OmniRoute                           | 20128               | `scripts/omniroute.sh up`                                                                                                 |
| Hermes                              | 9119 / 9120 / 8642  | `scripts/hermes.sh`                                                                                                       |
| OpenClaw                            | 18789               | native service                                                                                                            |
| Grafana / Prometheus / Alertmanager | 3001 / 9090 / 9093  | Docker                                                                                                                    |
| Agent Mirror / Cortex viz           | 3008 / 3010         | `dev-stack.sh` / `scripts/cortex-viz.sh`                                                                                  |

## 3. Credentials: where they live (values are never in git)

| Secret                                         | Location                                                                                                                                                                                |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| OmniRoute dashboard password and local API key | `control/config/docker/omniroute/.env` (gitignored): `INITIAL_PASSWORD`, `OMNIROUTE_API_KEY`                                                                                            |
| Open WebUI                                     | `WEBUI_AUTH=false` locally: sign in with `admin@localhost` and an empty password. If auth is enabled, set `OWUI_EMAIL`/`OWUI_PASSWORD` or `OWUI_TOKEN` for `scripts/openwebui-setup.sh` |
| Hermes api_server key                          | Hermes home directory (`~/.hermes`), read by the frontend proxy; not stored in the repo                                                                                                 |
| Cloud provider keys (Moonshot/Kimi, others)    | Not supplied yet (owner action OA-04). When supplied they go in env vars (`ULTRA_PROVIDER_KEY`, provider-specific names listed in `.env.example` files)                                 |
| GitHub release/package publishing              | CI secrets of `Ultra-Cube/Ultra-AI`; no `gh` CLI or token exists on this host                                                                                                           |

## 4. Phase status (source of truth: `docs/audit/prompt-phase-status.md`)

| Area                                                                                  | State                                                                                                                                                                                                                 |
| ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P0 Reconciliation, P1 audit, P2 recovery, P3 verification, P4 memory, P5 OSS research | Done                                                                                                                                                                                                                  |
| P6 Agent teams                                                                        | 5 teams `active` with daily cap; direct OpenClaw to Hermes wiring documented, not applied                                                                                                                             |
| P7 Integrations                                                                       | Capability matrix and API catalogue refreshed; upstream watcher and port-registry audit doc open                                                                                                                      |
| P8 Agent OS, Model Zoo, skills                                                        | Registry, router, `/agent-os` page (now with dispatch trails), 8 skills done; `n8n-nodes-ultra-ai` steps A, C to F unverified                                                                                         |
| P9 Design                                                                             | Contrast and structure sweep via `scripts/a11y-check.cjs` (see `docs/audit/a11y-report-2026-12.md`); RTL not implemented                                                                                              |
| P10/P11 Close-out                                                                     | `docs/FINAL_REPORT.md`, this file, `docs/audit/verification-report-2026-12.md`                                                                                                                                        |
| Owner-blocked                                                                         | Kimi/Moonshot key, Ultra-Core credentials, written legal opinion (PA-05), ArtCraft/web3ui/kiri source identification, AgentVerse-OS (no ZFS/Incus/Tailscale in WSL), Windows installer upload and signing certificate |

## 5. Verification and evidence

- `bash scripts/verify-all.sh` runs the port matrix, both generator `--check`s, the skills check, core-api jest, agent-teams jest, DCS tests, and frontend and core-api `tsc`. Latest output: `docs/audit/verification-report-2026-12.md`.
- `node scripts/check-skills.mjs` validates every `brain-stack/skills/**/SKILL.md` (frontmatter, name, description, links).
- `node scripts/model-eval.mjs` runs five fixed prompts against local Ollama models and writes `docs/audit/model-eval-<date>.md`.
- Accessibility sweep (Windows node, Edge + playwright-core in `%LOCALAPPDATA%\ua-pw`): `set PW_DIR=%LOCALAPPDATA%\ua-pw` then `node scripts\a11y-check.cjs --no-embed` (contrast needs `--no-embed`; structural checks also work with the default `?embed=1`).
- Generated artifacts: `node scripts/gen-team-artifacts.mjs [--check]`, `node scripts/gen-capability-map.mjs [--check]`, `python scripts/gen-project-memory.py`.

## 6. Where to look next

- Open owner items: `docs/audit/pending-approvals.md`, `docs/audit/waiting-queue.md`.
- Plan versus reality: `docs/audit/plan-vs-reality.md`.
- Release packaging: `docs/RELEASE_PACKAGING.md` (`scripts/release-packages.mjs`, tag `v*` triggers `release-publish.yml`).
- Known stale text outside the status doc: `docs/audit/capability-matrix.md` OmniRoute/Hermes rows; `engine-matrix.ts` note "OmniRoute build blocked by C-002".

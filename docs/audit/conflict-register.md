<!--
╔══════════════════════════════════════════════════════════════════════════╗
║                                                                          ║
║ ██╗   ██╗ ██╗     ███████╗ ██████╗   █████╗            █████╗  ██╗       ║
║ ██║   ██║ ██║    ╚══██╔══╝ ██╔══██╗ ██╔══██╗          ██╔══██╗ ██║       ║
║ ██║   ██║ ██║       ██║    ██████╔╝ ███████║          ███████║ ██║       ║
║ ╚██╗   ██╔╝██║       ██║    ██╔══██║ ██╔══██║          ██╔══██║ ██║      ║
║  ╚████╔╝  ███████╗  ██║    ██║  ██║ ██║  ██║          ██║  ██║ ██║       ║
║   ╚═══╝   ╚══════╝  ╚═╝    ╚═╝  ╚═╝ ╚═╝  ╚═╝          ╚═╝  ╚═╝ ╚═╝       ║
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

# P0.3 — Conflict Resolution Register

> Date: 2026-11-21 · Status: ACTIVE — new conflicts append here.

| ID | Conflict | Resolution | Status |
|----|----------|------------|--------|
| C-001 | Hermes vs Open WebUI dashboard authority | ADR-004: Hermes engine/dashboard backend, Open WebUI UI shell; external apps backend-only via API | RESOLVED (recorded in plan §3) |
| C-002 | OmniRoute `MODULE_NOT_FOUND ./db/omp` | RESOLVED 2026-12-11 (verified 2026-12-18): runs from prebuilt image `diegosouzapw/omniroute:3.8.55` (`ultra-ai-omniroute`, healthy, `/api/health` 200, `/v1/models` 200 with key; `docs/audit/omniroute-docker.md`, `scripts/omniroute.sh`). History: 2026-12-06: Turbopack OOM at 7.5 GB. 2026-12-09 retry with `.wslconfig` memory=12GB: `build:backend` started, then WSL wedged (`0x8007274c`) and needed `wsl --shutdown`. Second try, install of published `omniroute@3.8.55` into `~/.local/omniroute`: wedged again at 2 GB (removed). Do not build or `npm i` it on this host. | RESOLVED (Docker image) |
| C-003 | Docker availability | RESOLVED 2026-11-21: Docker Desktop host integration works; Grafana/Prometheus unblocked | RESOLVED |
| C-004 | `next-env.d.ts` banner stripped on `next dev` regen | Auto-generated file; banner script re-stamps on next run | ACCEPTED |
| C-005 | Health route fallback shape could be misread as gateway-up | Verified: true-down returns `offline` + `offline:true`; honest rendering | CLOSED |
| C-006 | `vlab` ASCII corruption in reports | Fixed `23595f9c`+`cc32817d`; zero matches repo-wide | CLOSED |
| C-007 | UI sprint work untracked in old plan | Merged as P1G in reconciliation; carried into v3 P5 | CLOSED |
| C-008 | OpenClaw private repo | RESOLVED for local use 2026-12-06: `external-integrations/AI-assistant_openclaw` is a full clone of Fadhel-SH fork (upstream openclaw/openclaw public); gateway LIVE on :18789 (HTTP 200, running since Dec 5) | RESOLVED |
| C-009 | n8n SUL licence vs redistribution | Connect-only sidecar; never vendored | RESOLVED (policy) |
| C-010 | Obsidian proprietary | Detect-only; never auto-installed | RESOLVED (policy) |
| C-011 | airllm `int8-quantize` patched | File present; verify runtime in P2.7 | OPEN → P2 |
| C-012 | T2 value layer vs G-4.2 legal sign-off | Design-only (`docs/T2_VALUE_LAYER_DESIGN.md`); not enabled | BLOCKED (owner) |
| C-013 | QC-P4B-15 Ultra-Core URL+creds | Awaiting owner input | BLOCKED (owner) |
| C-014 | Engine supervisor static catalog | Verified 2026-12-06: manifests.ts already has 12 presets incl. hermes, openclaw, n8n, omniroute. Re-probed 2026-12-18 (`scripts/port-matrix.sh`): up: frontend :3000, grafana :3001, agent-mirror :3008, cortex-viz :3010, core-api :4000, n8n :5678, open-webui :8080, prometheus :9090, alertmanager :9093, hermes :9119, ollama :11434, openclaw :18789, desktop-bridge :19477, omniroute :20128. Down: gateway :4100, Hermes dashboard :9120, Hermes api_server :8642 | PARTIAL → runtime-gated (3 ports down) |
| C-015 | Dirty submodule pointers (`control/{distribution,environments,infrastructure,platform}`) | 2026-12-18: `git status --short` (15 entries) shows no `control/*` entries, so the dirty pointers are gone. New finding: `git submodule status` fails with `no submodule mapping found in .gitmodules for path 'external-integrations/AI-Models_Biome'` (gitlink without mapping) | OPEN → P0.4 (gitlink mapping) |
| C-016 | Docker in WSL | Progress 2026-12-06: Docker Desktop running on Windows (server 29.2.1); WSL Ubuntu distro was not integrated (`/var/run/docker.sock` stale). FIXED 2026-12-10: Docker Desktop WSL integration for Ubuntu enabled in `%APPDATA%\Docker\settings-store.json` (backup `settings-store.json.bak-c016-20261211`); `docker` works inside WSL; Prometheus, Alertmanager and Open WebUI recreated after stale bind mounts | RESOLVED 2026-12-10 |
| C-017 | WSL distro hung — runtime verification (npm ci, tests, builds, engines) blocked; Windows-side static work only | WSL recovered 2026-12-04; all P3 runtime probes executed under `nvm exec 24` | RESOLVED |
| C-018 | ~468 dirty/untracked helper artifacts (`.omni-*.sh`, `.p*.py`, `.fix-*.py`, `.audit-dirs.sh`, …) pollute worktree | 2026-12-18: `find` (depth 3, excluding node_modules/external) finds none of those patterns; `git status --short` has 15 entries, all other agents' agent-team, script and docs edits. Keep selective `git add` | RESOLVED (verified 2026-12-18) |
| C-019 | `package.json`/`platform/shared/package.json` declare `"license": "MIT"` while root `LICENSE` is proprietary (Ultra Cube Tech, internal use only) | package.json is `private: true` so no publish leak today; flag for owner decision before any release — set `"license": "UNLICENSED"` or remove field | RESOLVED — package.json license fields set to UNLICENSED matching proprietary LICENSE (commit pending)
| C-020 | v3.1 merged-plan deliverable dirs are empty/missing (`brain-stack/agents/teams`, `brain-stack/memory/project`, `platform/services/agent-teams`, `platform/services/n8n-workflows`, `platform/services/n8n-nodes-ultra-ai`, `platform/backend/model-zoo`, `brain-stack/skills/ai-engineering`, `docs/integration`, `docs/models`, `docs/research`) | 2026-12-18 entry counts: teams 5, memory/project 18, agent-teams 6, n8n-workflows 7, n8n-nodes-ultra-ai 4, model-zoo 4, ai-engineering 8, docs/integration 2, docs/models 1, docs/research 1 (all non-empty). Content depth of P8 steps A/C–F still open in `prompt-phase-status.md` | RESOLVED for existence; remaining depth tracked in P8 |
| C-021 | `npm ci` ran under WSL default Node v18.19.1 while engines require >=20 | Re-verified 2026-12-04: all P3 probes under Node v24.16.0 / npm 11.13.0; `npm ci` + type-check + build + test + lint + format:check + guards all executed | RESOLVED |
| C-022 | Two divergent audit bases: v3.0 audit ran on `Release/Dev`; v3.1 audit runs on `autopilot/2026-11-21` (cut from `release/planning-study` @ f01d2bfc) | autopilot branch is authoritative for v3.1; `Release/Dev` diff must be reconciled before any merge | OPEN -> P11 |
| C-023 | Dirty `platform/frontend/next-env.d.ts` + ~468 untracked helper scripts persist (C-018 still live) | 2026-12-18: `next-env.d.ts` not in `git status`; helper scripts gone (see C-018). Selective `git add` only | RESOLVED (verified 2026-12-18) |
| C-024 | Fresh `npm ci` leaves `@prisma/client` ungenerate | FIXED 2026-12-06: root `postinstall` → `db:generate` in `@ultra-ai/api` (`prisma generate --schema=../../database/prisma/schema.prisma`); verified — client generates in ~1s | RESOLVED |
| C-025 | `@ultra-ai/api` Jest suite fails: `import.meta.url` under CJS ts-jest | FIXED 2026-12-06: `brain-stack.routes.ts` now resolves repo root via `process.cwd()` (works under jest/tsx/npm start); full suite re-run pending (WSL RAM contention with dev servers) | RESOLVED (verify pending) |
| C-026 | voice-recognition + memory-optimizer lint fails on CRLF | FIXED 2026-12-06: working-tree sources converted to LF; `.gitattributes` now enforces `eol=lf` for ts/tsx/js/jsx/mts/cts (per-extension — gitattributes has no brace expansion) | RESOLVED |
| C-027 | `format:check` sweeps vendored trees (21k warnings) | FIXED 2026-12-06: `.prettierignore` added — excludes `external-integrations/`, `external/`, `.devin/skills/`, build output, binaries | RESOLVED |
| C-028 | Rate-limit hook defect: the hook returned instead of sending a reply, so limits did not answer correctly | FIXED in `b0b80b0b`: the hook now sends 429 with Retry-After; local callers are exempt outside production; 4 tests | RESOLVED |
| C-029 | desktop-bridge default port 9477 did not match the client (19477) | FIXED in `99eabcb1`: bridge default port is 19477 | RESOLVED |
| C-030 | Supervisor kept stale state for containers started outside it (healthy external containers not seen as running; stop not always run) | FIXED in `99eabcb1`: healthy external containers count as running, `docker stop` always runs, waits up to 15 s for health after start; `/api/core` proxy empty-body and shadowed-variable bugs fixed; supervisor tests 20/20 | RESOLVED |
| C-031 | Agent Mirror has no LICENSE file upstream | Connect-only use: gitignored clone (@4f28b921), local three.js and 3d-force-graph, no code copied into the repo (`docs/audit/agent-mirror-integration.md`) | OPEN → owner: ask upstream for a licence |
| C-032 | CP-Z7 status reconciliation (2026-12-18): conflict rows that mirror `prompt-phase-status.md` | Changed: C-002 → RESOLVED (Docker image), C-014 refreshed (14 ports up, 3 down), C-015 refreshed (dirty pointers gone; `AI-Models_Biome` gitlink has no `.gitmodules` mapping), C-018 and C-023 → RESOLVED, C-020 → RESOLVED for existence. Unchanged: C-011 (AirLLM not installed), C-012/C-013 (owner), C-022, C-025 (jest re-run pending), C-031. Teams/AT rows not touched | RECORDED |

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
| C-002 | OmniRoute `MODULE_NOT_FOUND ./db/omp` | 2026-12-06: Turbopack OOM at 7.5 GB. 2026-12-09 retry with `.wslconfig` memory=12GB: `build:backend` started, then WSL wedged (`0x8007274c`) and needed `wsl --shutdown`. Second try, install of published `omniroute@3.8.55` into `~/.local/omniroute`: wedged again at 2 GB (removed). Do not retry on this host; use a larger or isolated host (see `agentverse-os-evaluation.md`) | OPEN → host-gated |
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
| C-014 | Engine supervisor static catalog | Verified 2026-12-06: manifests.ts already has 12 presets incl. hermes, openclaw, n8n, omniroute; LIVE engines confirmed: ollama :11434, openclaw :18789, n8n :5678, api :3001, monitoring :9090/:9093. Missing: omniroute :20128 (OOM), hermes :9119/:9120 | PARTIAL → runtime-gated |
| C-015 | Dirty submodule pointers (`control/{distribution,environments,infrastructure,platform}`) | Pre-existing local state; review before any commit/push | OPEN → P0.4 |
| C-016 | Docker in WSL | Progress 2026-12-06: Docker Desktop running on Windows (server 29.2.1), containers `ultra-ai-ollama` + `ultra-ai-n8n` UP. WSL Ubuntu distro NOT integrated — `/var/run/docker.sock` stale, `docker context use desktop-linux` fails (npipe unreachable from WSL). Needs Docker Desktop GUI: Settings → Resources → WSL Integration → enable Ubuntu | OPEN → owner GUI toggle |
| C-017 | WSL distro hung — runtime verification (npm ci, tests, builds, engines) blocked; Windows-side static work only | WSL recovered 2026-12-04; all P3 runtime probes executed under `nvm exec 24` | RESOLVED |
| C-018 | ~468 dirty/untracked helper artifacts (`.omni-*.sh`, `.p*.py`, `.fix-*.py`, `.audit-dirs.sh`, …) pollute worktree | Never stage them; selective `git add` per phase only; cleanup decision deferred to P10 | OPEN → P10 |
| C-019 | `package.json`/`platform/shared/package.json` declare `"license": "MIT"` while root `LICENSE` is proprietary (Ultra Cube Tech, internal use only) | package.json is `private: true` so no publish leak today; flag for owner decision before any release — set `"license": "UNLICENSED"` or remove field | RESOLVED — package.json license fields set to UNLICENSED matching proprietary LICENSE (commit pending)
| C-020 | v3.1 merged-plan deliverable dirs are empty/missing (`brain-stack/agents/teams`, `brain-stack/memory/project`, `platform/services/agent-teams`, `platform/services/n8n-workflows`, `platform/services/n8n-nodes-ultra-ai`, `platform/backend/model-zoo`, `brain-stack/skills/ai-engineering`, `docs/integration`, `docs/models`, `docs/research`) | Greenfield build in v3.1 P5-P8; all items MUST-scoped per Q16=A | OPEN -> P5-P8 |
| C-021 | `npm ci` ran under WSL default Node v18.19.1 while engines require >=20 | Re-verified 2026-12-04: all P3 probes under Node v24.16.0 / npm 11.13.0; `npm ci` + type-check + build + test + lint + format:check + guards all executed | RESOLVED |
| C-022 | Two divergent audit bases: v3.0 audit ran on `Release/Dev`; v3.1 audit runs on `autopilot/2026-11-21` (cut from `release/planning-study` @ f01d2bfc) | autopilot branch is authoritative for v3.1; `Release/Dev` diff must be reconciled before any merge | OPEN -> P11 |
| C-023 | Dirty `platform/frontend/next-env.d.ts` + ~468 untracked helper scripts persist (C-018 still live) | Selective `git add` only; never stage helpers; C-018 stays OPEN -> P10 | OPEN -> P10 |
| C-024 | Fresh `npm ci` leaves `@prisma/client` ungenerate | FIXED 2026-12-06: root `postinstall` → `db:generate` in `@ultra-ai/api` (`prisma generate --schema=../../database/prisma/schema.prisma`); verified — client generates in ~1s | RESOLVED |
| C-025 | `@ultra-ai/api` Jest suite fails: `import.meta.url` under CJS ts-jest | FIXED 2026-12-06: `brain-stack.routes.ts` now resolves repo root via `process.cwd()` (works under jest/tsx/npm start); full suite re-run pending (WSL RAM contention with dev servers) | RESOLVED (verify pending) |
| C-026 | voice-recognition + memory-optimizer lint fails on CRLF | FIXED 2026-12-06: working-tree sources converted to LF; `.gitattributes` now enforces `eol=lf` for ts/tsx/js/jsx/mts/cts (per-extension — gitattributes has no brace expansion) | RESOLVED |
| C-027 | `format:check` sweeps vendored trees (21k warnings) | FIXED 2026-12-06: `.prettierignore` added — excludes `external-integrations/`, `external/`, `.devin/skills/`, build output, binaries | RESOLVED |

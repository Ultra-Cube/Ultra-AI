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
| C-002 | OmniRoute `MODULE_NOT_FOUND ./db/omp` in `open-sse` | Try `npm run build:backend`; else full upstream clone into `external/github-forks/`; defer to P2.5 | OPEN → P2 |
| C-003 | Docker availability | RESOLVED 2026-11-21: Docker Desktop host integration works; Grafana/Prometheus unblocked | RESOLVED |
| C-004 | `next-env.d.ts` banner stripped on `next dev` regen | Auto-generated file; banner script re-stamps on next run | ACCEPTED |
| C-005 | Health route fallback shape could be misread as gateway-up | Verified: true-down returns `offline` + `offline:true`; honest rendering | CLOSED |
| C-006 | `vlab` ASCII corruption in reports | Fixed `23595f9c`+`cc32817d`; zero matches repo-wide | CLOSED |
| C-007 | UI sprint work untracked in old plan | Merged as P1G in reconciliation; carried into v3 P5 | CLOSED |
| C-008 | OpenClaw private repo (`fadhel-sh`) | Deploy via authenticated clone/`gh`; document in P2.3; blocked → register here | OPEN → P2 |
| C-009 | n8n SUL licence vs redistribution | Connect-only sidecar; never vendored | RESOLVED (policy) |
| C-010 | Obsidian proprietary | Detect-only; never auto-installed | RESOLVED (policy) |
| C-011 | airllm `int8-quantize` patched | File present; verify runtime in P2.7 | OPEN → P2 |
| C-012 | T2 value layer vs G-4.2 legal sign-off | Design-only (`docs/T2_VALUE_LAYER_DESIGN.md`); not enabled | BLOCKED (owner) |
| C-013 | QC-P4B-15 Ultra-Core URL+creds | Awaiting owner input | BLOCKED (owner) |
| C-014 | Engine supervisor static 10-service catalog | Needs Hermes/OpenClaw/n8n added as real engines (P2.8) | OPEN → P2 |
| C-015 | Dirty submodule pointers (`control/{distribution,environments,infrastructure,platform}`) | Pre-existing local state; review before any commit/push | OPEN → P0.4 |
| C-016 | C-003 marked Docker RESOLVED but env probes: no docker CLI inside WSL; compose v5.0.2 exists on Windows host only | Re-probe deferred — needs docker-in-WSL or Windows-side compose run; monitoring stack stays optional | OPEN → P11 |
| C-017 | WSL distro hung — runtime verification (npm ci, tests, builds, engines) blocked; Windows-side static work only | WSL recovered 2026-12-04; all P3 runtime probes executed under `nvm exec 24` | RESOLVED |
| C-018 | ~468 dirty/untracked helper artifacts (`.omni-*.sh`, `.p*.py`, `.fix-*.py`, `.audit-dirs.sh`, …) pollute worktree | Never stage them; selective `git add` per phase only; cleanup decision deferred to P10 | OPEN → P10 |
| C-019 | `package.json`/`platform/shared/package.json` declare `"license": "MIT"` while root `LICENSE` is proprietary (Ultra Cube Tech, internal use only) | package.json is `private: true` so no publish leak today; flag for owner decision before any release — set `"license": "UNLICENSED"` or remove field | RESOLVED — package.json license fields set to UNLICENSED matching proprietary LICENSE (commit pending)
| C-020 | v3.1 merged-plan deliverable dirs are empty/missing (`brain-stack/agents/teams`, `brain-stack/memory/project`, `platform/services/agent-teams`, `platform/services/n8n-workflows`, `platform/services/n8n-nodes-ultra-ai`, `platform/backend/model-zoo`, `brain-stack/skills/ai-engineering`, `docs/integration`, `docs/models`, `docs/research`) | Greenfield build in v3.1 P5-P8; all items MUST-scoped per Q16=A | OPEN -> P5-P8 |
| C-021 | `npm ci` ran under WSL default Node v18.19.1 while engines require >=20 | Re-verified 2026-12-04: all P3 probes under Node v24.16.0 / npm 11.13.0; `npm ci` + type-check + build + test + lint + format:check + guards all executed | RESOLVED |
| C-022 | Two divergent audit bases: v3.0 audit ran on `Release/Dev`; v3.1 audit runs on `autopilot/2026-11-21` (cut from `release/planning-study` @ f01d2bfc) | autopilot branch is authoritative for v3.1; `Release/Dev` diff must be reconciled before any merge | OPEN -> P11 |
| C-023 | Dirty `platform/frontend/next-env.d.ts` + ~468 untracked helper scripts persist (C-018 still live) | Selective `git add` only; never stage helpers; C-018 stays OPEN -> P10 | OPEN -> P10 |
| C-024 | Fresh `npm ci` leaves `@prisma/client` ungenerate — no `postinstall`/`prepare` hook; `@ultra-ai/api` type-check fails with ~50 `TS2305` until `npx prisma generate` run manually in `platform/backend/core-api` (schema `platform/database/prisma/schema.prisma`) | Fixed in-session for P3; permanent fix (root postinstall or documented step) deferred to MUST-fix pass — see verification-report F-P3-01 | OPEN → MUST-fix |
| C-025 | `@ultra-ai/api` Jest suite `src/index.test.ts` fails to run: `src/routes/brain-stack.routes.ts:28` uses `import.meta.url` (ESM) under CJS jest transform — "Jest encountered an unexpected token" | Fix options logged in verification-report F-P3-02 (path resolution without import.meta, or ESM jest config) | OPEN → MUST-fix |
| C-026 | `@ultra-ai/voice-recognition` (333 errors) + `@ultra-ai/memory-optimizer` (370 errors) lint fails: sources stored CRLF, prettier/prettier reports `Delete ␍` per line | `.gitattributes` eol=lf renormalize or `prettier --write` those workspaces — see F-P3-03 | OPEN → MUST-fix |
| C-027 | `format:check` glob sweeps vendored trees — 21,052 warnings, ~75% in `external-integrations/` + `.devin/`; missing `prettier-plugin-svelte` breaks on AionUi `.svelte` files | Add `.prettierignore` for vendored/agent dirs; install plugin or ignore `*.svelte` — see F-P3-04 | OPEN → MUST-fix |

<!--
╔══════════════════════════════════════════════════════════════════════════╗
║                                                                          ║
║ ██╗   ██╗ ██╗      ███████╗ ██████╗   █████╗                             ║
║ ██║   ██║ ██╗      ╚══██╔══╝ ██╔══██╗ ██╔══██╗                           ║
║ ██║   ██║ ██╗         ██║    ██████╔╝ ███████║                           ║
║ ╚██╗ ██╔╝ ██║         ██║    ██║  ██║ ██║  ██║                            ║
║  ╚████╔╝ ███████╗    ██║    ██║  ██║ ██║  ██║                            ║
║   ╚═══╝  ╚══════╝    ╚═╝    ╚═╝  ╚═╝ ╚═╝  ╚═╝                            ║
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

---
name: development
domain: dev
skills_whitelist:
  - contract-first-api
  - test-strategy
  - evidence-report
  - engine-adapter
  - provider-adapters
  - skill-authoring
  - adr-writing
  - preservation-guard
  - kanban-orchestration
token_budget: { prompt: 64000, completion: 8192 }
model_prefs: { tier: local-first, fallbacks: [ultra-ai/auto, deepseek-v3.2] }
workflow: [classify, plan, implement, lint, type-check, test, commit]
device_budget: { cpu: high, ram_mb: 6144, gpu: false }
apps: [filesystem, github-readonly, core-api:4000, frontend:3000, hermes:9119, ollama:11434]
gates: [lint-pass, type-check-pass, tests-pass, owner-approval-for-push]
---

# Environment: development

Software engineering on the Ultra-AI monorepo (Turborepo + npm workspaces).

## Toolchain (verified 2026-12)

- Node **24** via nvm: `source ~/.nvm/nvm.sh && nvm use 24` (default node is v18 — too old).
- Dev servers: `npx turbo run dev --concurrency=30` — default `npm run dev`
  fails (29 persistent tasks > concurrency 10). ~37 dev servers ≈ 6 GB RAM.
- WSL cap: **12 GB** (`C:\Users\PC\.wslconfig`). Avoid jest/build while the
  dev stack is up.
- Dev stack lifecycle: `bash scripts/dev-stack.sh up|down|status`
  (Hermes :9119, core-api :4000, frontend :3000 detached);
  `bash scripts/port-matrix.sh` probes all ports.
- Prisma: `npm ci` does not generate the client — root `postinstall` runs
  `db:generate`; manual: `npm run db:generate --workspace=@ultra-ai/api`.

## Workflow

1. `complexity-evaluator` scores the request; ≥66 → consider sub-agent fan-out
   (a03-architect review, a14-qa-security audit).
2. `skill-classifier` picks skills from `skills_whitelist` only.
3. Implement → `npm run lint` + `npm run type-check` → targeted tests.
4. Commit via `.githooks` (attribution trailers auto-appended — do not strip).
5. Push requires owner approval (gate).

## Resource rules

- No `docker build` / heavy installs inside WSL (wedges at 12 GB — see
  `docs/audit/env-stabilization.md`); OmniRoute `build:backend` needs a
  bigger host (waiting-queue W-03).
- Git commands run inside WSL only (`wsl.exe -e bash -lc`) — Windows git over
  `\\wsl$` strips exec bits on symlinks (`control/*`).

## Ports in scope

`3000` frontend · `4000` core-api · `9119` hermes · `9120` hermes dashboard ·
`11434` ollama · `18789` openclaw · `5678` n8n · `8080` open-webui ·
`20128` omniroute (down — W-03).

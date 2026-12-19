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

# Ultra-AI — Agent Guide

TypeScript monorepo (Turborepo, npm workspaces): `platform/` (frontend, backend, api, shared, services, devtools, apps), `brain-stack/`, `control/`, `infrastructure/`. Node >=20.

## Commands

- Dev: `npm run dev` (turbo) | Build: `npm run build` | Test: `npm run test` | Lint: `npm run lint` | Type-check: `npm run type-check`
- Docker stack: `npm run docker:dev` / `docker:down`

## Agent Assets (mdskills.ai + GitHub imports)

- Skills: `.devin/skills/` (~2,269 SKILL.md packs (mdskills.ai + GitHub forks import)) — invoke via `/name` or auto-trigger
- Subagents: `.devin/agents/` (architect, security-auditor, tdd-orchestrator, ...)
- Rules: `.cursor/rules/*.mdc` (TypeScript, Next.js, Node/Express, Vitest, +59 more; activation by globs/description)
- MCP: `.devin/mcp_config.json` (playwright, memory) + `.devin/mcp_config.local.json` (postgres — gitignored)
- GitHub fork skills: also merged into `.devin/skills/` from `external/github-forks/` (antigravity-awesome-skills, everything-claude-code, OfficeCLI, NemoClaw, OmniRoute, GitNexus, Understand-Anything, agentshield, clawhub, colibri, Edge0, airllm, rtk, open-code-review, obsidian-mind, Gnosis, ruflo, higgsfield-ai/skills). Repos kept for reference in `external/github-forks/` (gitignored).
- Security: `external/mdskills-catalog/security-scan-report.json` covers both imports; all flagged hits triaged — findings are security-tooling examples/docs or false positives, no active malicious content. `loki-mode` deleted.

## Conventions

- Follow existing patterns; verify with `npm run lint` + `npm run type-check` before done
- Database: Postgres (`DATABASE_URL`), Mongo, Redis via docker-compose

## Operational Notes (learned 2026-12)

- **Git:** run all git commands inside WSL (`wsl.exe -e bash -lc ...`). Windows git over `\wsl$` misreads exec bits and symlinks (`control/*` are symlinks, mode 120000) — committing from Windows strips `+x` from hooks and breaks symlinks.
- **Node:** use Node 24 via `source ~/.nvm/nvm.sh && nvm use 24` (default node is v18, too old).
- **Dev:** `npm run dev` fails — turbo has 29 persistent tasks > default concurrency 10. Use `npx turbo run dev --concurrency=30`. ~37 dev servers need ~6 GB RAM; WSL default 7.5 GB is tight — avoid running jest/build concurrently with dev.
- **Prisma:** `npm ci` does NOT generate the client. Root `postinstall` now runs `db:generate` for `@ultra-ai/api` (schema: `platform/database/prisma/schema.prisma`). Manual fallback: `npm run db:generate --workspace=@ultra-ai/api`.
- **Dev stack (WSL):** `bash scripts/dev-stack.sh up|down|status` starts Hermes (:9119), core-api (:4000) and the frontend (:3000) detached; `bash scripts/port-matrix.sh` probes the port matrix. WSL is capped at 12 GB (`C:\Users\PC\.wslconfig`). Heavy builds (OmniRoute `build:backend`, installing `omniroute`) wedged WSL with `0x8007274c`; recover with `wsl --shutdown`, then `dev-stack.sh up`. Generated artifacts: `node scripts/gen-team-artifacts.mjs [--check]` (team profiles, OpenClaw configs, n8n workflows); `bash scripts/n8n-import-workflows.sh` imports them into n8n.
- **Attribution:** commit hooks in `.githooks/` (via `.husky/` shims) auto-append Co-authored-by/Organization/Team trailers for the primary author — do not strip them; `commit-msg` validates them.
- **Line endings:** `.gitattributes` enforces LF for web sources; keep scripts LF.
- **History:** pre-attribution backup at `backup/pre-attribution-20261204`; Phase H rewrite executed 2026-12-05 (see `docs/attribution/HISTORY-REWRITE-DRYRUN.md`).

- **Windows-side noise (2026-12):** Windows Git and Windows tools over `\\wsl.localhost` can rewrite files with CRLF and cannot see exec bits or symlinks, so the editor may show thousands of "modified" files with no content change. Repo-local config is `core.autocrlf=false`, `core.eol=lf`, `core.filemode=false` (exec bits stay recorded in the index; add new ones with `git update-index --chmod=+x`), and the `control/*` symlinks are `skip-worktree`. Check and repair with `bash scripts/git-eol-health.sh [--fix]`.

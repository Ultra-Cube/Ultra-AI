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

# Open Items — live conflicts & MUST-fix backlog (v3.1 audit)

Canonical register: `docs/audit/conflict-register.md`. This file is the
agent-facing shortlist. Crosswalk: `docs/audit/plan-crosswalk.md`.

## Blocking-ish (P6+ work items)

- **C-024** — `prisma generate` missing from postinstall → type-check breaks on
  fresh `npm ci`. Fix: wire `prisma generate` into install/postinstall or docs.
- **C-025** — `@ultra-ai/api` Jest can't parse `import.meta.url` + `node:fs` in
  `src/routes/brain-stack.routes.ts:28` (ESM/CJS test config). Fix: Jest ESM
  config or transpile target.
- **C-026** — CRLF line endings: `@ultra-ai/voice-recognition` (333 problems),
  `@ultra-ai/memory-optimizer` (~370 errors). Fix: `.gitattributes` +
  `prettier --write` on those workspaces.
- **C-027** — `format:check` sweeps vendored `external-integrations/` + `.devin/`
  (~21k warnings). Fix: prettier ignore for vendored/imported trees.
- **C-019** — licence drift: root `LICENSE` proprietary vs package.json `MIT`
  strings (all packages `private: true`). Owner decision deferred to P6.
- **C-022** — divergent branches: `release/planning-study` (prior run, pushed)
  vs `autopilot/2026-11-21` (v3.1, unpushed). Reconcile at final gate.

## Owner cards still open (from planning decisions)

- G-1.9 control plane (Hermes vs OpenClaw boundary)
- G-4.1 residual: Ultra-Core public spec still missing → neutral signed-event
  outbox first
- C-12: choose canonical signed outbox (`services/ultra-core-bridge` vs
  `backend/outbox`) before P4B exporter work
- ADR gaps to author (P10): ADR-0003, 0004, 0008, 0009, 0010

## Housekeeping (deferred to P10)

- ~468 untracked `.omni-*.sh`/helper scripts + `nul` file — never stage (C-018/C-023)
- dirty `platform/frontend/next-env.d.ts` — generated, exclude
- `guard:update` suggested (10429 files not in manifest)

## Verified-good (do not re-litigate)

- type-check 36/36 PASS, build 31/31 PASS, copyright:check PASS, guard:check PASS
- 116/117 mermaid blocks parse (1 invalid kept as-is per C-08)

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

# P5 — Design & Brand Audit Report

Phase: **P5 — Design & Brand** (per `docs/planning/ULTRA_AI_MASTER_PLAN_V3.md:167-172`; requirements R15–R21 at lines 49–55).
Date: audit pass over UNC mount (`\\wsl.localhost\Ubuntu\home\pc\ucube\project\Ultra-AI`); WSL runtime unavailable (C-017).
Evidence ladder: `IDEA → SPEC → STUB → WORKING → VERIFIED`. Runtime/visual checks are `UNVERIFIED — needs WSL`.

## P5.1 — Kombai brand assets — VERIFIED (static)

- Logo spec: dark-gray rounded cube + orange "electron" dots/arcs between faces, Ultra-Zone scale-family style.
- `platform/frontend/public/brand/logo.svg` — isometric cube, faces `#1a1a1a`/`#232323`/`#333333` family, electron arcs + dots in `#ff7a00`/`#ff9a3d`, glow filter. Matches spec. `path: platform/frontend/public/brand/logo.svg:26-46`.
- Full asset set present: `favicon.svg`, `favicon-32.png`, `favicon-180.png`, `logo.png`, `logo.svg`, `app/icon.svg`.
- Palette: `platform/frontend/app/ultra-theme.css` — `--accent: #f97316` (orange-500 family), `--accent-2: #fbbf24`; dark chrome vars in same file; both CSS layers imported by `app/layout.tsx:24-25`.

## P5.2 — Palette sweep — PARTIAL

- Hardcoded hex outside theme files (stragglers to migrate to CSS vars):
  - `app/about/page.tsx` — 8× `#f97316` + 4 dark grays (`#14161c`, `#1b1e26`, `#20242e`, `#23262f`) hardcoded.
  - `app/ultra-zone/page.tsx`, `app/components/Sidebar.tsx`, `app/components/AgentOrbScene3D.tsx`, `app/dashboard/page.tsx` — contain `#rrggbb` literals.
- Dashboard flagged for redesign in master plan; page exists but dense-panel/hierarchy pass is `UNVERIFIED — needs WSL` (no runtime render possible).
- aion-ui/web3ui pattern evaluation: not performed — no licence-clean vendored copy in repo; recommend patterns-only adoption in a follow-up (would need upstream fetch).

## P5.3 — apply-copyright.mjs — VERIFIED (script exists, Kombai banner implemented)

- `scripts/apply-copyright.mjs` — idempotent banner tool; `MARKER = 'UCUBETECH-COPYRIGHT'` (`:21`); `bannerFor(file)` (`:79`) renders boxed Kombai-style ASCII frame with project/developer/team/copyright lines (visible in `logo.svg` header comment and `AGENTS.md` banner); modes `--check` / `--migrate`; writes `security/.copyright-applied.json`.
- `node scripts/apply-copyright.mjs --check` not run — Node available but repo-scale scan over UNC mount untested this pass; mark `UNVERIFIED — needs WSL` for full-tree run.

## P5.4 — Target pages — WORKING (routes exist, content present)

| Route          | File                       | Lines | Theme usage                | Notes                                                            |
| -------------- | -------------------------- | ----- | -------------------------- | ---------------------------------------------------------------- |
| `/settings`    | `app/settings/page.tsx`    | 153   | 0 `uai-/uz-` classes       | exists; content depth unverified                                 |
| `/about`       | `app/about/page.tsx`       | 139   | hardcoded hex (on-palette) | dev team + owner/supporter + rights content present per spec R18 |
| `/brain-stack` | `app/brain-stack/page.tsx` | 591   | 0 theme classes            | largest page; visual map + CRUD per R19 — CRUD wiring unverified |
| `/customers`   | `app/customers/page.tsx`   | 385   | 1 theme class              | client/team gate per R20 — unverified                            |
| `/models`      | `app/models/page.tsx`      | 289   | 2 theme classes            | Agent OS routing/policy per R21 (P3+P5) — unverified             |

## Conflicts / gates touched

- C-017 (WSL hung): all runtime checks deferred; PA-08 restart suggestion stands.
- PA-03 (Open WebUI licence request) remains owner-gated; Open WebUI untouched per ADR-003.
- No new conflicts registered this phase.

## Verdict

P5 = **PARTIAL / WORKING-static**: brand assets and banner tooling are VERIFIED static; page-level redesign polish and all runtime/visual verification are blocked on WSL. No destructive or gated actions taken.

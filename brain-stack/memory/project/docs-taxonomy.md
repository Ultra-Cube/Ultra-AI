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

# docs-taxonomy — routing memory

Canonical rules live in `.devin/skills/docs-router/SKILL.md` (authoritative).
This file records only **precedent decisions** that extend or override it.

## Precedents

- 2026-12 (CP-U): `docs/DOCUMENTATION_INDEX.md` regenerated as a
  folder-organized map (156 files). `docs/reference/PROJECT_DOCUMENTATION_INDEX.md`
  is an older generated index — kept for provenance, not canonical.
- 2026-12 (CP-U): `docs/branch-guide.md` created at docs root as a
  canonical top-level doc (branch inventory + workstream branch plan).
- 2026-12 (CP-U): API endpoint catalogue lives in `docs/audit/api-catalogue.md`
  (evidence-style). When API docs stabilize, a curated reference should move
  to `docs/api/` — currently empty by design.
- `PROMPT.md` at repo root is the single owner-mandated exception to the
  "no scratch docs at root" rule.
- `brain-stack/memory/project/` holds machine-facing artifacts; human/agent
  docs go under `docs/` — do not duplicate across the two.

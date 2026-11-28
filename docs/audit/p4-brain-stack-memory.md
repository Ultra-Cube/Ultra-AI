# P4 — Brain-Stack Project Memory Consolidation

**Date:** 2026-11 · **Phase:** P4 (audit run v3.1) · **Status:** DONE (static; runtime items UNVERIFIED — needs WSL)

## Scope

Per `brain-stack/prompts/ultra-ai-master-v3.md` P4: consolidate project memory in
`brain-stack/memory/` — facts index, contradictions crosswalk, ADR index — without
losing provenance. brain-stack/ remains temporary staging pending owner redistribution.

## What existed

- `memory/ops/` — project-map, status, ultra-core-integration-status.
- `memory/planning/` — contradictions.md (C-01…C-13), coverage, glossary, timeline,
  sources.jsonl, facts/ (8 files incl. planning.yaml), decisions/ (ADR-0001,
  ADR-0002, ledger.md, question-cards.md), phases-v3.md, s2b-progress.md.
- S2b status: 116 diagrams, 33 skills deepened.
- Two parallel ADR series discovered: planning `ADR-000x` (decisions/) and
  product `ADR-00x` (`docs/adr/` — ADR-001/002/003 written).

## Deliverables added

| File | Purpose |
|------|---------|
| `brain-stack/memory/planning/decisions/ADR-INDEX.md` | Unified index of both ADR series; marks REFERENCED-but-unwritten ADRs (0003, 0004, 0008, 0009, 0010) and fixes the numbering-collision rule |
| `brain-stack/memory/planning/facts/INDEX.md` | Index of the 8 canonical fact files + pointers to ops/planning/extracts stores |
| `brain-stack/memory/planning/contradictions.md` (+C-14…C-20) | Audit-register conflicts appended with crosswalk to `docs/audit/conflict-register.md` |

## Findings

- **ADR gaps:** master-v3 references ADR-003/004/008/009/0010 by number but only
  ADR-0001/0002 exist on disk. Product side has ADR-001/002/003. Several
  "ADR-0008 licence" and "ADR-0004 backend-only" decisions are effectively made
  (recorded in TODO G-0.3, conflict C-001) but never authored — flagged for P10
  doc-consolidation, not blocking.
- **Numbering collision:** two `ADR-00x` namespaces coexist; index defines the
  split (planning `ADR-NNNN-*` vs product `docs/adr/ADR-NNN-*`).
- **Memory health:** contradictions ledger now carries 20 rows; 7 OPEN audit-side
  items (C-14…C-20 mapping to register C-002/008/011/014/015/016/017/018).
- **UNVERIFIED — needs WSL:** nothing in P4 required runtime; all checks were
  filesystem/git static and completed on the Windows side over UNC.

## Commit

Selective `git add` of the three memory artifacts + this report only. The ~471
dirty helper files (C-018) and dirty submodule gitlinks (C-015) were NOT staged.

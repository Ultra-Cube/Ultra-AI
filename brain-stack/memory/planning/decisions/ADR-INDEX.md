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

# ADR Index — consolidated 2026-11 (audit P4)

Two ADR stores exist; this index unifies them. Status `WRITTEN` = file exists. `REFERENCED` = cited by TODO/prompts but file not yet authored.

## brain-stack/memory/planning/decisions/ (planning ADRs, ADR-000x series)

| ID       | Title                                                                                                                | Status                                          | File                              |
| -------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | --------------------------------- |
| ADR-0001 | Crew runtime: Hermes Agent + Claude Code (hybrid)                                                                    | Accepted 2026-11-11                             | `ADR-0001-runtime-hybrid.md`      |
| ADR-0002 | Planning release tag `v0.2.0-planning` + Apache-2.0 licence                                                          | Accepted 2026-11-11                             | `ADR-0002-release-tag-license.md` |
| ADR-0003 | Open WebUI unmodified upstream; Ultra AI chrome on own pages                                                         | REFERENCED (master-v3 §3)                       | —                                 |
| ADR-0004 | Hermes = engine/dashboard backend; external apps backend-only via API                                                | REFERENCED (master-v3 §3, conflict C-001)       | —                                 |
| ADR-0008 | Licence Apache-2.0 (G-0.3 decision)                                                                                  | REFERENCED (ULTRA_AI_TODO G-0.3)                | —                                 |
| ADR-0009 | 113-doc ingestion policy (extracts vs agent-read)                                                                    | REFERENCED (ULTRA_AI_TODO P0-07)                | —                                 |
| ADR-0010 | Set: layout, licence, naming, Hermes core, supervisor, data policy, engine policy, desktop, Gate-OS contract, outbox | REFERENCED — partially covered by ADR-0001/0002 | —                                 |

## docs/adr/ (product ADRs, ADR-00x series)

| ID      | Title                                                    | Status                                   | File                                                |
| ------- | -------------------------------------------------------- | ---------------------------------------- | --------------------------------------------------- |
| ADR-001 | Model Foundry v0                                         | WRITTEN                                  | `docs/adr/ADR-001-model-foundry-v0.md`              |
| ADR-002 | Ultra-Core receiver + tiers (T0/T1/T2, signed callbacks) | WRITTEN (G-4.1/G-4.2 recorded in ledger) | `docs/adr/ADR-002-ultra-core-receiver-and-tiers.md` |
| ADR-003 | Open WebUI mount                                         | WRITTEN                                  | `docs/adr/ADR-003-open-webui-mount.md`              |

## Cross-references / pending

- `decisions/ledger.md` — owner decision log (G-0.x, G-4.x cards); G-4.2 stays closed per P4B-02.
- `decisions/question-cards.md` — open owner cards: G-1.9 (control plane), G-4.1 residual (Ultra-Core spec), duplicate-outbox choice (contradiction C-12).
- Numbering collision risk: two series both use `ADR-00x`. Rule going forward: `brain-stack/…/decisions/ADR-NNNN-*.md` = planning series; `docs/adr/ADR-NNN-*.md` = product series. New ADRs must state their series.

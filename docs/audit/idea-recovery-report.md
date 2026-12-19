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

# P2 — Idea Recovery Report (v3.1)

> Date: 2026-12-04 · Branch: `autopilot/2026-11-21` · Status: COMPLETE (static analysis)
> Companion data: `idea-traceability.csv` (58 rows) · Prior detail: `p2-idea-recovery.md`

## 1. Sources recovered

| Source                    | Path                                                    | Role                                                                                                        |
| ------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Master Plan V3            | `docs/planning/ULTRA_AI_MASTER_PLAN_V3.md`              | R1–R36 requirements inventory, P0–P6 phases, G0–G6 gates                                                    |
| Plan reconciliation       | `docs/planning/PLAN_RECONCILIATION_2026-11.md`          | v1/v2 → v3 mapping                                                                                          |
| Living To-Do Board        | `brain-stack/workflows/ULTRA_AI_TODO.md`                | 114 phase-keyed tasks (P0a…P4B)                                                                             |
| Plan Extension 2026-11-21 | prompt appendix (M1–M10, phases P-A…P-F)                | Open WebUI shell, integration facades, Agent OS, agent teams, model zoo, skills, OSS research, design audit |
| Prior audit artifacts     | `docs/audit/*` (v3.0 series, commits 43ffe1ad…f01d2bfc) | P0–P6 + G6 findings reused                                                                                  |

## 2. Rollup

- **58 traceable items**: 36 requirements (R1–R36), 10 plan-extension items (M1–M10),
  12 board section rollups (B-P0a…B-P4B).
- Status counts: DONE 6 · DONE-policy 2 · DECIDED 4 · EVALUATED 1 · PARTIAL 14 ·
  IN-PROGRESS 4 · PLANNED 8 · OPEN 3 · BLOCKED 3 · IDEA 5 · ACTIVE 1 · gated 1.

## 3. Key findings

1. **v3.1 deliverable surface is greenfield**: `brain-stack/agents/teams/`,
   `brain-stack/models/model-zoo.yaml`, `platform/services/agent-teams/`,
   `platform/services/n8n-workflows/`, `platform/services/n8n-nodes-ultra-ai/`,
   `platform/backend/model-zoo/`, `brain-stack/skills/ai-engineering/`,
   `brain-stack/memory/project/`, `docs/integration/`, `docs/models/`,
   `docs/research/` are all **empty or missing** — the merged plan's build items
   (M2–M9) have no on-disk artifacts yet. They are the core of remaining phases.
2. **R6 shell decision resolved by Q1** (⭐): Next.js shell retained + Open WebUI
   chat + Hermes dashboard linked — recorded in `decisions-2026-11-21.md`.
   This narrows R6 from "port everything to Open WebUI" to "integrate via API".
3. **Carried-forward blockers unchanged**: C-002 (OmniRoute), C-008 (OpenClaw
   private repo), C-013 (Ultra-Core creds), C-016/C-017 resolved→re-scoped
   (WSL recovered; Docker still unverified inside WSL), C-019 (license field).
4. **New v3.1 conflicts** appended to `conflict-register.md` as C-020…C-023:
   empty deliverable dirs, Node-version drift on npm ci, branch divergence
   (`Release/Dev` vs `autopilot/2026-11-21`), dirty-worktree helper scripts.
5. **Nothing dropped**: every R-item and board section maps to a phase and a
   status; deferred items (B-P1F, B-P2, B-P3, B-P4B) remain gated/IDEA per plan.

## 4. Phase crosswalk (v3.1 audit phases → plan areas)

| Audit phase            | Covers                                  | Deliverable                                         |
| ---------------------- | --------------------------------------- | --------------------------------------------------- |
| P0 intake              | env, Q1–Q16 decisions                   | `environment.md`, `decisions-2026-11-21.md`         |
| P1 git audit           | all refs, 336 commits                   | `git-audit.md` + `git-audit.csv`                    |
| P2 (this)              | idea inventory, conflicts, traceability | `idea-traceability.csv`, this file, register C-020… |
| P3 verification        | runtime probes Node 24                  | `verification-report.md` (refresh)                  |
| P4 memory              | `brain-stack/memory/project/**`         | project memory artifacts                            |
| P5 agent teams         | R9, M3/M5/M7; AT-01…06                  | team YAMLs + services + n8n workflows + docs        |
| P6 model zoo + skills  | R10–R14, R21, M4/M6/M8                  | model-zoo.yaml, backend, n8n nodes, 8 SKILL.md      |
| P7 integration facades | M2, R7/R22/R26                          | `docs/integration/*.md`, facade specs               |
| P8 OSS research        | M9, R30                                 | `docs/research/oss-evaluation-2026-11.md`           |
| P9 design/brand        | R15–R20, M10                            | design audit refresh                                |
| P10 legal/consolidate  | R31, C-018/C-019                        | licence matrix, SBOM, TODO reconcile                |
| P11 final              | R29 wrap-up                             | gate report + push `autopilot/2026-11-21`           |

## 5. Caveats

- Traceability statuses are static-analysis verdicts; runtime claims stay
  `UNVERIFIED` until P3 probes complete under Node 24.
- `Plan-Extension-2026-11-21` source doc is not in-repo; M1–M10 descriptions are
  reconstructed from the v3.1 prompt appendix and marked accordingly.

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

# Plan Crosswalk — v3.1 Audit ↔ Master Plan V3 ↔ Board

> Date: 2026-12-04 · Branch: `autopilot/2026-11-21`
> Purpose: one row per plan requirement/task-group → audit phase → status → evidence.
> Status legend: DONE · PARTIAL · IN-PROGRESS · PLANNED · OPEN · BLOCKED · IDEA · DECIDED · GATED.

## A. Requirements R1–R36 (ULTRA_AI_MASTER_PLAN_V3.md)

| Req     | Area                                                                          | Audit phase | Status       | Evidence                                                                                                 |
| ------- | ----------------------------------------------------------------------------- | ----------- | ------------ | -------------------------------------------------------------------------------------------------------- |
| R1–R4   | Branch/file/skills/plan review                                                | P1          | PARTIAL/DONE | `git-audit.md`; `prior-plans-inventory.md`; `PLAN_RECONCILIATION_2026-11.md`                             |
| R5      | Hermes primary engine                                                         | P5/P6       | PARTIAL      | `platform/backend/hermes-runtime` exists; embedding spike OPEN                                           |
| R6      | Open WebUI shell → API integration                                            | P0 Q1       | DECIDED      | Q1: Next.js shell + Open WebUI chat + Hermes dashboard linked                                            |
| R7      | External apps API-only                                                        | P7          | DONE-policy  | connect-only sidecar policy (C-009)                                                                      |
| R8      | OpenClaw backend assistant                                                    | P5          | OPEN         | C-008 private repo gated                                                                                 |
| R9      | Agent teams (Dot/Muse/Grok Bot/SkillTree/AnyModelBot)                         | P5          | IN-PROGRESS  | team YAMLs + `platform/services/agent-teams`                                                             |
| R10–R11 | Agent OS + 8 model families                                                   | P6          | PLANNED      | `platform/backend/model-zoo` + `brain-stack/models/model-zoo.yaml`                                       |
| R12     | 8 platform skills (RAG/Agents/LLMOps/Evals/FT/Guardrails/AI Agent/Agentic AI) | P6          | IN-PROGRESS  | `brain-stack/skills/ai-engineering/*/SKILL.md`                                                           |
| R13     | ArtCraft/Craft-Anything RE skill                                              | P6          | GATED        | needs owner source assets                                                                                |
| R14     | DeepSeek offline harness; Kimi K2/K3 open-weight                              | P6          | PLANNED      | model-zoo entries; permissive-only (Q14)                                                                 |
| R15–R20 | Brand, palette, copy.txt, /about, /brain-stack, /customers                    | P9          | PARTIAL/DONE | `p5-design-brand.md` refresh + verification probes                                                       |
| R21     | /models gate + Agent OS routing/policy                                        | P6          | PLANNED      | model-zoo backend + page wiring                                                                          |
| R22     | Directory-Control-Systems complete + README                                   | P7          | OPEN         | verify DCS state at runtime                                                                              |
| R23     | Engine supervisor real engines                                                | P7          | PARTIAL      | manifests.ts churn hotspot; C-014 OPEN                                                                   |
| R24     | Docker Grafana + Prometheus                                                   | P3/P7       | OPEN         | C-016 re-probe; compose v5 on Windows host                                                               |
| R25     | OmniRoute MODULE_NOT_FOUND                                                    | P7          | OPEN         | C-002 → build:backend else upstream clone                                                                |
| R26     | System installs (Obsidian/Ollama/AirLLM)                                      | P7          | DECIDED      | Q7: Ollama+AirLLM w/ consent; Obsidian detect-only                                                       |
| R27–R29 | Audit crew, work distribution, 8h run + heartbeat                             | P0/P11      | DONE/ACTIVE  | this run; `heartbeat/hb-*.md`                                                                            |
| R30     | kiri container eval                                                           | P1          | EVALUATED    | `oss-candidates.md`                                                                                      |
| R31     | LICENSE + third-party inventory                                               | P10         | PARTIAL      | `p6-legal-release.md`; C-019 license-field OPEN                                                          |
| R32     | U1–U11 phases preserved                                                       | P0          | DONE         | reconciliation mapping retained                                                                          |
| R33     | Project memory in brain-stack + API docs                                      | P4          | PARTIAL      | `p4-brain-stack-memory.md`; v3.1 `memory/project/**` + `api-surface.md` added; doc freshness pending P10 |
| R34     | Internal-first, OSS advanced phases                                           | all         | DONE-policy  | Q3                                                                                                       |
| R35     | Branch review & selection                                                     | P0.4        | DECIDED      | Q8/Q9: push `autopilot/2026-11-21` only                                                                  |
| R36     | English plan doc + AI memory registration                                     | P0          | DONE         | `docs/planning` + memory index                                                                           |

## B. Plan-Extension items M1–M10 (phases P-A…P-F)

| Item                                           | Phase | Audit phase | Status                                              |
| ---------------------------------------------- | ----- | ----------- | --------------------------------------------------- |
| M1 Open WebUI shell eval + spike matrix        | P-A   | P0          | DONE (Q1)                                           |
| M2 External app integration facades + runbooks | P-B   | P7          | IN-PROGRESS → `docs/integration/*.md`               |
| M3 Agent OS dashboard shell                    | P-C   | P6          | PLANNED                                             |
| M4 Specialized model families wiring           | P-C   | P6          | PLANNED                                             |
| M5 n8n workflow pack for agent teams           | P-D   | P5          | PLANNED → `platform/services/n8n-workflows/*.json`  |
| M6 Custom n8n nodes `ultra-ai`                 | P-D   | P6          | PLANNED → `platform/services/n8n-nodes-ultra-ai/`   |
| M7 Hermes↔OpenClaw bidirectional bridge        | P-E   | P5/P7       | DECIDED (Q13) both directions                       |
| M8 AI-engineering skill pack (8 skills)        | P-F   | P6          | IN-PROGRESS                                         |
| M9 OSS evaluation research report              | P-F   | P8          | PLANNED → `docs/research/oss-evaluation-2026-11.md` |
| M10 Design/brand audit + Ultra Zone reference  | P-F   | P9          | IN-PROGRESS                                         |

## C. Board sections (ULTRA_AI_TODO.md)

| Section                 | Tasks | Audit phase | Status                                |
| ----------------------- | ----- | ----------- | ------------------------------------- |
| P0a pre-tag additions   | 16    | P0/P10      | PARTIAL                               |
| P0b post-tag foundation | 7     | P0          | PARTIAL (licence-gate allowlist OPEN) |
| P1A Brain & supervisor  | 12    | P5/P7       | PARTIAL                               |
| P1B Model gateway       | 10    | P6/P7       | PARTIAL                               |
| P1C Embedded engines    | 10    | P7          | PARTIAL (connect-only sidecars)       |
| P1D Experience          | 9     | P9          | PARTIAL (shell decided Q1)            |
| P1E Agents network      | 5     | P5          | PARTIAL                               |
| P1F Model Foundry v0    | 7     | —           | IDEA (deferred)                       |
| P2 Desktop app          | 10    | —           | IDEA (deferred)                       |
| P3 Gate-OS readiness    | 7     | —           | IDEA (deferred)                       |
| P4 Ultra Core bridge    | 21    | P7          | PARTIAL (contract-first)              |
| P4B Ultra Core env      | 15    | —           | BLOCKED (C-013 creds)                 |

## D. v3.1 deliverable map (empty dirs → owner phase)

| Path                                           | Phase | Items                          |
| ---------------------------------------------- | ----- | ------------------------------ |
| `brain-stack/agents/teams/*.yaml`              | P5    | R9, M3/M5/M7, AT-01…06         |
| `platform/services/agent-teams/`               | P5    | team runtime specs             |
| `platform/services/n8n-workflows/`             | P5    | M5 workflow JSONs              |
| `brain-stack/memory/project/**`                | P4    | R33 project memory             |
| `platform/backend/model-zoo/`                  | P6    | R10–R11, R21 backend           |
| `brain-stack/models/model-zoo.yaml`            | P6    | 8 families schema (Appendix C) |
| `platform/services/n8n-nodes-ultra-ai/`        | P6    | M6 custom nodes                |
| `brain-stack/skills/ai-engineering/*/SKILL.md` | P6    | R12, M8 (8 skills)             |
| `docs/models/model-zoo.md`                     | P6    | R10–R11 docs                   |
| `docs/integration/*.md`                        | P7    | M2 facades + runbooks          |
| `docs/research/oss-evaluation-2026-11.md`      | P8    | M9                             |
| design audit refresh                           | P9    | M10                            |
| `ULTRA_AI_TODO.md` reconcile                   | P10   | R31 + board sync               |

## E. Open decisions carried to owner (pending-approvals.md)

- C-002 OmniRoute build path · C-008 OpenClaw access · C-011 airllm runtime verify
- C-013 Ultra-Core creds · C-015 submodule pointers · C-016 Docker re-probe
- C-018 helper cleanup · C-019 license field · C-022 Release/Dev divergence

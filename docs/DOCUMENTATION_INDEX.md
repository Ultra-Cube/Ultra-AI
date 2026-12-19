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

# DOCUMENTATION_INDEX.md — Complete Documentation Map

**Last Updated**: 2026-12 (CP-U round) · **Status**: regenerated — 156 markdown files indexed

> **Placement rule:** every `*.md` is routed by the `docs-router` skill
> (`.devin/skills/docs-router/SKILL.md`). This index is the human-readable
> map of that taxonomy. When adding a doc, place it per the routing table
> and update this file.

---

## 0. Start here

| Doc                                                               | Purpose                                                                 |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------- |
| [README.md](README.md)                                            | Project entry point (repo root)                                         |
| [AGENTS.md](../AGENTS.md)                                         | Agent operating guide — commands, conventions, WSL rules                |
| [PROMPT.md](../PROMPT.md)                                         | Owner master prompt — source of all phase requirements                  |
| [docs/audit/prompt-phase-status.md](audit/prompt-phase-status.md) | **Canonical phase ledger** — every PROMPT.md item with status/evidence  |
| [docs/audit/waiting-queue.md](audit/waiting-queue.md)             | Owner-action items blocking progress                                    |
| [docs/branch-guide.md](branch-guide.md)                           | Branch inventory + proposed workstream branches                         |
| [brain-stack/memory/project/](../brain-stack/memory/project/)     | Machine-facing project memory artifacts (state, decisions, API surface) |

---

## 1. `docs/` root — canonical platform docs (24 files)

| Doc                                | Topic                                  |
| ---------------------------------- | -------------------------------------- |
| AGENT_STUDIO_ARCHITECTURE.md       | Agent Studio subsystem design          |
| API_DOCUMENTATION.md               | Public API reference                   |
| API_ENDPOINT_TESTING_GUIDE.md      | Endpoint testing procedures            |
| CONSOLIDATED_ENGINEERING_SPEC.md   | Consolidated engineering specification |
| DEPLOYMENT_DEVOPS_STRATEGY.md      | DevOps/deployment strategy             |
| DEPLOYMENT_SCRIPTS.md              | Deployment script reference            |
| DOCKER_SETUP.md                    | Docker environment setup               |
| FEATURES_IMPLEMENTED.md            | Feature inventory                      |
| G42_T2_LEGAL_OPINION.md            | G42/T2 legal opinion                   |
| LEGAL_COMPLIANCE_FRAMEWORK.md      | Legal compliance framework             |
| MASTER_AGENT_PROMPT.md             | Master agent prompt                    |
| MASTER_ARCHITECTURE.md             | Master architecture overview           |
| OPEN_WEBUI_INTEGRATION.md          | Open WebUI integration notes           |
| OWNERSHIP_AND_INTEGRITY.md         | Ownership & integrity policy           |
| PERFORMANCE_MONITORING_STRATEGY.md | Performance monitoring strategy        |
| POC_VALIDATION_STRATEGY.md         | PoC validation approach                |
| PRODUCTION_DEPLOYMENT.md           | Production deployment guide            |
| PROJECT_GOVERNANCE_FRAMEWORK.md    | Governance & decision-making           |
| RESOURCE_ACQUISITION_STRATEGY.md   | Resource acquisition strategy          |
| T2_VALUE_LAYER_DESIGN.md           | T2 value-layer design                  |
| UPSTREAM_INTEGRATION_INVENTORY.md  | Upstream integrations inventory        |
| README.md                          | docs/ folder readme                    |
| DOCUMENTATION_INDEX.md             | This file                              |
| branch-guide.md                    | Branch guide                           |

## 2. `docs/adr/` — Architecture Decision Records (3)

ADR-001 model-foundry-v0 · ADR-002 ultra-core-receiver-and-tiers · ADR-003 open-webui-mount

## 3. `docs/architecture/` — System design (4)

ai-os-blueprint · distributed-processing · system-architecture · zero-ai-integration

## 4. `docs/audit/` — Audit evidence & status (46) — **active working area**

Key files: `prompt-phase-status.md` (phase ledger), `waiting-queue.md`,
`api-catalogue.md`, `capability-matrix.md`, `agentverse-os-evaluation.md`,
`omniroute-docker.md`, `openwebui-primary-shell.md`, `hermes-integration.md`,
`agent-teams-evidence.md`, `model-zoo-evidence.md`, `brain-stack-viz-projects.md`,
gate reports `g0-gate-report*.md` / `g6-gate-report*.md` / `g0-g6-gates-v31.md`,
`heartbeat/` session heartbeats, `logs/`.

## 5. `docs/planning/` — Plans & roadmaps (8)

COMPLETION_STATUS · CRITICAL_ISSUES · DEPLOYMENT_TIMELINE · DEVELOPMENT_ROADMAP ·
PLAN_RECONCILIATION_2026-11 · PROJECT_STATUS_REPORT · REMAINING_TASKS · ULTRA_AI_MASTER_PLAN_V3

## 6. `docs/phases/` — Phase deliverables (6)

PHASE*18*_ (checklist, completion, deliverables, delivery) · PHASE*19*_ (completion, delivery)

## 7. `docs/guides/` — How-to (2)

QUICK-START · USER-GUIDE

## 8. `docs/operations/` — Ops runbooks (6)

DOCKER_BUILD_VERIFICATION · DOCKER_CHEATSHEET · K8S_COMMANDS_REFERENCE ·
LOCAL_RUN_GUIDE · PHASE_19_K8S_GUIDE · sidecar-updates

## 9. `docs/api/` — API docs

_(empty — API catalogue currently lives in `docs/audit/api-catalogue.md`; move candidates when API docs stabilize)_

## 10. `docs/security/` — Security (1)

security-framework.md

## 11. `docs/legal/` — Legal (1)

THIRD_PARTY_NOTICES.md (+ root-level LEGAL_COMPLIANCE_FRAMEWORK, G42_T2_LEGAL_OPINION)

## 12. `docs/business/` — Business (4)

business-model · competitive-analysis · go-to-market · market-analysis

## 13. `docs/design/` + `docs/ux-design/` + `docs/ui/` — Design (5)

design-audit · open-webui-ui-analysis · user-journeys · user-personas · zeroai-ui-spec

## 14. `docs/models/` — Model catalogues (1)

model-zoo.md (+ audit evidence `docs/audit/model-zoo-evidence.md`)

## 15. `docs/integration/` — Third-party integrations (2)

agent-teams · external-apps

## 16. `docs/research/` — Evaluations (1)

oss-evaluation-2026-11 (+ `docs/audit/oss-candidates.md`, `agentverse-os-evaluation.md`)

## 17. `docs/reports/` — Session reports (3)

SESSION_COMPLETION_FINAL_SUMMARY · SESSION_EXTENDED_COMPLETION_REPORT · SESSION_REPORT_PHASE_18

## 18. `docs/reference/` — Reference (1)

PROJECT_DOCUMENTATION_INDEX.md (older generated index — superseded by this file for routing purposes)

## 19. `docs/spikes/` — Experiments (4)

at-01-hermes-openclaw-interop · hermes-embed-wsl2-2026-11-14 · hermes-embed-results-wsl2-2026-11-15 · hermes-embed-wsl2-rerun-2026-11-15

## 20. `docs/attribution/` — Git/attribution provenance (4)

CHECKPOINT-A · HISTORY-REWRITE-DRYRUN · IDENTITIES · README

## 21. `docs/v2/` — v2 planning docs (7)

legal-licensing · master-plan · release-notes-v0.2.0/v0.3.0-planning · technical-spec(+s14.patch) · ultra-core-integration

## 22. `docs/archive/` — Frozen history (24) — never edit

`archive/2026-11/` phase reports & summaries · `archive/root/` early project docs

---

## Maintenance contract

1. New `*.md` → route via `docs-router` skill → add row here.
2. Moved/renamed docs → update links here and in `prompt-phase-status.md`.
3. Folder counts above are regenerated manually per audit round — if the
   tree drifts, re-run the folder listing and refresh sections 1–21.

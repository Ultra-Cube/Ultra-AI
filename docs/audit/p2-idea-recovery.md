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

# P2 — Idea Recovery, Conflict Register Update & Crosswalk

> Date: 2026-11-21 · Branch: `Release/Dev` · Status: COMPLETE (static analysis; runtime items UNVERIFIED — needs WSL)

## 1. Idea recovery — sources and inventory

| Source                                                       | Path                                                                                                     | Role                                       |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| Living To-Do Board (authoritative task list, 114 checkboxes) | `brain-stack/workflows/ULTRA_AI_TODO.md`                                                                 | Phase-keyed tasks P0a…P4B with status tags |
| Master Plan V3                                               | `docs/planning/ULTRA_AI_MASTER_PLAN_V3.md`                                                               | Phase roadmap + gates                      |
| Plan reconciliation                                          | `docs/planning/PLAN_RECONCILIATION_2026-11.md`                                                           | v1/v2 → v3 mapping                         |
| Build prompt v1.0 (WP-0…WP-12)                               | adopted into S-phases per TODO §4                                                                        | WP↔S-phase crosswalk already recorded      |
| Prior audit artifacts                                        | `docs/audit/prior-plans-inventory.md`, `docs/audit/decisions-auto.md`, `docs/audit/conflict-register.md` | P0.1/P0.3 outputs                          |

### Task rollup by board section

| Section                   | Tasks | Content                                                                                                                                                                                |
| ------------------------- | ----: | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P0a — pre-tag additions   |    16 | facts F1–F10, baseline manifest, gate cards, 33 skills, plugin, memory bank, 113-doc ingest, 117 Mermaid blocks, contradiction ledger, ADRs, licence matrix, gitlink recovery          |
| P0b — post-tag foundation |     7 | package-lock CI, LICENSE/README, copilot-instructions, Sentinel rename, Gata-OS→Gate-OS, 306 API tests, licence-gate allowlist                                                         |
| P1A — Brain & supervisor  |    12 | Hermes embed spike, brain pkg, memory bridge, skill registry, MCP hub, engine manifests, supervisor, edge proxy, port registry, secrets vault, Sentinel metrics, signed outbox         |
| P1B — Model gateway       |    10 | adapter port, OpenAI/Anthropic/Ollama/generic, DeepSeek/GLM/Kimi, Manus/OpenManus, routing engine, data-classification policy, model catalog, 9router upstream, metering, eval harness |
| P1C — Embedded engines    |    10 | Ollama, OpenClaw, 9router, Open WebUI, Langflow, Dify, n8n, OpenHands, WorkflowEngine port, conformance suite                                                                          |
| P1D — Experience          |     9 | console shell AR/EN RTL, chat hub, automation hub, 3× 3D views, ZeroAI adaptive UI, persona profiles, WCAG 2.2 AA                                                                      |
| P1E — Agents network      |     5 | registry, task bus, delegation policies, audit/replay, Studio→dev-crew mapping                                                                                                         |
| P1F — Model Foundry v0    |     7 | Foundry ADR, dataset pipeline w/ licences, SFT/LoRA recipe, eval gates                                                                                                                 |
| P2 — Desktop app          |    10 | Tauri 2 shell, Linux+Windows installers, first-run wizard                                                                                                                              |
| P3 — Gate-OS readiness    |     7 | `/v1` contract, integration points only                                                                                                                                                |
| P4 — Ultra Core bridge    |    21 | contract-first; blockchain deferred                                                                                                                                                    |
| P4B — Ultra Core env      |    15 | outbox, signer, QC-P4B-15 gate                                                                                                                                                         |

### Status rollup (from board tags)

`VERIFIED` 7 · `DONE` 2 · `WORKING` 15 · `PARTIAL` 1 · `IDEA` 52 · remainder unmarked/blocked-by-gate.

Key carried-forward OPEN items (not re-litigated here): P0-02 tag push (R2), P0-05 clean-sandbox plugin verify, P0-07b mechanical-extract agent read, P0-09..P0-12 partial rows, P0-16..P0-22 post-tag items, P1B-06/08/10, all of P1C/P1D/P1E-04..05, P1F remainder, P2..P4B gates.

## 2. Conflict register — new entries appended

See `conflict-register.md` rows C-016…C-018 added this phase:

| ID    | Conflict                                                                                                                    | Resolution                                                                             | Status          |
| ----- | --------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | --------------- |
| C-016 | C-003 marked Docker RESOLVED (2026-11-21) but this env probe: Docker Desktop won't start on Windows host                    | Re-probe on WSL; monitoring stack stays optional until verified                        | OPEN → P3       |
| C-017 | WSL distro hung — all runtime verification (npm ci, tests, builds, engines) blocked; only Windows-side static work possible | PA-08 owner action: `Restart-Service WSLService -Force` or reboot                      | BLOCKED (owner) |
| C-018 | ~468 dirty/untracked helper artifacts (`.omni-*.sh`, `.p*.py`, `.fix-*.py`, `.audit-dirs.sh`, etc.) pollute worktree        | Never stage them; selective `git add` per phase only; cleanup decision deferred to P10 | OPEN → P10      |

## 3. Crosswalk — audit phases ↔ plan areas

| Audit phase                        | Board sections / plan areas covered                                        | Deliverable                                                   |
| ---------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------- |
| P0 intake                          | env probe, decisions Q1–Q16 (all defaulted ⭐), pending approvals PA-01…08 | `environment.md`, `decisions-auto.md`, `pending-approvals.md` |
| P1 git audit                       | commit/branch/tag/author/hotspot analysis of 216 commits                   | `git-audit.md` + `git-audit.csv`                              |
| P2 (this)                          | idea inventory, conflict register, phase crosswalk                         | this file + register rows                                     |
| P3 verification                    | P0-21-style runtime checks, CI `npm ci`, test suite                        | `verification-report.md`                                      |
| P4 brain-stack memory              | memory bank, facts, contradictions C-001…C-035, ADR index                  | memory artifacts                                              |
| P5 OSS research                    | `oss-candidates.md` deepening, licence matrix, THIRD_PARTY                 | OSS report                                                    |
| P6 agent teams                     | Hermes/OpenClaw/n8n/P1C engines, P1E network                               | engine/agent report                                           |
| P7 external apps                   | Open WebUI, Langflow, Dify, n8n connect-only, Obsidian detect-only         | integration report                                            |
| P8 Agent OS + Model Zoo + 8 skills | P1B catalog, P1D ZeroAI, skill registry, model families                    | platform spec                                                 |
| P9 design/brand                    | Ultra Zone reference (Q4), design tokens, banner/licence headers           | brand report                                                  |
| P10 fix/consolidate/licence        | C-018 cleanup, licence-gate enforcement, SBOM, README truth                | consolidation commit(s)                                       |
| P11 final                          | resume doc, full status, handoff                                           | `final-report.md` + `RUN2_PROMPT.md` backlog                  |

## 4. Notes & caveats

- All 16 v3.1 intake decisions defaulted to ⭐ recommended options; each row in `decisions-auto.md` lists its reverse path.
- No owner answers received during intake window — gated items (R1/R2/G-\*) remain gated; see `pending-approvals.md`.
- Runtime-dependent claims are marked `UNVERIFIED — needs WSL` until PA-08 is actioned.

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

# Plan vs Reality — v3.1 run (autopilot/2026-11-21)

Date: 2026-12-04 · Scope: Q16=A (MUST items only).

## Phase ledger

| Phase                  | Deliverables                                                            | Status                                              | Evidence                                        |
| ---------------------- | ----------------------------------------------------------------------- | --------------------------------------------------- | ----------------------------------------------- |
| P0 intake/env          | decisions-2026-11-21.md, environment.md                                 | DONE                                                | commit 747804bd                                 |
| P1 git audit           | git-audit.md/csv (336 commits, all refs)                                | DONE                                                | 6e835c6b                                        |
| P2 idea recovery       | idea-traceability.csv, idea-recovery-report.md, plan-crosswalk.md       | DONE                                                | 2ab4595f                                        |
| P3 verification        | verification-report.md + runtime probes                                 | DONE w/ findings                                    | cecab652 (test/lint/format FAIL: C-025/026/027) |
| P4 memory              | brain-stack/memory/project/\*\*, api-surface                            | DONE                                                | 8851d874                                        |
| P5 agent teams         | teams/\*.yaml, services/agent-teams                                     | DONE (spec-level)                                   | 0ff4e9d3                                        |
| P6 MUST remainder      | model-zoo.yaml+backend, 8 skills, rag/evals/guardrails, n8n nodes, docs | DONE (skeletons marked STUB/SPEC)                   | 8644202b                                        |
| P7 integration facades | docs/integration/\*.md                                                  | SPEC only — live wiring needs running stack (C-016) | 8644202b                                        |
| P8 OSS eval            | docs/research/oss-evaluation-2026-11.md                                 | DONE                                                | 8644202b                                        |
| P9 design audit        | docs/design/design-audit.md                                             | DONE (doc-level; pixel sweep pending runtime)       | 8644202b                                        |
| P10 reconcile          | this file, license fix C-019, status sync                               | DONE                                                | this commit                                     |
| P11 gates              | G0–G6 refresh + final report                                            | DONE                                                | final commit                                    |

## Requirement coverage (R1–R36, abridged)

- DONE-policy: R6 (Q1), R7, R26 (Q7), R34 (Q3), R35 (Q8/Q9), R36.
- DONE: R27–R29 (this run + heartbeats), R30 (oss-candidates), R31 (LICENSE+TPN; C-019 fixed), R32.
- PARTIAL: R5, R9, R10–R14, R15–R21, R22–R25, R33 — skeletons/docs committed; runtime verification blocked on Docker/services (C-016) and creds (C-013).
- BLOCKED: C-012, C-013 (owner credentials).
- GATED/IDEA (out of MUST scope): P1F–P4B board sections, ArtCraft skill (C-020→built skeleton only).

## Honest gaps

- New backend packages are contract skeletons — no runtime tests yet.
- n8n workflows JSON not yet emitted (M5 partial: docs + service dir only).
- format:check/test/lint remain red repo-wide (C-025/026/027) — pre-existing, not introduced by this run.

## 2026-12-09: Plan vs reality after completion phases CP-A..CP-I

This section supersedes the 2026-12-04 tables above where they differ.
Evidence for every row is in the named file. "Partial" means some of the item works and some does not.
Phases CP-J (Brain-Stack map) and CP-K1 (Agent OS) were still in progress when this was written and are not counted as done.

| Plan item                          | Planned                                                              | Reality                                                                                                                                                                                                                                                                        | Evidence file                                                             |
| ---------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| Attribution (Part A)               | Every commit carries author, committer and trailers; hook, tests, CI | Done. 5/5 attribution tests pass; hook prints `commit-attribution: OK` per commit                                                                                                                                                                                              | `docs/attribution/CHECKPOINT-A.md`                                        |
| Environment stability (CP-A)       | WSL memory fix, restart procedure, port check                        | Done. `.wslconfig` is 12 GB; `scripts/dev-stack.sh` and `scripts/port-matrix.sh` exist. Heavy builds still wedge WSL (see OmniRoute)                                                                                                                                           | `docs/audit/env-stabilization.md`                                         |
| Project memory (P1.6, CP-E)        | 16 memory artifacts, colour sweep                                    | Done. 16 files in `brain-stack/memory/project/`; 21 hard-coded accents replaced                                                                                                                                                                                                | `brain-stack/memory/project/`, `docs/audit/design-sweep-n1.md`            |
| Dashboard backend (CP-B1)          | Engine matrix, skills API, model policy API, restart                 | Done and unit-tested (7 jest tests). Restart needs the desktop-bridge on :19477, which was not running                                                                                                                                                                         | `docs/audit/dashboard-backend-evidence.md`                                |
| Dashboard frontend (CP-B2)         | Skills page, model policy panel, restart button                      | Done at HTTP and type-check level. No browser click-through                                                                                                                                                                                                                    | `docs/audit/dashboard-frontend-evidence.md`                               |
| Hermes deployment (P2.4)           | Hermes running and controllable                                      | Partial. `hermes serve` runs natively on :9119 and `/api/health` returns 200. Dashboard :9120 and the bridge control path are not started                                                                                                                                      | `docs/spikes/at-01-hermes-openclaw-interop.md`                            |
| OmniRoute (P2.7, B5.x, U6, M6)     | Fix MODULE_NOT_FOUND, run on :20128, use as primary provider         | Blocked, not done. Build and package install each wedged WSL at 12 GB; both reverted. Needs a larger or separate host (W-03)                                                                                                                                                   | `docs/audit/prompt-phase-status.md` (P2.7), `docs/audit/waiting-queue.md` |
| OpenClaw to Hermes interop (AT-01) | JSON-RPC round trip                                                  | Partial. Both gateways accept a WebSocket upgrade; no JSON-RPC message exchange verified. No protocol document in the repo (W-08)                                                                                                                                              | `docs/spikes/at-01-hermes-openclaw-interop.md`                            |
| Agent teams (P6, AT-02..AT-09)     | Profiles, configs, workflows, panel, guardrails, dry-run             | Built, but inactive by design. 5 Hermes profiles, 5 OpenClaw configs, 7 n8n workflows imported inactive, Teams panel, guardrails, dry-run transcripts for 5 teams. All teams stay `declared`; none has run for real. OpenClaw config schema not validated against a live agent | `docs/audit/agent-teams-evidence.md`                                      |
| Model zoo and routing (P3.2, G3)   | Families, tiers, router, install and observe                         | Partial. 18 candidates in 8 families, policy API, `model-router` workflow. Only `llama3.2:1b` is installed; no install-and-observe demo; cloud keys not set                                                                                                                    | `docs/audit/model-zoo-evidence.md`                                        |
| Eight platform skills (P4.1, T-19) | Eight skills registered and usable                                   | Registered and visible with icon and colour via `/skills`. Invocation and governance not demonstrated                                                                                                                                                                          | `docs/audit/model-zoo-evidence.md`, `brain-stack/skills/CATALOG.md`       |
| AgentVerse-OS (CP-G)               | Evaluate as host                                                     | Evaluation done. The pilot has not run; it needs an Ubuntu 22.04+ host (W-11)                                                                                                                                                                                                  | `docs/audit/agentverse-os-evaluation.md`                                  |
| Directory Control Systems (P2.10)  | Documented tool, licence, API control                                | Documented in CP-K2: README rewritten from the code, LICENSE added. The CLI was not run for this documentation. No tests. `controller-manager.js` cannot be loaded. `package.json` still says MIT                                                                              | `control/directory-control-systems/README.md`                             |
| OpenAPI for new endpoints (T-04)   | Machine-readable API spec                                            | Written in CP-K2 for 15 paths. The Brain-Stack and Agent OS paths are marked in-progress and come from a contract, not from read code                                                                                                                                          | `docs/api/openapi-control-surface.yaml`                                   |
| Type-check (verification)          | Workspace type-check green                                           | 43 of 43 tasks pass                                                                                                                                                                                                                                                            | `docs/audit/final-completion-report.md`                                   |
| Lint and full test run             | Green                                                                | Not run in this round. Earlier lint and core-api Jest failures (C-025, C-026, C-027) are unchanged; full suites wedged WSL earlier                                                                                                                                             | `docs/audit/final-completion-report.md`                                   |
| Gates G0 to G6                     | All closed                                                           | G0 and G1 closed. G2 to G6 are partial: OmniRoute down, bridge not running, G3 and G4 not demonstrated end to end, G5 contrast and RTL not measured, no release declared                                                                                                       | `docs/audit/final-completion-report.md`                                   |
| Docker from WSL (C-016)            | `docker` CLI in WSL                                                  | Not done. Owner must enable WSL integration in Docker Desktop (W-04). Runtime checks that need it stay partial                                                                                                                                                                 | `docs/audit/waiting-queue.md`                                             |
| Release and push                   | Release declared                                                     | Not done. Commits are local on `Release/Dev`; nothing pushed                                                                                                                                                                                                                   | `docs/audit/final-completion-report.md`                                   |

### Gaps still open

- Owner decisions: legal sign-off, Ultra-Core credentials, cloud model keys, team activation, history rewrite. See `docs/audit/waiting-queue.md`.
- The two older gaps in the 2026-12-04 section are closed: n8n workflow JSON now exists (7 files, imported), and the type-check is green.
- `waiting-queue.md` uses the IDs W-07 and W-08 twice (2026-12-06 table and 2026-12-09 table). Rename one set before citing them.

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

# Ultra-AI: phases, achievements, and development proposals

Date: 2026-12-10. Branch `Release/Dev`. Source of truth for statuses: `prompt-phase-status.md`.
Phase codes (CP-\*) are defined in `completion-phases.md`; commit hashes are in `final-completion-report.md`.

## 1. Phase register

| Code  | Name                            | Description                                                                | Status                               | What was delivered                                                                                                                                                                                                                                                                                                                     |
| ----- | ------------------------------- | -------------------------------------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CP-A0 | Attribution verification        | Re-check hooks, trailers, tests, CI                                        | Done                                 | 5/5 attribution tests, identity table, sample commit (`docs/attribution/CHECKPOINT-A.md`)                                                                                                                                                                                                                                              |
| CP-A  | Environment stabilization       | WSL memory, stack restart, port matrix                                     | Done                                 | `.wslconfig` 12 GB confirmed, `scripts/port-matrix.sh`, `scripts/dev-stack.sh`                                                                                                                                                                                                                                                         |
| CP-E  | Memory and documentation        | Missing memory artifacts, colour sweep                                     | Done                                 | 16 files in `brain-stack/memory/project/`, 21 hard-coded accents replaced by `var(--accent)`                                                                                                                                                                                                                                           |
| CP-B1 | Dashboard backend               | Engine matrix, skills API, model policy API                                | Done                                 | `GET /engines/matrix`, `/skills`, `/models/policy`, `/models/entries`, restart route                                                                                                                                                                                                                                                   |
| CP-B2 | Dashboard frontend              | Skills, models, services controls                                          | Done                                 | `/skills` page, model policy panel, Restart button, allow-listed proxy                                                                                                                                                                                                                                                                 |
| CP-C1 | Agent-team activation           | Profiles, configs, workflows                                               | Done                                 | 5 Hermes profiles, 5 OpenClaw configs, 7 n8n workflows (imported, inactive), AT-01 spike                                                                                                                                                                                                                                               |
| CP-C2 | Agent-team guardrails           | Limits, dry-run, Teams panel                                               | Done                                 | guardrails library, dry-run API, Teams panel on `/hermes`, transcripts for 5 teams                                                                                                                                                                                                                                                     |
| CP-F  | Model zoo and skills            | Tiers, router, eight skills                                                | Done                                 | 18 candidates in 8 families, `model-router` workflow, 8 skills with icon and colour                                                                                                                                                                                                                                                    |
| CP-G  | AgentVerse-OS evaluation        | Host evaluation                                                            | Done (pilot owner-gated)             | `agentverse-os-evaluation.md`, pilot runbook, decision gate                                                                                                                                                                                                                                                                            |
| CP-I  | Gates and final report          | Status refresh, report                                                     | Done                                 | 25 status rows updated, 43/43 type-check tasks pass                                                                                                                                                                                                                                                                                    |
| CP-J  | Interactive Brain-Stack visuals | Memory graph, skills map, detail panels                                    | Done (browser click-through not run) | `GET /brain-stack/graph` (155 nodes, 87 edges, 0 dangling), `memory-file` preview, `Map` tab                                                                                                                                                                                                                                           |
| CP-K1 | Agent OS                        | Unified agents, models, routing overview and page                          | Done                                 | `/agent-os/overview`, `/agent-os/agents`, `POST /agent-os/route`, `/agent-os` page, 8 tests                                                                                                                                                                                                                                            |
| CP-K2 | Docs closure                    | DCS README and LICENSE, OpenAPI for new endpoints, RESUME, plan-vs-reality | Done                                 | `docs/api/openapi-control-surface.yaml` (15 paths, 0 unresolved refs), DCS README and LICENSE, RESUME and plan-vs-reality refreshed                                                                                                                                                                                                    |
| CP-L  | Visual QA and runtime recovery  | Screenshots of every control page, Docker recovery, C-016                  | Done                                 | Headless Edge screenshots of every control page; chip and tab on/off states, dark alert and team rows, inline checkboxes, agent descriptions and Brain-Stack map spacing fixed; `dev-stack.sh` heals containers whose port does not answer; C-016 closed, `docker` works inside WSL; Prometheus, Alertmanager and Open WebUI recreated |
| CP-M1 | Ultra AI provider               | OpenAI-compatible endpoints in core-api                                    | Done                                 | `GET /v1/models`, `POST /v1/chat/completions` (stream), routed by Agent OS `selectModel` to Ollama, header `x-ultra-ai-route`, 9 tests; rate-limit hook fixed (429 with Retry-After), local callers exempt outside production, 4 tests                                                                                                 |
| CP-M2 | Open WebUI as primary shell     | Open WebUI v0.13.3 wired to Ultra AI                                       | Done (Arabic locale not configured)  | core-api `/v1` first connection, default model `ultra-ai/auto`, tool `ultra_ai_control`, action `ultra_open_dashboard`, pipe `ultra_agent_os`, workspace model Ultra Control, Ultra palette CSS, update toast off, `scripts/openwebui-setup.sh`, `docs/audit/openwebui-primary-shell.md`                                               |
| CP-N  | Brain-Stack interactive views   | Research, Agent Mirror, 3D and Live tabs                                   | Done (browser click-through not run) | `docs/audit/brain-stack-viz-projects.md`; Agent Mirror @4f28b921 on :3008 via `scripts/agent-mirror.sh` (connect-only); `GET /brain-stack/graph?format=force`; built-in 3D tab; Live tab; one palette; `/api/brain-stack/health`                                                                                                       |
| CP-O  | Control path                    | Dashboard controls work end to end                                         | Done                                 | desktop-bridge default port 9477 changed to 19477; supervisor treats healthy external containers as running and always runs `docker stop`, waits up to 15 s for health; `/api/core` proxy bugs fixed; live Restart on n8n (StartedAt 21:37:47 to 22:21:47, 7 workflows intact); supervisor tests 20/20                                 |
| CP-P  | AT-01 complete                  | Hermes and OpenClaw RPC round trips                                        | Done                                 | Hermes JSON-RPC 2.0 (`gateway.ping`, `ping`, `gateway.capabilities`, `session.list`); OpenClaw req/res (`health`, `status`); no direct WS bridge without adapter code; config-based wiring documented, not applied; manifests schema `ultra-ai/openclaw-agent@2`                                                                       |
| CP-Q  | DCS repaired                    | Directory-Control-Systems loads and has tests                              | Done (distribution domain degraded)  | controller-manager loads, repo-root resolution, package.json UNLICENSED and private, unused dependencies removed, `node --test` 7/7; `distribution/releases` and `templates` do not exist                                                                                                                                              |
| CP-R  | Engine catalogue refactor       | Single source for engines                                                  | Done                                 | one engine catalogue with a drift guard; `/engines` output byte-identical                                                                                                                                                                                                                                                              |

## 2. Achievements in numbers

- 10 commits in the first round, all with author Fadhel-SH and attribution trailers.
- 3 commits for CP-J, CP-K1 and CP-K2 (round 2) and 8 commits for CP-L to CP-R (rounds 3 and 4).
- 2,342 skills indexed (16 agents, 53 brain-stack, 2,273 devin); 8 required skills verified.
- Tests verified on 2026-12-10: core-api 65 (routes and engines suites) plus rate-limit 4 and index 8; engine-supervisor 20; agent-teams 8; DCS 7; attribution 5.
- Generator drift check: 17 files match. `tsc --noEmit` exits 0 for core-api, frontend, desktop-bridge and engine-supervisor.
- Port matrix up: 3000, 3001, 3008, 4000, 5678, 8080, 9090, 9093, 9119, 11434, 18789, 19477. Down: 4100 and 20128 (OmniRoute, C-002).
- Hermes (:9119) runs natively; desktop-bridge (:19477) is online; Open WebUI (:8080) is the primary shell; 7 n8n workflows imported.

## 3. New phase CP-J: interactive Brain-Stack visuals

Goal: turn the read-only Brain-Stack page into an explorable map (M8, U8).

| Part           | Content                                                                                                                                                      | Owner agent          |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------- |
| CP-J1 backend  | `GET /brain-stack/graph` (nodes and edges for memory, skills, agents, teams, components, engines) and `GET /brain-stack/memory-file` (safe markdown preview) | Agent A              |
| CP-J2 frontend | `BrainMap` tab: force layout, pan and zoom, drag, hover highlight, type filters, search, detail panel with memory preview and skill metadata                 | Agent B              |
| Acceptance     | graph returns at least 100 nodes; clicking a memory node shows its text; clicking a skill links to `/skills`; keyboard focus and a text fallback list exist  | verified by the lead |

## 4. Remaining tasks (not owner-blocked)

| ID           | Task                                                                                                     | Source item       |
| ------------ | -------------------------------------------------------------------------------------------------------- | ----------------- |
| CP-J1, CP-J2 | Interactive graph (above)                                                                                | M8, U8            |
| CP-K1        | `/agent-os` APIs and page: one view of agents, teams, models, routing decision                           | P3.1, P3.4, P-C   |
| CP-K2        | DCS README and LICENSE; OpenAPI file for the new endpoints; refresh `plan-vs-reality.md` and `RESUME.md` | P2.10, T-04, P6.2 |

Everything else open is in `waiting-queue.md` and needs the owner (keys, legal, hosts, activation).

## 5. Proposals for development and build

Ordered by value for effort. Status as of 2026-12-10. Open items need your approval where they change behaviour.
| # | Proposal | Why | Cost | Status |
|---|---|---|---|---|
| 1 | Run heavy builds (OmniRoute) on a separate host or the AgentVerse-OS pilot | Two attempts wedged WSL | Host provisioning | Open |
| 2 | Add a `/health/stack` aggregate endpoint and a Prometheus scrape for core-api routes | One call replaces the port matrix; alerts on engine loss | Small | Open |
| 3 | Browser end-to-end tests (Playwright) for `/skills`, `/models`, `/hermes`, and the new map | Current checks are HTTP, type-check and screenshots only | Medium | Open |
| 4 | Fix the core-api Jest parse error (`import.meta.url` in `brain-stack.routes.ts`) | Lets the full API suite run in CI | Small | Done (index suite passes 8/8) |
| 5 | Run lint auto-fix on `voice-recognition` and `memory-optimizer` (CRLF and prettier, C-026) | `turbo run lint` currently fails | Small | Open |
| 6 | Move overrides (`skills-overrides.json`, `model-policy.json`) to the database | Multi-user safe, auditable | Medium | Open |
| 7 | Audit log for every control-surface write (who changed which skill or policy) | Governance and rollback | Small | Open |
| 8 | Real memory graph from vault notes (Obsidian) with link edges | Richer map than file-level nodes | Medium | Open |
| 9 | Validate OpenClaw agent configs against a live gateway, then finish AT-01 | Closes the last agent-team gap | Needs protocol docs | AT-01 round trips done (CP-P); config-based wiring documented, not applied |
| 10 | Replace the in-house force layout with a worker-based layout if the graph passes about 2,000 nodes | Keeps the map smooth | Medium | Open |
| 11 | Arabic locale and RTL pass across all pages (G5) | Acceptance gate G5 | Medium | Open |
| 12 | Single `npm run stack:up` that wraps `dev-stack.sh` and the Docker containers | Fewer manual steps after restarts | Small | Open (`dev-stack.sh up` now starts the bridge and Agent Mirror and heals containers) |

## 6. Working method for this round

Three implementation agents run in parallel on disjoint files; the lead owns shared files
(`index.ts`, the proxy allow-list, the sidebar), verifies, and makes the commits. Agents do not
commit and do not run builds that can exhaust WSL memory.

## 7. Round 2 results (2026-12-09)

| Agent | Type of work     | Result                                                                                                                     |
| ----- | ---------------- | -------------------------------------------------------------------------------------------------------------------------- |
| A     | backend, data    | graph builder and memory-file route, 9 tests                                                                               |
| B     | frontend, visual | `BrainMap` tab (force layout, pan, zoom, drag, filters, search, detail panel, list fallback); 1,500 nodes settle in 231 ms |
| C     | backend and page | Agent OS APIs and page, 8 tests                                                                                            |
| D     | documentation    | DCS README and LICENSE, OpenAPI, RESUME, plan-vs-reality                                                                   |

Lead verification: 24 jest tests pass across the three suites; `tsc --noEmit` exits 0 for core-api and the frontend;
the live API and the frontend proxy return the graph, a memory file, and the Agent OS overview; path traversal
returns 400; `/brain-stack` and `/agent-os` return 200.

## 8. Tasks left after round 2

Section 9 supersedes this table where they differ (the DCS defects are fixed in CP-Q).

| Task                                                                                     | Why it is left                                                                                 | Next step                                                                    |
| ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| DCS defects found by Agent D                                                             | `controller-manager.js` requires missing modules; `package.json` says MIT; unused dependencies | Fix in a follow-up (listed in `control/directory-control-systems/README.md`) |
| Browser click-through of the Map and Agent OS pages                                      | No Playwright run yet                                                                          | Proposal 3                                                                   |
| `ENGINE_PORTS` copy in the Agent OS service can drift from `KNOWN_ENGINES` in `index.ts` | Local constant in `index.ts`                                                                   | Extract a shared module                                                      |
| Owner items                                                                              | keys, legal, hosts, activation                                                                 | `waiting-queue.md` W-01..W-18                                                |

## 9. Round 3-4 results (2026-12-10)

| Agent        | Type of work   | Result                                                                                                                                                                            |
| ------------ | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Gateway      | backend        | OpenAI-compatible `/v1/models` and `/v1/chat/completions` in core-api, routed to Ollama; rate-limit hook fixed; 13 tests (9 provider, 4 rate-limit)                               |
| Open WebUI   | integration    | primary shell on :8080 with tool, action, pipe, workspace model and Ultra palette; idempotent `scripts/openwebui-setup.sh`                                                        |
| Research     | documentation  | `docs/audit/brain-stack-viz-projects.md`: Agent Mirror ADOPT (connect-only), Cortex viz, Agent Memory and Knowledge Compiler DEFER, Synaptic REJECT (licence), Amnis UNIDENTIFIED |
| Agent Mirror | integration    | clone @4f28b921 on :3008 via `scripts/agent-mirror.sh`; no LICENSE upstream, so connect-only, gitignored clone, local three.js and 3d-force-graph                                 |
| 3D view      | frontend       | `GET /brain-stack/graph?format=force`, built-in 3D tab, Live tab, one palette, `/api/brain-stack/health`                                                                          |
| AT-01        | backend, spike | Hermes JSON-RPC 2.0 and OpenClaw req/res round trips verified                                                                                                                     |
| DCS          | repair         | loads, resolves the repo root, UNLICENSED and private, 7/7 tests                                                                                                                  |
| Refactor     | backend        | one engine catalogue with a drift guard; `/engines` byte-identical                                                                                                                |
| Docs         | documentation  | this set of status documents                                                                                                                                                      |

Lead checks: supervisor 20/20, core-api 65 plus 4 plus 8, agent-teams 8, DCS 7, attribution 5, drift check 17 files, `tsc` 0 for four packages.
A live Restart from the dashboard on n8n restarted the container and left the 7 workflows intact.

## 10. Tasks left after round 4

| Task                               | Why it is left                                                                        | Next step                                       |
| ---------------------------------- | ------------------------------------------------------------------------------------- | ----------------------------------------------- |
| OmniRoute :20128 (C-002, W-03)     | Build and install wedged WSL at 12 GB                                                 | Larger or isolated host                         |
| Amnis                              | Project could not be identified                                                       | Owner names the source                          |
| Teams inactive (W-13)              | Teams are `declared`; workflows imported inactive                                     | Owner activates                                 |
| Arabic locale (B1.3, G5)           | Not configured in Open WebUI or the dashboard                                         | Proposal 11                                     |
| Browser click-through              | Only headless screenshots were taken                                                  | Proposal 3                                      |
| Agent Mirror licence (C-031)       | No LICENSE file upstream                                                              | Owner asks upstream                             |
| OpenClaw to Hermes wiring          | Config-based wiring documented, not applied; no direct WS bridge without adapter code | Write adapter or apply config on owner approval |
| OpenClaw as Open WebUI tool (B3.4) | Not built                                                                             | After wiring decision                           |
| DCS distribution domain            | `distribution/releases` and `templates` do not exist                                  | Create the directories or drop the domain       |
| Hermes dashboard :9120 (W-05)      | Not started                                                                           | Start when needed                               |
| Gateway :4100                      | Down                                                                                  | Owner decision                                  |
| Owner items                        | keys, legal, hosts, activation                                                        | `waiting-queue.md`                              |

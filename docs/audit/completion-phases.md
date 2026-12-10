# Ultra-AI Completion Phases — registry (CP-*)

Each phase has a code, name, description, and a commit that ends with
command-output evidence. Branch: `Release/Dev`. Source plan: `PROMPT.md`
(Workstreams A–I) and `docs/audit/prompt-phase-status.md`.

| Code | Name | Description | Workstream | Evidence doc |
|---|---|---|---|---|
| CP-A0 | Attribution verification | Re-verify commit-attribution layers (hooks, tests, CI, sample commit) | Part A | `docs/attribution/CHECKPOINT-A.md` |
| CP-A | Environment stabilization | WSL memory limit, port matrix script, stack restart | A | `docs/audit/env-stabilization.md` |
| CP-E | Memory + documentation | Missing project-memory artifacts, design-token sweep | E | `brain-stack/memory/project/` |
| CP-B1 | Dashboard backend | `/engines/matrix`, `/skills` API, model policy API | B1–B3 | `docs/audit/dashboard-backend-evidence.md` |
| CP-B2 | Dashboard frontend | Skills panel, model policy panel, restart control | B4–B7 | `docs/audit/dashboard-frontend-evidence.md` |
| CP-C1 | Agent-team activation | Hermes profiles, OpenClaw configs, six n8n workflows | C3–C4 | `docs/audit/agent-teams-evidence.md` |
| CP-C2 | Agent-team guardrails | Per-team rate limits, allow-lists, dry-run runner | C5–C6 | `docs/audit/agent-teams-evidence.md` |
| CP-F | Model zoo + skills registry | Eight model-family entries, eight-skill verification | F | `docs/audit/model-zoo-evidence.md` |
| CP-G | AgentVerse-OS evaluation | License, architecture, fit analysis, pilot runbook | G | `docs/audit/agentverse-os-evaluation.md` |
| CP-I | Gates + final report | Re-verify G0–G6, update status, final report | I | `docs/audit/final-completion-report.md` |
| CP-J | Interactive Brain-Stack map | Graph API, memory file preview, `Map` tab | E, M8, U8 | `docs/audit/phases-and-achievements.md` (section 3) |
| CP-K1 | Agent OS | Overview, agents list, model routing API and `/agent-os` page | P3, P-C | `docs/audit/phases-and-achievements.md` (section 7) |
| CP-K2 | Docs closure | DCS README and LICENSE, OpenAPI for new endpoints, RESUME, plan-vs-reality | P2.10, T-04, P6.2 | `docs/api/openapi-control-surface.yaml` |
| CP-L | Visual QA and runtime recovery | Headless Edge screenshots of every control page; on/off states, dark rows, checkboxes, agent descriptions, map spacing fixed; `dev-stack.sh` heals containers whose port does not answer; C-016 closed (Docker works inside WSL) | A, N1, P2.8 | `docs/audit/conflict-register.md` (C-016) |
| CP-M1 | Ultra AI provider | core-api `GET /v1/models` and `POST /v1/chat/completions` (stream), routed by Agent OS `selectModel` to Ollama; rate-limit hook fixed (429 with Retry-After) | B1.2, P3 | `docs/audit/conflict-register.md` (C-028) |
| CP-M2 | Open WebUI as primary shell | Open WebUI v0.13.3 with core-api as first connection, tool, action, pipe, workspace model, Ultra palette; idempotent setup script | B1.2, B1.3, B1.4, P2.1, P2.2, T-08 | `docs/audit/openwebui-primary-shell.md` |
| CP-N | Brain-Stack interactive views | Research on visualisation projects, Agent Mirror on :3008 (connect-only), `GET /brain-stack/graph?format=force`, built-in 3D tab, Live tab, server-side section health | M8, U8, P5 | `docs/audit/brain-stack-viz-projects.md`, `docs/audit/agent-mirror-integration.md` |
| CP-O | Control path | desktop-bridge port 19477 matches the client; supervisor handles external containers; `/api/core` proxy bugs fixed; dashboard Restart proven on n8n | N4, P2.11, T-07 | `docs/audit/conflict-register.md` (C-029, C-030) |
| CP-P | AT-01 complete | Hermes JSON-RPC 2.0 round trip and OpenClaw req/res round trip; manifests schema `ultra-ai/openclaw-agent@2` | P6, AT-01, B3.3 | `docs/spikes/at-01-hermes-openclaw-interop.md` |
| CP-Q | DCS repaired | controller-manager loads, repo-root resolution, package.json UNLICENSED and private, unused dependencies removed, `node --test` 7/7 | P2.10, U11 | `control/directory-control-systems/README.md` |
| CP-R | Engine catalogue refactor | One engine catalogue in core-api with a drift guard; `/engines` output byte-identical | P7 | commit `161108e1` |

Items that cannot be completed without the owner (Workstream H) stay in
`docs/audit/waiting-queue.md`; they are not marked done in any CP phase.

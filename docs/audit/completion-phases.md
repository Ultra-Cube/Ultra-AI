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

Items that cannot be completed without the owner (Workstream H) stay in
`docs/audit/waiting-queue.md`; they are not marked done in any CP phase.

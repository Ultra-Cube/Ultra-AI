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

# Agent teams activation evidence (AT-01…AT-09)

Run 2026-12-18 in WSL Ubuntu against core-api `:4000` and `ultra-ai-n8n` (n8n 2.49.7).
No prompt was sent to Hermes, OmniRoute or any model. Every step below is deterministic configuration, n8n publishing, or the guardrails dry-run.

## Definition of the new state

`AgentTeam.status` gains a value `activated` (`platform/services/agent-teams/src/index.ts`).

| Status      | Meaning                                                                                                                  | `dryRunDefault` |
| ----------- | ------------------------------------------------------------------------------------------------------------------------ | --------------- |
| `declared`  | YAML only                                                                                                                | true            |
| `activated` | Hermes profile + OpenClaw manifest generated, n8n workflow imported and published, guardrails verified, dry-run enforced | true            |
| `active`    | Live dispatch allowed (calls the paid Hermes path)                                                                       | false           |

`activated` stays in dry-run, so workflows take the `/hermes/teams/:id/dry-run` branch and never reach `/work/dispatch`. Promotion to `active` is the owner's decision and is not done here.

## Commands and results

1. `node scripts/gen-team-artifacts.mjs` then `--check`:
   `generated 17 files: 5 hermes profiles, 5 openclaw configs, 7 n8n workflows` / `ok: 17 generated files match`.
2. Defect found and fixed in the generator: workflows called `http://localhost:4000`, which inside the n8n container is the container itself. The first webhook run failed with `connect ECONNREFUSED ::1:4000` (HTTP 500 `Error in workflow`). Workflows now use `host.docker.internal:4000` (override with `TEAM_N8N_API_BASE`). Verified from the container: `wget http://host.docker.internal:4000/hermes/teams/dot/guardrails` returns the guardrails JSON; `172.17.0.1` is refused.
3. `bash scripts/n8n-import-workflows.sh` (now imports, publishes, restarts n8n so triggers register, lists active):
   `Successfully imported 7 workflows.` and `n8n list:workflow --active=true` returns all seven:
   `anymodelbot-code-review`, `dot-daily-review`, `grok-bot-team-coord`, `muse-personal-tasks`, `skilltree-dept-teams`, `team-escalation`, `model-router`.
4. `GET /hermes/teams` reports `activated` for `anymodelbot`, `dot`, `grok-bot`, `muse`, `skilltree`. No core-api code change was needed: the route reads the YAML on each request and passes `status` through.
5. `GET /hermes/teams/:id/guardrails` for all five: `dryRunDefault=True`; runs/hour 60, 24, 120, 30, 24 (anymodelbot, dot, grok-bot, muse, skilltree).
6. `POST /hermes/teams/:id/dry-run` (policy guard, no model calls), allowed/blocked steps:
   anymodelbot 4/4, dot 5/3, grok-bot 5/3, muse 5/3, skilltree 5/3. Blocked steps are the exfiltration host, the `shell` tool and the out-of-scope write probes (full transcripts: `agent-teams-evidence.md`).
7. End-to-end through n8n, production webhook:
   - `POST :5678/webhook/muse-personal-tasks` returns 200 with body `{"team":"muse","allowed":5,"blocked":3,"escalate":false}` forwarded to `team-escalation`. Chain: webhook, guardrails fetch, dry-run branch, report, escalation webhook.
   - `POST :5678/webhook/anymodelbot-code-review` ran the same chain. It has 4 blocked steps, which exceeds the escalate threshold (`blocked > 3`), so `team-escalation` published to the agent bus: `{"connected":true,"envelope":{"busId":"bus-1","dispatch":{},"enqueuedAt":"2026-12-18T07:48:11Z"}}`. This enqueued one empty-dispatch envelope on the local work bus (no model call). The threshold fires on every AnyModelBot run because its normal probe count is 4; see "Follow-ups".
8. Tests: `platform/services/agent-teams` `npx jest` (timeout 300): 2 suites, 10 tests pass. `npx tsc --noEmit` clean for `agent-teams` and for `platform/backend/core-api`.

## Teams

| Team        | Workflow active in n8n | Webhook/trigger                 | API state | Result    |
| ----------- | ---------------------- | ------------------------------- | --------- | --------- |
| Dot         | yes (schedule, hourly) | scheduled                       | activated | activated |
| Muse        | yes                    | webhook run verified            | activated | activated |
| Grok Bot    | yes                    | webhook (not fired)             | activated | activated |
| SkillTree   | yes (schedule, daily)  | scheduled                       | activated | activated |
| AnyModelBot | yes                    | webhook run verified, escalated | activated | activated |

Because the schedule workflows are published, Dot (hourly) and SkillTree (daily) now run the dry-run branch on their own. They do not call a model.

## Not activated to `active` (blocked)

- Live dispatch (`status: active`, `dryRunDefault=false`): the live branch posts to `/work/dispatch` and ends at the paid Hermes model. Blocked by the no-paid-inference constraint and by the owner decision recorded in `prompt-phase-status.md`.
- AT-01 direct OpenClaw to Hermes message exchange: manifests are generated (`dryRun: true`), wiring is documented, not applied. Each gateway round trip was verified earlier (`docs/spikes/at-01-hermes-openclaw-interop.md`).
- Hermes API-server OpenAI endpoint (`:8642`) is not started, so a live team run could not complete even if promoted.

## Follow-ups (outside the touch list)

- `platform/frontend/app/agent-os/page.tsx:46` colours only `declared`/`paused` as `warn`; `activated` falls through to the default tone. Add `activated` there if a distinct badge is wanted.
- The AnyModelBot escalation fires every run (4 blocked probes vs threshold `> 3`) and publishes an empty dispatch. Either raise the threshold for read-only teams or make `team-escalation` ignore an empty dispatch.

## Reproduce

```
node scripts/gen-team-artifacts.mjs --check
bash scripts/n8n-import-workflows.sh            # N8N_ACTIVATE=0 to import only
curl -s localhost:4000/hermes/teams
curl -s -X POST localhost:4000/hermes/teams/dot/dry-run -H 'content-type: application/json' -d '{}'
```

## CP-Z9 — teams `active` (live dispatch), 2026-12-18

Owner approved live dispatch. All five teams are now `status: active`, so `dryRunDefault=false`
and n8n takes the **Dispatch (live)** branch.

**Path:** n8n team workflow → core-api `POST /work/dispatch` (bridge call timeout 180 s,
`WORK_DISPATCH_TIMEOUT_MS`) → desktop-bridge `dispatch.run` → new `hermes` executor
(`platform/devtools/desktop-bridge/src/hermes-executor.ts`) → Hermes api_server
`:8642/v1/chat/completions` (`hermes-agent`) → Hermes provider `omniroute`
(`http://127.0.0.1:20128/v1`) → `ollama-local/llama3.2:1b`.

**Provider finding:** Hermes was configured for `anthropic/claude-opus-4.6` via OpenRouter but had
**no OpenRouter key** (`RuntimeError: Hermes is not connected to any AI provider yet`). The first
"completed" dispatch therefore returned an error turn. Fix: `~/.hermes/config.yaml` now uses
`provider: omniroute`, `default: ollama-local/llama3.2:1b` and a `providers.omniroute` block with
`key_env: OMNIROUTE_API_KEY` (key in `~/.hermes/.env`; backups `*.bak-provider-*`). Calls are
therefore local and free. To use a paid cloud model later, add its key to OmniRoute (or Hermes)
and change `model.default`.

**Bounds:** `HERMES_DISPATCH_MAX_PER_DAY` (default 40 calls per UTC day, all teams),
`HERMES_DISPATCH_MAX_TOKENS` (600), `HERMES_DISPATCH_TIMEOUT_MS` (120 s). The n8n live node
waits up to 200 s.

**Evidence**

- `GET /hermes/teams` → `anymodelbot, dot, grok-bot, muse, skilltree` all `active`.
- Direct api_server turn: `"content": "team Muse online."` (2055 tokens, local model).
- `POST /work/dispatch` (target hermes, agent muse) → `status: completed`,
  `trailRef: hermes://chatcmpl-0249d672…`; trail `received → dispatched → completed`.
- n8n webhook `muse-personal-tasks` → `{"team":"muse","dispatched":true,"status":"completed","escalate":false}` (9.9 s).
- n8n webhook `anymodelbot-code-review` → `status: completed`, `escalate:false` (24.8 s).

**Side-effect decisions**

- Stray envelope `bus-1` (empty dispatch from the earlier test): gone after the bridge restart
  (the bus is in-memory); `POST /work/bus/ack` was added to core-api for future clean-ups.
- Escalation threshold: per team `policies.escalate_blocked_over` (default 3).
  AnyModelBot = 4 because it is read-only and its 4 write probes are blocked by design.
  Live runs escalate only when the dispatch is not `completed`.
- Dot (hourly) and SkillTree (daily) now run live on schedule: about 25 local calls per day,
  inside the 40-call cap.

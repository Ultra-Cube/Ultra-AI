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

# Core-API Catalogue — every endpoint (audit v3.1, Workstream E)

**Source of truth:** `platform/backend/core-api/src/index.ts` (inline routes) +
`src/routes/{workflow,brain-stack,hermes,apps,dcs,omniroute,route,agent-os,customers,control-surface}.routes.ts` (registered plugins).
Generated 2026-11 by static enumeration of `app.METHOD(...)` registrations.

Base URL: `http://localhost:4000` (dev). Frontend proxies via `platform/frontend/app/api/**`.

## Health & system

| Method | Path      | Purpose                                        |
| ------ | --------- | ---------------------------------------------- |
| GET    | `/health` | liveness (Express router `health.ts`, mounted) |

## Engines (desktop-bridge → engine-supervisor → docker/CLI)

| Method | Path                  | Purpose                                                         |
| ------ | --------------------- | --------------------------------------------------------------- |
| GET    | `/engines`            | list all engine manifests + live status via `engines.list` RPC  |
| GET    | `/engines/probe-all`  | probe every engine, return statuses                             |
| GET    | `/engines/:id/status` | single engine status (`engines.status`)                         |
| POST   | `/engines/:id/probe`  | force re-probe (`engines.probe`)                                |
| POST   | `/engines/:id/start`  | start engine (`engines.start`) — dockerContainer/compose/native |
| POST   | `/engines/:id/stop`   | stop engine (`engines.stop`)                                    |

Offline fallback: when bridge is down, `/engines` returns `{connected:false, engines:[…static manifests…]}`.

## Models (model-gateway via edgeBridge)

| Method | Path                      | Purpose                                                 |
| ------ | ------------------------- | ------------------------------------------------------- |
| GET    | `/models`                 | list catalog models (`?dataClass=`, `?family=` filters) |
| GET    | `/models/families`        | family registry + catalog counts                        |
| POST   | `/models/chat`            | chat completion via `gateway.chat`                      |
| GET    | `/models/breakers`        | circuit-breaker states per provider                     |
| GET    | `/models/usage`           | meter summary                                           |
| GET    | `/ai/models`              | AI-core model list (separate from gateway)              |
| POST   | `/ai/process`             | AI-core process                                         |
| POST   | `/ai/advanced-process`    | AI-core advanced process                                |
| POST   | `/ai/workspace/recommend` | workspace recommender                                   |
| GET    | `/ai/gateway/health`      | gateway health                                          |

**Gap:** no model-catalog mutation endpoints — `MODEL_CATALOG` is a static TS
module (`platform/services/model-gateway/src/catalog.ts`); runtime edit needs an
overlay + `models.reload` RPC (tracked under Workstream F / T-16…T-19).

## Brain-stack (filesystem-backed CRUD on `brain-stack/`)

| Method | Path                          | Purpose                                                                  |
| ------ | ----------------------------- | ------------------------------------------------------------------------ |
| GET    | `/brain-stack/components`     | list registry components (`registry/components.json`)                    |
| POST   | `/brain-stack/components`     | create component                                                         |
| PUT    | `/brain-stack/components/:id` | update component                                                         |
| DELETE | `/brain-stack/components/:id` | delete component                                                         |
| GET    | `/brain-stack/skills`         | list skills (scans `brain-stack/skills/**/SKILL.md`, parses frontmatter) |
| POST   | `/brain-stack/skills`         | create skill (writes `SKILL.md` with `x-ultra-managed: true`)            |
| PUT    | `/brain-stack/skills/*`       | update skill name/description/content                                    |
| DELETE | `/brain-stack/skills/*`       | delete; non-managed requires `?force=1`                                  |
| GET    | `/brain-stack/prompts`        | list prompts                                                             |
| POST   | `/brain-stack/prompts`        | create prompt                                                            |
| PUT    | `/brain-stack/prompts/:id`    | update prompt                                                            |
| DELETE | `/brain-stack/prompts/:id`    | delete prompt                                                            |

Verified live 2026-11: POST→PUT→DELETE round-trip on `tmp-audit-test` skill ✅.

## Hermes

| Method | Path                           | Purpose                                                                                                                      |
| ------ | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/hermes/teams`                | agent teams merged from `platform/services/agent-teams/teams/*.yaml` + runtime profiles (5, all active, verified 2026-12-18) |
| GET    | `/hermes/teams/:id/guardrails` | derived team guardrails                                                                                                      |
| POST   | `/hermes/teams/:id/dry-run`    | evaluate planned actions against guardrails (not enforced at dispatch)                                                       |

## OmniRoute bridge, routing, policy, Agent OS, customers (verified live 2026-12-18)

| Method  | Path                                     | Purpose                                                                                 |
| ------- | ---------------------------------------- | --------------------------------------------------------------------------------------- |
| GET     | `/omniroute/health`                      | read-only probe of OmniRoute :20128 → `{up,status,url}`                                 |
| GET     | `/omniroute/models`                      | read-only OmniRoute model list (273 at probe time)                                      |
| POST    | `/route`                                 | Task Router decision (classification, complexity); `@ultra-ai/core`                     |
| GET/PUT | `/models/policy`                         | model-routing policy only (`defaultFamily`, `localFirst`, `blockResearchOnly`, `rules`) |
| GET     | `/agent-os/overview`, `/agent-os/agents` | Agent OS state                                                                          |
| POST    | `/agent-os/route`                        | Agent OS model selection                                                                |
| GET/PUT | `/customers`                             | file-backed clients/teams store                                                         |

## Work bus / dispatch

| Method | Path                             | Purpose              |
| ------ | -------------------------------- | -------------------- |
| GET    | `/work/agents`                   | agent roster         |
| POST   | `/work/agents`                   | register agent       |
| GET    | `/work/agents/:id/status`        | agent status         |
| GET    | `/work/pending`                  | pending work items   |
| GET    | `/work/bus/pending`              | bus pending          |
| POST   | `/work/bus/publish`              | publish to bus       |
| POST   | `/work/dispatch`                 | dispatch task        |
| POST   | `/work/confirm`                  | confirm gated action |
| GET    | `/work/trails`                   | audit trails         |
| GET    | `/work/trails/:id`               | single trail         |
| PATCH  | `/work/agents/:id/status`\*      | status update        |
| PATCH  | `/agents/tasks/:taskId`          | task update          |
| POST   | `/agents/tasks/:taskId/reassign` | reassign task        |

## Agent staff console

| Method | Path                   | Purpose           |
| ------ | ---------------------- | ----------------- |
| GET    | `/agents`              | list staff agents |
| POST   | `/agents`              | create agent      |
| PATCH  | `/agents/:id`          | update agent      |
| DELETE | `/agents/:id`          | delete agent      |
| POST   | `/agents/:id/position` | assign position   |
| POST   | `/agents/:id/tasks`    | assign task       |
| GET    | `/agents/roster`       | roster view       |
| GET    | `/agents/tasks`        | task list         |

## Workspace sessions

| Method       | Path                      | Purpose               |
| ------------ | ------------------------- | --------------------- |
| GET          | `/workspace/health`       | workspace port health |
| GET          | `/workspace/sessions`     | list sessions         |
| POST         | `/workspace/sessions`     | open session          |
| GET          | `/workspace/sessions/:id` | get session           |
| PATCH/DELETE | `/workspace/sessions/:id` | update/close          |
| GET          | `/user/workspace-profile` | user profile          |

## Apps registry

| Method | Path              | Purpose              |
| ------ | ----------------- | -------------------- |
| GET    | `/apps`           | list registered apps |
| GET    | `/apps/:id`       | app detail           |
| GET    | `/apps/:id/proxy` | proxied app access   |

## n8n workflows

| Method | Path                            | Purpose                     |
| ------ | ------------------------------- | --------------------------- |
| GET    | `/n8n/workflows`                | list workflows (`?status=`) |
| POST   | `/n8n/workflows`                | create workflow             |
| GET    | `/n8n/workflows/:id`            | get workflow                |
| PUT    | `/n8n/workflows/:id`            | update workflow             |
| DELETE | `/n8n/workflows/:id`            | delete workflow             |
| POST   | `/n8n/workflows/:id/execute`    | execute workflow            |
| GET    | `/n8n/workflows/:id/executions` | execution history           |

## DCS (domain control)

| Method | Path                    | Purpose                        |
| ------ | ----------------------- | ------------------------------ |
| GET    | `/dcs`                  | domain list/status             |
| GET    | `/dcs/check`            | health check                   |
| GET    | `/dcs/:domain/status`   | domain status                  |
| POST   | `/dcs/:domain/:command` | domain command (confirm-gated) |

## ZeroAI surface

| Method   | Path                        | Purpose            |
| -------- | --------------------------- | ------------------ |
| GET/POST | `/zeroai/control`           | control state      |
| GET/POST | `/zeroai/message`           | chat message       |
| GET      | `/zeroai/state`             | runtime state      |
| GET      | `/zeroai/memory`            | memory view        |
| GET      | `/zeroai/workflows`         | workflow list      |
| POST     | `/zeroai/workflows/:id/run` | run workflow       |
| GET      | `/zeroai/edge/status`       | edge bridge status |
| GET      | `/zeroai/edge/routes`       | edge routes        |
| GET      | `/zeroai/edge/trails`       | edge trails        |
| GET      | `/zeroai/edge/ui-schema`    | UI schema          |
| POST     | `/zeroai/edge/run`          | run edge route     |
| GET      | `/zeroai/ui/catalog`        | UI catalog         |
| GET/POST | `/zeroai/ui/schema`         | UI schema get/set  |

## Compliance

| Method | Path                      | Purpose               |
| ------ | ------------------------- | --------------------- |
| GET    | `/compliance/status`      | compliance posture    |
| GET    | `/compliance/access-log`  | access log            |
| POST   | `/compliance/data-delete` | data deletion request |

## Auth

| Method | Path             | Purpose  |
| ------ | ---------------- | -------- |
| POST   | `/auth/login`    | login    |
| POST   | `/auth/register` | register |

---

## Dead code notice (audit finding)

`src/routes/control-center.routes.ts`, `gateway.routes.ts`, `admin.routes.ts`
export Express `Router` factories (`createControlCenterRoutes`, etc.) that are
**not imported anywhere** (`gateway.routes.ts` also defines a `/route`; the live one is `route.routes.ts`) — verified by repo-wide grep 2026-11. They are not
mounted on the Fastify app; the live `/api/control-center/*` surface is served
by Next.js route handlers proxying to the endpoints above. Either mount them,
wire them into a separate Express service, or delete — decision pending (P10).

Frontend proxy map: `platform/frontend/app/api/**/route.ts` → `${API_URL}/<path>`.

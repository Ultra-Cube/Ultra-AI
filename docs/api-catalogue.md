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

# Ultra AI API Catalogue

Derived from the route registrations in the code on 2026-12-18 (static scan of
`app.<method>('<path>'` / `router.<method>(` in `platform/backend/core-api/src` and
`platform/api/gateway/src`). It lists what the code registers, not what is running.
`docs/audit/api-catalogue.md` is the older Nov 2026 listing; this file replaces it as the reference.
The hand-written OpenAPI subset is `docs/api/openapi-control-surface.yaml`; the Gate-OS and work-dispatch
contracts are in `platform/api/contracts/`.

Base URL (dev): core-api `http://localhost:4000` (default `port = 4000` in `index.ts`).
The dashboard reaches it through the `platform/frontend/app/api/core/[...path]` proxy.

## How routes are registered

`platform/backend/core-api/src/index.ts` declares the inline routes below and registers these plugins:
`workflowRoutes`, `brainStackRoutes`, `hermesRoutes`, `appsRoutes`, `dcsRoutes`, `brainGraphRoutes`,
`openAiCompatRoutes`, `agentOsRoutes`, `controlSurfaceRoutes`, `routeRoutes`. The monitoring middleware adds
`/metrics` and `/health/detailed`.

**Not mounted** (files exist, nothing registers them): `routes/admin.routes.ts`, `routes/gateway.routes.ts`,
`routes/control-center.routes.ts` (Express-style routers). They are not part of the live API.

## Core-API: inline routes (`src/index.ts`)

| Area             | Method and path                                                                                                                                                                                                                                                                                                                                              |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Health           | `GET /health` (also `routes/health.ts`), `GET /health/detailed`, `GET /metrics`                                                                                                                                                                                                                                                                              |
| Auth             | `POST /auth/register`, `POST /auth/login`                                                                                                                                                                                                                                                                                                                    |
| Compliance       | `POST /compliance/consent`, `GET /compliance/consent/:userId`, `POST /compliance/data-export`, `POST /compliance/data-delete`, `GET /compliance/access-log`, `GET /compliance/status`                                                                                                                                                                        |
| AI               | `POST /ai/process`, `POST /ai/advanced-process`, `POST /ai/workspace/recommend`, `GET /ai/models`, `GET /ai/gateway/health`                                                                                                                                                                                                                                  |
| ZeroAI           | `GET /zeroai/state`, `GET /zeroai/memory`, `GET`/`POST /zeroai/control`, `GET`/`POST /zeroai/workflows`, `POST /zeroai/workflows/:id/run`, `POST /zeroai/message`, `GET /zeroai/edge/status`, `GET /zeroai/edge/routes`, `GET /zeroai/edge/ui-schema`, `POST /zeroai/edge/run`, `GET /zeroai/edge/trails`, `GET /zeroai/ui/catalog`, `GET /zeroai/ui/schema` |
| Engines          | `GET /engines`, `GET /engines/probe-all`, `GET /engines/:id/status`, `POST /engines/:id/probe`, `POST /engines/:id/start`, `POST /engines/:id/stop`                                                                                                                                                                                                          |
| Workspace        | `GET /workspace/health`, `GET`/`POST /workspace/sessions`, `GET`/`DELETE /workspace/sessions/:id`, `GET`/`PUT /user/workspace-profile`                                                                                                                                                                                                                       |
| Work dispatch    | `POST /work/dispatch`, `GET /work/pending`, `POST /work/confirm`, `GET /work/trails`, `GET /work/trails/:id`, `GET`/`POST /work/agents`, `POST /work/agents/:id/status`, `GET /work/bus/pending`, `POST /work/bus/publish`                                                                                                                                   |
| Models (gateway) | `GET /models`, `GET /models/families`, `POST /models/chat`, `GET /models/breakers`, `GET /models/usage`                                                                                                                                                                                                                                                      |
| Agents           | `GET /agents`, `GET /agents/roster`, `GET /agents/tasks`, `POST /agents`, `PATCH`/`DELETE /agents/:id`, `POST /agents/:id/position`, `POST /agents/:id/tasks`, `POST /agents/tasks/:taskId/reassign`, `PATCH /agents/tasks/:taskId`                                                                                                                          |
| Admin            | `GET /admin/dashboard`, `GET /admin/users`, `GET /admin/stats`                                                                                                                                                                                                                                                                                               |
| Tenants          | `POST`/`GET /tenants`, `GET`/`PATCH /tenants/:tenantId`, `POST /tenants/:tenantId/suspend`, `POST /tenants/:tenantId/activate`                                                                                                                                                                                                                               |
| Analytics        | `POST`/`GET /analytics/events`, `GET /analytics/dashboard`, `GET /analytics/activities`, `GET /analytics/report`, `GET /analytics/events/count-by-type`, `DELETE /analytics/cleanup`                                                                                                                                                                         |
| Notifications    | `GET /notifications`, `GET /notifications/unread-count`, `GET /notifications/stats`, `PATCH /notifications/:id/read`, `PATCH /notifications/mark-all-read`, `PATCH /notifications/:id/archive`, `DELETE /notifications/:id`, `GET`/`PATCH /notifications/preferences`, `POST /notifications/broadcast`                                                       |
| Files            | `POST`/`GET /files`, `GET`/`PATCH`/`DELETE /files/:id`, `GET /files/quota`, `POST /files/cleanup`                                                                                                                                                                                                                                                            |
| Audit            | `GET /audit-logs`, `GET /audit-summary`, `POST /audit-export`, `DELETE /audit-cleanup`                                                                                                                                                                                                                                                                       |
| Search           | `GET /search`, `GET /search/suggest`                                                                                                                                                                                                                                                                                                                         |
| Webhooks         | `POST`/`GET /webhooks`, `DELETE /webhooks/:id`                                                                                                                                                                                                                                                                                                               |

## Core-API: registered plugins

| Source                      | Method and path                                                                                                                                                                           | Purpose                                                                                                                                                                                                                                                             |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `agent-os.routes.ts`        | `GET /agent-os/overview`, `GET /agent-os/agents`, `POST /agent-os/route`                                                                                                                  | Agent OS read view and model routing by family                                                                                                                                                                                                                      |
| `control-surface.routes.ts` | `GET /engines/matrix`, `POST /engines/:id/restart`                                                                                                                                        | Capability matrix and restart (stop then start)                                                                                                                                                                                                                     |
|                             | `GET /skills`, `POST /skills/reload`, `GET`/`PUT /skills/*`                                                                                                                               | Skill registry, overrides                                                                                                                                                                                                                                           |
|                             | `GET`/`PUT /models/policy`, `GET /models/entries`, `PUT /models/entries/*`                                                                                                                | Model policy and Model Zoo entries                                                                                                                                                                                                                                  |
| `policy.routes.ts`          | `POST /policy/evaluate`, `GET /policy/rules`                                                                                                                                              | Unified policy check (model policy + team guardrails + team status) and effective rules; `POST /work/dispatch` to Hermes teams returns 403 when denied                                                                                                              |
| `project.routes.ts`         | `GET /project/overview`                                                                                                                                                                   | Repository, releases, commits, CI runs, packages (GitHub REST, optional `GITHUB_TOKEN`, 10-minute cache, stale on error), local git state, phase counts from `docs/audit/prompt-phase-status.md`; `sources` reports `github: ok\|cached\|offline`, `git: ok\|error` |
| `route.routes.ts`           | `POST /route`, `GET /route/:id`, `GET /capabilities`                                                                                                                                      | Task classification and routing (`@ultra-ai/core`), capability map                                                                                                                                                                                                  |
| `openai-compat.routes.ts`   | `GET /v1/models`, `POST /v1/chat/completions`                                                                                                                                             | OpenAI-compatible endpoint (Open WebUI connection, model `ultra-ai/auto`)                                                                                                                                                                                           |
| `hermes.routes.ts`          | `GET /hermes/teams`, `GET /hermes/teams/:id`, `GET /hermes/teams/:id/guardrails`, `POST /hermes/teams/:id/dry-run`                                                                        | Agent teams (dry run has no side effects)                                                                                                                                                                                                                           |
| `workflows.routes.ts`       | `GET`/`POST /n8n/workflows`, `GET`/`PUT`/`DELETE /n8n/workflows/:id`, `POST /n8n/workflows/:id/execute`, `GET /n8n/workflows/:id/executions`                                              | n8n proxy                                                                                                                                                                                                                                                           |
| `brain-stack.routes.ts`     | `/brain-stack/components` (GET, POST, PUT `/:id`, DELETE `/:id`), `/brain-stack/skills` (GET, POST, PUT `/*`, DELETE `/*`), `/brain-stack/prompts` (GET, POST, PUT `/:id`, DELETE `/:id`) | Brain-stack CRUD                                                                                                                                                                                                                                                    |
| `brain-graph.routes.ts`     | `GET /brain-stack/graph`, `GET /brain-stack/memory-file`                                                                                                                                  | Graph for the map and 3D views; memory file preview                                                                                                                                                                                                                 |
| `apps.routes.ts`            | `GET /apps`, `GET /apps/:id`, `GET /apps/:id/proxy`                                                                                                                                       | External app registry and proxy                                                                                                                                                                                                                                     |
| `dcs.routes.ts`             | `GET /dcs`, `GET /dcs/check`, `GET /dcs/:domain/status`, `POST /dcs/:domain/:command`                                                                                                     | Directory-Control-Systems CLI wrapper; domains `distribution`, `environment`, `infrastructure`, `platform`                                                                                                                                                          |

## API gateway (`platform/api/gateway`, Express)

| Method and path                                                          | Purpose           |
| ------------------------------------------------------------------------ | ----------------- |
| `GET /health`                                                            | liveness          |
| `GET /api/providers`, `POST /api/providers`, `DELETE /api/providers/:id` | provider registry |

Port comes from the `APIGateway` constructor argument (`src/server.ts` creates it); it has no fixed default in the source read.

## Contracts

| File                                                         | Scope                              |
| ------------------------------------------------------------ | ---------------------------------- |
| `platform/api/contracts/gate-os/openapi.yaml`                | Gate-OS `/v1` integration contract |
| `platform/api/contracts/work-dispatch/work-dispatch.v1.json` | work dispatch message schema       |
| `docs/api/openapi-control-surface.yaml`                      | control-surface subset (15 paths)  |

## Capability matrix (external apps)

`GET /engines/matrix` returns one row per engine from the supervisor manifests
(`platform/services/engine-supervisor/src/manifests.ts`) joined with live status. The per-engine table
(port, lifecycle, probe, UI surface, control depth) is maintained in `docs/audit/capability-matrix.md`.
Control channel: dashboard or Open WebUI tool, then core-api `/engines/*`, then the desktop bridge
(`ws://127.0.0.1:19477`), then the supervisor (docker, compose or native spawn).

## Gaps found while reading the code

- `admin.routes.ts`, `gateway.routes.ts`, `control-center.routes.ts` are dead code (not registered).
- `index.ts` is about 4,300 lines with about 100 inline routes; only the control-surface subset has an OpenAPI file.
- `GET /models` (index.ts, gateway catalogue) and `GET /models/entries` (Model Zoo) are different data sources.
- No route exists for Ollama model pull or delete.

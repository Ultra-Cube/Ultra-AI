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

# API Surface — Ultra-AI

> Consolidated API documentation index for brain-stack project memory (R33).
> Canonical specs live outside `brain-stack/`; this file is the index only.

## Canonical specs

| Spec                                 | Path                                 | Coverage                                                                                |
| ------------------------------------ | ------------------------------------ | --------------------------------------------------------------------------------------- |
| Ultra AI ⇄ Ultra-Core contract       | `contracts/ultra-core/openapi.yaml`  | OpenAPI 3.1.0, v0.1.0-draft, 10 paths — signed `ultra.event.v1` batches, readiness side |
| Platform API docs                    | `docs/API_DOCUMENTATION.md`          | Human-readable API reference                                                            |
| Endpoint testing guide               | `docs/API_ENDPOINT_TESTING_GUIDE.md` | Manual/smoke-test procedures                                                            |
| **Full endpoint enumeration (v3.1)** | `docs/audit/api-catalogue.md`        | Every core-api route grouped by domain, incl. dead-router notice                        |
| Engine control matrix                | `docs/audit/capability-matrix.md`    | 13 engine presets × lifecycle/probe/UI/control-depth                                    |

## Primary HTTP surface — `platform/backend/core-api`

Express routes under `platform/backend/core-api/src/routes/`:

| Router         | File                             | Domain                                                                |
| -------------- | -------------------------------- | --------------------------------------------------------------------- |
| health         | `health.ts`                      | Liveness/readiness                                                    |
| brain-stack    | `brain-stack.routes.ts`          | Brain-stack memory/agent endpoints (see C-025 — Jest ESM parse issue) |
| control-center | `control-center.routes.ts`       | Control plane                                                         |
| admin          | `admin.routes.ts` (+ `.test.ts`) | Admin operations                                                      |
| apps           | `apps.routes.ts`                 | App registry                                                          |
| dcs            | `dcs.routes.ts`                  | DCS integration                                                       |
| gateway        | `gateway.routes.ts`              | Model/provider gateway                                                |
| hermes         | `hermes.routes.ts`               | Hermes agent team endpoints                                           |
| workflows      | `workflows.routes.ts`            | Workflow orchestration                                                |

## Other service surfaces

- `platform/services/**` — standalone services (agent-teams target in P5).
- `platform/api/` — API workspace package (`@ultra-ai/api`), Prisma schema,
  Prisma client generation required post-`npm ci` (C-024).
- Frontend consumes via `platform/frontend/` Next.js server actions/routes.

## Gaps / notes

- No single OpenAPI spec covers all core-api routes — only the ultra-core
  contract is spec'd. Full endpoint enumeration now lives in
  `docs/audit/api-catalogue.md` (v3.1); `docs/API_DOCUMENTATION.md` freshness
  vs. route files remains unverified (P10).
- Auth model, versioning, and error schema are not uniformly documented.

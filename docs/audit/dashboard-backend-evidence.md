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

# CP-B1 — Dashboard backend evidence

Code: `platform/backend/core-api/src/routes/control-surface.routes.ts` and
`src/services/{engines,skills,models}/`. Registered in `src/index.ts`.

## New endpoints

| Method   | Path                         | Notes                                                                 |
| -------- | ---------------------------- | --------------------------------------------------------------------- |
| GET      | `/engines/matrix`            | lifecycle type, operations, `canStart`/`canStop`, live state, summary |
| POST     | `/engines/:id/restart`       | calls the existing stop and start routes (same bridge RPC chain)      |
| GET      | `/skills?q=&source=&status=` | aggregated skills; returns counts per source                          |
| GET, PUT | `/skills/<id>`               | id contains `:` and `/`, for example `brain-stack:ai-engineering/rag` |
| POST     | `/skills/reload`             | rescans disk (the spec's per-skill reload is one global rescan)       |
| GET, PUT | `/models/policy`             | validated routing policy, persisted in `data/model-policy.json`       |
| GET      | `/models/entries?family=`    | registry candidates from `model-zoo.yaml` merged with edits           |
| PUT      | `/models/entries/<id>`       | edit display name, enabled, notes, priority                           |

Edits are stored as overrides in `core-api/data/*.json`; `SKILL.md` files and
`model-zoo.yaml` are never rewritten. Research-only or gated models cannot be
enabled while `blockResearchOnly` is true.

## Evidence

`npx jest src/routes/control-surface.routes.test.ts` → 7 passed, 0 failed
(matrix, restart, skills aggregation and filters, skill edit and validation,
policy validation and duplicate rule rejection, entry edit and research-only block).

`npx tsc --noEmit` in `platform/backend/core-api` → no errors.

Live against `:4000` (bridge offline, static catalog):

```text
GET /engines/matrix -> total 13, running 3, controllable 12,
                       byType {dockerContainer 3, native 8, dockerCompose 1, detect-only 1}
GET /skills         -> counts {total 2342, agent 16, brain-stack 53, devin 2273}
GET /skills?q=rag   -> total 69, first id brain-stack:ai-engineering/rag
PUT /skills/brain-stack:ai-engineering/rag {"tags":["core"]} -> overridden true
GET /models/entries -> total 15 (8 families)
GET /models/policy  -> {"defaultFamily":"llm","localFirst":true,"blockResearchOnly":true,"rules":[]}
```

Limit: with the desktop-bridge offline, `/engines/:id/start` returns 503, so
restart works only when the bridge (:19477) is up. The matrix still reports
`canStart` from the catalog.

# Capability Matrix — external app control surface (audit v3.1, Workstream E)

**Purpose:** N4/U11/DCS requirement — prove which external apps Ultra-AI can
observe and control, and through which channel. Source of truth:
`platform/services/engine-supervisor/src/manifests.ts` (ENGINE_PRESETS) +
core-api `/engines*` routes + desktop-bridge JSON-RPC.

**Last verified 2026-12-18** (live curl probes against the running stack + code read; no secrets recorded).

Legend: ✅ supported · ⚠️ partial/detect-only · ❌ not supported

| Engine | Port | Lifecycle (start/stop) | Status/probe | UI surface | Control depth |
|---|---|---|---|---|---|
| Ollama | 11434 | ✅ dockerContainer | ✅ http `/api/tags` | `/services` | container start/stop only — no model pull/delete API yet (Workstream F) |
| 9router / OmniRoute | 20128 | ✅ prebuilt docker `diegosouzapw/omniroute:3.8.55` (container `ultra-ai-omniroute`) | ✅ http `/api/health` → 200 `{"status":"ok"}` | `/services` | running. core-api read-only bridge `GET /omniroute/health` → `{up:true,status:200}`, `GET /omniroute/models` → 273 models (`routes/omniroute.routes.ts`). Used by the n8n model-router fallback and as Hermes model provider. No write/config API from Ultra-AI |
| OpenClaw | 18789 | ✅ native CLI (`openclaw`) | ✅ http | `/services` | process spawn/stop |
| OpenHands | 3300 | ✅ native CLI (`openhands`) | ✅ http | `/services` | process spawn/stop |
| Langflow | 7860 | ✅ native CLI (`langflow`) | ✅ http | `/services` | process spawn/stop |
| Ultra Studio (code-oss) | 8443 | ✅ native CLI (`openvscode-server`) | ✅ http | `/services` | process spawn/stop |
| Dify | 5001 | ✅ docker compose (`dify-api` svc) | ✅ http `/health` | `/services` | compose up/down; `managed:false` — opt-in only |
| n8n | 5678 | ✅ dockerContainer | ✅ http | `/services` + `/n8n` workflows CRUD/execute | container + workflow API |
| airllm | 8090 | ✅ native (`python3`) | ✅ http | `/services` | process spawn/stop |
| Open WebUI | 8080 | ✅ dockerContainer | ✅ http | `/chat` embed + `/services` | container start/stop |
| Hermes backend | 9119 | ✅ native (`hermes serve`) | ✅ http 200 | `/hermes` | up. Provider `omniroute` (`base_url http://127.0.0.1:20128/v1`), default model `ollama-local/llama3.2:1b` (`~/.hermes/config.yaml`). Plugin `ultra-state` 0.1.0 installed + enabled (`hermes plugins list`; read-only view of engines, Agent OS, teams, capability map, model policy). api_server :8642 `/health` → ok (hermes-agent 0.23.1) |
| Hermes Dashboard | 9120 | ✅ native (`hermes dashboard`) | ✅ http 200 | `/hermes` | up; process spawn/stop |
| Cortex viz | 3010 | ✅ `scripts/cortex-viz.sh` (WSL, dedicated pgvector Postgres) | ✅ http 200 | direct | up; not an ENGINE_PRESET, started by script |
| Gateway (model-gateway) | 4100 | ✅ `scripts/dev-stack.sh` | ✅ `/health` → `{status:ok,usingNineRouter:false}` | — | up; not routed through 9router |
| Obsidian | 27123 | ⚠️ detect-only | ✅ tcp (REST plugin) | — | never auto-install (proprietary); read via Local REST API |

## Platform capabilities (non-engine)

| Capability | Status | Evidence (2026-12-18) | Gaps |
|---|---|---|---|
| Agent teams | ✅ 5 active (anymodelbot, dot, grok-bot, muse, skilltree) | `GET /hermes/teams` → 5 × `status:active`; `/hermes/teams/:id/guardrails` and `/dry-run` in `hermes.routes.ts`. Live dispatch: core-api → desktop-bridge → `hermes-executor.ts` (Hermes via OmniRoute). Cap `HERMES_DISPATCH_MAX_PER_DAY` default 40 per UTC day across all teams; `HERMES_DISPATCH_MAX_TOKENS` default 600 | cap is held in bridge memory (`usage()`), not per team |
| Task Router | ✅ | core-api `POST /route` (`routes/route.routes.ts`) returned a decision with classification and complexity; logic in `@ultra-ai/core`. n8n `model-router.json` fetches policy + `/omniroute/models` and falls back to OmniRoute | `gateway.routes.ts` also defines `/route` but is unmounted |
| Policy Engine | ⚠️ model routing only | `GET /models/policy` → `{defaultFamily:llm, localFirst:true, blockResearchOnly:true, rules:[]}`; `PUT /models/policy` validates and persists (`control-surface.routes.ts`). Team guardrails (allow-listed hosts/tools/write paths, read-only) are separate in `platform/services/agent-teams/src/guardrails.ts` and evaluated by dry-run | No unified engine: policy has zero rules; guardrails are checked in dry-run, not enforced at dispatch; no audit log of decisions |
| Agent OS | ✅ | `GET /agent-os/overview` 200; `/agent-os/agents`, `POST /agent-os/route` (`routes/agent-os.routes.ts`); page `/agent-os` 200 (Next.js proxy allows only those 3 paths); `selectModel` also backs the OpenAI-compat `/v1` | no `/agent-os` root or state routes (404) |
| Open WebUI | ✅ primary shell | :8080 `/health` → `{status:true}`; `scripts/openwebui-setup.sh` installs tools `ultra_ai_control` + `ultra_openclaw` and connections core-api `/v1`, OmniRoute :20128/v1, Hermes :8642/v1; loader embeds 35 sections (per `prompt-phase-status.md` CP-Z7) | tool and section counts not re-queried live (API needs auth) |
| Customers API | ✅ file-backed | `GET /customers` → `{exists:false,version:2,clients:[],teams:[]}`; `PUT /customers` (`routes/customers.routes.ts`) | store is empty; no DELETE or per-id routes |
| AirLLM | ⚠️ installed, CPU only | venv `/home/pc/.venvs/airllm`; `bash scripts/airllm.sh check` → torch 2.16.0+cpu (cuda False), transformers 4.48.3, `self-check OK` | no GPU, so large-model layered inference is impractical; :8090 server not part of the verified running set |

## Channels

| Channel | Path | Status |
|---|---|---|
| Dashboard → core-api | `platform/frontend/app/api/**` → `:4000` | ✅ live |
| core-api → desktop-bridge | edgeBridge WS `ws://127.0.0.1:19477` | ✅ live |
| bridge → engine-supervisor | in-process JSON-RPC (`engines.*`, `models.*`, `gateway.*`, `workspace.*`, `dispatch.*`) | ✅ live |
| supervisor → runtime | `docker`/`docker.exe` start/stop/inspect · `docker compose` · native CLI spawn | ✅ verified (n8n, ollama, open-webui cycles) |

## Verified live evidence (2026-11, WSL 12GB; platform rows above 2026-12-18)

- `POST /engines/n8n/start` → container `Up`; `POST /engines/n8n/stop` → `Exited (143)`
- `POST /engines/ollama/stop` → `Exited (0)`; start → `Up` + `/api/tags` 200
- `POST /engines/open-webui/start` → `Up (health: starting)` → `running`/`healthy`
- `POST /engines/dify/start` → compose path executes (no dify containers deployed → honest no-op)
- Skills CRUD round-trip on `/brain-stack/skills` ✅

## Known gaps

- **Model zoo edit** — `MODEL_CATALOG` static TS; needs overlay + `models.reload` RPC (Workstream F / T-16…T-19)
- **Ollama model management** — no pull/delete endpoint; only container lifecycle (F)
- **Unified policy engine** — model policy has no rules; team guardrails not enforced at dispatch (see Policy Engine row)
- **Dead routers** — `control-center.routes.ts`, `gateway.routes.ts`, `admin.routes.ts` exported but unmounted (see api-catalogue.md)
- **Dify/OpenHands/Langflow/Ultra Studio/airllm** — lifecycle wired but binaries/images not all deployed locally (OmniRoute runs from docker); start returns honest failure

# Capability Matrix — external app control surface (audit v3.1, Workstream E)

**Purpose:** N4/U11/DCS requirement — prove which external apps Ultra-AI can
observe and control, and through which channel. Source of truth:
`platform/services/engine-supervisor/src/manifests.ts` (ENGINE_PRESETS) +
core-api `/engines*` routes + desktop-bridge JSON-RPC.

Legend: ✅ supported · ⚠️ partial/detect-only · ❌ not supported

| Engine | Port | Lifecycle (start/stop) | Status/probe | UI surface | Control depth |
|---|---|---|---|---|---|
| Ollama | 11434 | ✅ dockerContainer | ✅ http `/api/tags` | `/services` | container start/stop only — no model pull/delete API yet (Workstream F) |
| 9router / OmniRoute | 20128 | ✅ native CLI (`omniroute`) | ✅ http | `/services` | process spawn/stop; blocked on build (C-002) |
| OpenClaw | 18789 | ✅ native CLI (`openclaw`) | ✅ http | `/services` | process spawn/stop |
| OpenHands | 3300 | ✅ native CLI (`openhands`) | ✅ http | `/services` | process spawn/stop |
| Langflow | 7860 | ✅ native CLI (`langflow`) | ✅ http | `/services` | process spawn/stop |
| Ultra Studio (code-oss) | 8443 | ✅ native CLI (`openvscode-server`) | ✅ http | `/services` | process spawn/stop |
| Dify | 5001 | ✅ docker compose (`dify-api` svc) | ✅ http `/health` | `/services` | compose up/down; `managed:false` — opt-in only |
| n8n | 5678 | ✅ dockerContainer | ✅ http | `/services` + `/n8n` workflows CRUD/execute | container + workflow API |
| airllm | 8090 | ✅ native (`python3`) | ✅ http | `/services` | process spawn/stop |
| Open WebUI | 8080 | ✅ dockerContainer | ✅ http | `/chat` embed + `/services` | container start/stop |
| Hermes backend | 9119 | ✅ native (`hermes serve`) | ✅ tcp | `/hermes` | process spawn/stop; teams API separate |
| Hermes Dashboard | 9120 | ✅ native (`hermes dashboard`) | ✅ http | `/hermes` | process spawn/stop |
| Obsidian | 27123 | ⚠️ detect-only | ✅ tcp (REST plugin) | — | never auto-install (proprietary); read via Local REST API |

## Channels

| Channel | Path | Status |
|---|---|---|
| Dashboard → core-api | `platform/frontend/app/api/**` → `:4000` | ✅ live |
| core-api → desktop-bridge | edgeBridge WS `ws://127.0.0.1:19477` | ✅ live |
| bridge → engine-supervisor | in-process JSON-RPC (`engines.*`, `models.*`, `gateway.*`, `workspace.*`, `dispatch.*`) | ✅ live |
| supervisor → runtime | `docker`/`docker.exe` start/stop/inspect · `docker compose` · native CLI spawn | ✅ verified (n8n, ollama, open-webui cycles) |

## Verified live evidence (2026-11, WSL 12GB)

- `POST /engines/n8n/start` → container `Up`; `POST /engines/n8n/stop` → `Exited (143)`
- `POST /engines/ollama/stop` → `Exited (0)`; start → `Up` + `/api/tags` 200
- `POST /engines/open-webui/start` → `Up (health: starting)` → `running`/`healthy`
- `POST /engines/dify/start` → compose path executes (no dify containers deployed → honest no-op)
- Skills CRUD round-trip on `/brain-stack/skills` ✅

## Known gaps

- **Model zoo edit** — `MODEL_CATALOG` static TS; needs overlay + `models.reload` RPC (Workstream F / T-16…T-19)
- **Ollama model management** — no pull/delete endpoint; only container lifecycle (F)
- **Dead routers** — `control-center.routes.ts`, `gateway.routes.ts`, `admin.routes.ts` exported but unmounted (see api-catalogue.md)
- **Dify/OpenHands/Langflow/Ultra Studio/airllm** — lifecycle wired but binaries/images not all deployed locally; start returns honest failure

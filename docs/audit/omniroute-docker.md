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

# OmniRoute (C-002) in Docker

## Image

`diegosouzapw/omniroute:3.8.55` (Docker Hub, multi-arch, pinned). Source: `external/github-forks/OmniRoute/README.md` ("Docker" install) and `docs/guides/DOCKER_GUIDE.md`. Existence checked with `docker manifest inspect`, then `docker compose pull`.

## Why Docker, not a local build

`npm run build:backend` (Turbopack) and `npm i -g omniroute@3.8.55` each wedged WSL (`0x8007274c`). The image is built upstream, so nothing is compiled here. Never run `docker compose build` for this service.

## Files

- `control/config/docker/omniroute/docker-compose.yml` (service `omniroute`, container `ultra-ai-omniroute`)
- `control/config/docker/omniroute/.env` (generated, gitignored by the existing `*.env` rule) and `.env.example` (names only)
- `scripts/omniroute.sh up|down|status|logs`

## Resource caps

`mem_limit: 3g`, `memswap_limit: 3g`, `cpus: "4"`, `pids_limit: 512`, `restart: unless-stopped`, `stop_grace_period: 40s`.
Measured: 453 MiB at startup, 570-605 MiB idle/after a chat call, 19-20 PIDs.

## Ports and volume

- `127.0.0.1:20128:20128` only (dashboard + OpenAI-compatible `/v1`). OmniRoute can split its API to `API_PORT=20129`, but that is not enabled (see below).
- Named volume `omniroute-data` mounted at `/app/data` (SQLite, settings).
- `extra_hosts: host.docker.internal:host-gateway` so the container reaches host Ollama.

## Env (from `.env`)

`JWT_SECRET`, `API_KEY_SECRET`, `STORAGE_ENCRYPTION_KEY`, `INITIAL_PASSWORD` (dashboard login password), `MACHINE_ID_SALT`: random values. `OMNIROUTE_API_KEY` is the local API key created via the API (used by `omniroute.sh status`). Fixed in compose: `PORT`, `DATA_DIR`, `BASE_URL`, `REQUIRE_API_KEY=false`, `OMNIROUTE_ALLOW_PRIVATE_PROVIDER_URLS=true` (required, otherwise the SSRF guard blocks the local Ollama URL).

## First run

1. `scripts/omniroute.sh up` (checks >= 3 GB available RAM).
2. Dashboard: http://127.0.0.1:20128/dashboard, password = `INITIAL_PASSWORD` in `.env`.
3. Done via API after login (`POST /api/auth/login`): provider `ollama-local`, name "Local Ollama", `baseUrl=http://host.docker.internal:11434`, activated, `POST /api/providers/<id>/sync-models`; API key `ultra-ai-local` via `POST /api/keys`. No external account or paid provider was added.

## Verification (2026-12-11)

| Check                                                                       | Result                                                                                          |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `GET /`                                                                     | 307 -> `/dashboard`                                                                             |
| `GET /api/health`                                                           | 200 `{"status":"ok",...}`                                                                       |
| `GET /health`                                                               | 404 (not a route; use `/api/health`)                                                            |
| `GET /v1/models` without key                                                | 401 `invalid_api_key`                                                                           |
| `GET /v1/models` with Bearer key                                            | 200, lists combos plus `ollama-local/qwen3.8:27b`, `ollama-local/llama3.2:1b`, embedding models |
| `POST /v1/chat/completions` model `ollama-local/llama3.2:1b`                | 200, reply "Hey." (63 s, cold model load)                                                       |
| Container healthcheck                                                       | healthy                                                                                         |
| From `ultra-ai-open-webui` to `http://host.docker.internal:20128/v1/models` | no key: HTTP 401 (reachable); with key: 200                                                     |

## How clients reach it

- Open WebUI: connection `http://host.docker.internal:20128/v1` works at network level, but the connection needs an API key. Put the value of `OMNIROUTE_API_KEY` from `.env` into Open WebUI's second OpenAI connection (Admin > Settings > Connections). Not changed here.
- Host tools: `http://127.0.0.1:20128/v1` with `Authorization: Bearer <OMNIROUTE_API_KEY>`.

## Port 20129 ("Gateway")

OmniRoute does not provide it by default. `docs/MASTER_ARCHITECTURE.md` defines "Gateway :20129, provider CRUD + `/health`" as an Ultra-AI component (see also `docs/v2/technical-spec.md`, which notes the 20129 vs 20128 conflict), so the Ultra-AI gateway service owns 20129. OmniRoute's optional `API_PORT=20129` would collide with that, so it is left unset.

## Limits

- `/v1/models` lists combos (`auto/*`) that depend on providers not configured here; only Ollama works.
- Test-connection for `ollama-local` reports "not supported"; model sync and chat are the working checks.
- First request after idle is slow while Ollama loads the model.
- `INITIAL_PASSWORD` and the API key live only in the gitignored `.env`; rotate by editing it and recreating the container.

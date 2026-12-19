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

# Hermes integration (Open WebUI and dashboard)

Verified 2026-12-11 on Hermes Agent v0.23.1 (`/home/pc/.local/bin/hermes`, source `/home/pc/.hermes/hermes-agent`).

> **Cost warning.** Hermes is configured with `anthropic/claude-opus-4.6` via OpenRouter, a paid cloud model.
> Every chat sent through Hermes (dashboard chat, `/v1/chat/completions`, Open WebUI) costs money.
> Health and `/v1/models` calls are free. Nothing in this setup sends prompts.

## What runs where

| Port | Process                                                | Purpose                                                              | Health                                             |
| ---- | ------------------------------------------------------ | -------------------------------------------------------------------- | -------------------------------------------------- |
| 9119 | `hermes serve --skip-build`                            | headless JSON-RPC backend (`/api/ws`)                                | `GET /api/health` 200                              |
| 9120 | `hermes dashboard --isolated --skip-build --no-open`   | web dashboard (uses prebuilt `hermes_cli/web_dist`, no build needed) | `GET /api/health` 200, `GET /` HTML                |
| 8642 | `hermes gateway run --replace` with `API_SERVER_*` env | OpenAI-compatible API (`api_server` platform)                        | `GET /health` (no auth), `GET /v1/models` (Bearer) |

`hermes serve` does not run the OpenAI API. That is the `api_server` gateway platform, started by `hermes gateway run`.

## Commands

```
bash scripts/hermes.sh up       # starts missing services detached (setsid), prints health
bash scripts/hermes.sh status
bash scripts/hermes.sh down     # pkill of the three processes
```

Logs: `/tmp/ua-hermes-serve.log`, `/tmp/ua-hermes-dashboard.log`, `/tmp/ua-hermes-api.log`.
The script never calls a completion endpoint.

## How api_server is started (no permanent config change)

`gateway/config_env.py:_api_server` reads `API_SERVER_KEY` from the environment, enables the platform and
overrides `extra.key`, `host`, `port`. `scripts/hermes.sh` therefore starts the gateway as:

```
env API_SERVER_ENABLED=true API_SERVER_KEY=<key> API_SERVER_HOST=127.0.0.1 API_SERVER_PORT=8642 hermes gateway run --replace
```

Key file: `/home/pc/.config/ultra-ai/hermes-api.env` (`API_SERVER_KEY=...`, mode 600, generated with `openssl rand -hex 32`
on first `up`). The key must be at least 16 characters and not a placeholder, or the adapter refuses to start.

`~/.hermes/config.yaml` was **not modified**. Note it already contains (from an earlier spike)
`platforms.api_server.enabled: true` with `extra.key: ultra-spike-local-key`; the env key takes precedence while the
script runs. If you ever start `hermes gateway run` without the env, it uses that old key. Consider removing that block
yourself; nothing here depends on it.

Revert: `bash scripts/hermes.sh down`, then optionally `rm /home/pc/.config/ultra-ai/hermes-api.env`.

## Framing headers

| URL                  | X-Frame-Options | CSP frame-ancestors      |
| -------------------- | --------------- | ------------------------ |
| `:9120/` (dashboard) | none            | none                     |
| `:9119/`             | none            | none                     |
| `:8642/v1/*`         | `DENY`          | `frame-ancestors 'none'` |

The dashboard can be framed from `http://localhost:8080` and `http://localhost:3000`. The API is JSON only and is not meant to be framed.
Hermes source was not patched. Open the dashboard in the iframe with host `localhost` (or `127.0.0.1`):
the dashboard rejects other `Host` headers with HTTP 400 ("Invalid Host header", `hermes_cli/web_server.py:396`).

## Reachability from the Open WebUI container

Container `ultra-ai-open-webui` has `host.docker.internal:host-gateway` (network `docker_ultra-ai-network`).

- `http://host.docker.internal:8642/health` returns `{"status": "ok", ...}` even though Hermes binds `127.0.0.1`.
  WSL/Docker forwards host-gateway traffic to the loopback listener (same way core-api on `:4000` is reached).
  No `0.0.0.0` bind was needed, so nothing is exposed beyond localhost.
- `:9120` and `:9119` answer 400 (Host header check) from the container, so they are reachable but the container cannot use them.
  That is fine: the dashboard is loaded by the browser at `http://localhost:9120`, not by the container.

If a future Docker setup stops forwarding to loopback, set `HERMES_BIND_HOST` to the docker bridge gateway IP
(never `0.0.0.0`) before `hermes.sh up`; the API key stays required.

## What Open WebUI should register

- OpenAI connection: base URL `http://host.docker.internal:8642/v1`, API key = `API_SERVER_KEY` from
  `/home/pc/.config/ultra-ai/hermes-api.env`. Models listed: `hermes-agent`.
- Dashboard tab / iframe URL: `http://localhost:9120`.
- Keep the connection disabled by default or label it "paid" because of the cost warning above.
  The API dispatches terminal-capable agent work, so keep the key private.

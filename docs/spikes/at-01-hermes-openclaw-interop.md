# AT-01 — Hermes and OpenClaw interop spike

Date: 2026-12-09. Host: WSL Ubuntu, Node 24. All results are from live probes.

## Hermes deployment decision (Workstream C.1)

Native install, not a container. The Hermes Agent binary is already present at
`/home/pc/.local/bin/hermes` (v0.23.1). `hermes serve --port 9119 --host 127.0.0.1 --skip-build`
reaches `HERMES_BACKEND_READY` in about 4 seconds and uses little memory, so the 12 GB WSL
limit is not a constraint. A container would add a build step and no isolation benefit,
because the engine supervisor already manages native engines (`hermes` preset, `managed:false`).

Start: `setsid nohup ~/.local/bin/hermes serve --port 9119 --host 127.0.0.1 --skip-build > /tmp/hermes-serve.log 2>&1 &`

## Results

| Probe | Result |
|---|---|
| `GET :9119/api/health` | 200 `{"ok":true,"version":"0.23.1","auth_required":false}` |
| `GET :9119/api/status` | 200 (version, config version) |
| `GET :9119/api/models`, `/api/sessions` without token | 401 |
| `GET :9119/v1/models`, `/health` | 404 (headless backend; use `hermes dashboard` or `hermes-openai-bridge` for OpenAI shape) |
| WebSocket upgrade `:9119/ws`, `/rpc` without token | 403 |
| WebSocket upgrade `:9119/api/ws?token=<session token>` | 101 (accepted) |
| `GET :18789/health` (OpenClaw) | 200 `{"ok":true,"status":"live"}` |
| WebSocket upgrade `:18789/`, `/ws`, `/gateway` | 101 (accepted) |
| TCP OpenClaw host to :9119, Hermes host to :18789 | both reachable |

The Hermes session token is embedded in the HTML served at `GET :9119/`
(`window.__HERMES_SESSION_TOKEN__`, 43 characters).

## Verdict

- Transport: both directions are reachable and both WebSocket endpoints accept an upgrade.
  OpenClaw to Hermes needs the session token on `/api/ws`. Hermes to OpenClaw needs no token on the probed paths.
- Not verified: JSON-RPC message exchange (method names, framing) in either direction. No
  protocol document is in the repo, so a tool-call round trip is still open. This is the
  remaining part of AT-01 and is tracked in `docs/audit/prompt-phase-status.md`.
- Consequence for AT-05: the generated OpenClaw configs (`brain-stack/agents/profiles/openclaw/`)
  point at `ws://127.0.0.1:18789` and the Hermes profile path. They stay marked "not validated".

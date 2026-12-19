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

| Probe                                                  | Result                                                                                    |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| `GET :9119/api/health`                                 | 200 `{"ok":true,"version":"0.23.1","auth_required":false}`                                |
| `GET :9119/api/status`                                 | 200 (version, config version)                                                             |
| `GET :9119/api/models`, `/api/sessions` without token  | 401                                                                                       |
| `GET :9119/v1/models`, `/health`                       | 404 (headless backend; use `hermes dashboard` or `hermes-openai-bridge` for OpenAI shape) |
| WebSocket upgrade `:9119/ws`, `/rpc` without token     | 403                                                                                       |
| WebSocket upgrade `:9119/api/ws?token=<session token>` | 101 (accepted)                                                                            |
| `GET :18789/health` (OpenClaw)                         | 200 `{"ok":true,"status":"live"}`                                                         |
| WebSocket upgrade `:18789/`, `/ws`, `/gateway`         | 101 (accepted)                                                                            |
| TCP OpenClaw host to :9119, Hermes host to :18789      | both reachable                                                                            |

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

## 2026-12-10 addendum: JSON-RPC round trip verified

Client: `/home/pc/bin/at01-client.mjs` (Node 24, `ws` from the repo `node_modules`).
Run: `bash /home/pc/bin/at01-run.sh hermes` or `... openclaw`. Read-only calls only; no prompts were sent
and no config was changed.

### Hermes (`hermes serve`, v0.23.1): protocol

Source root: `/home/pc/.hermes/hermes-agent`.

- Route: `@router.websocket("/api/ws")` in `hermes_cli/web_routers/chat_ws.py:650` calls
  `tui_gateway.ws.handle_ws`. The same dispatcher serves the Ink TUI over stdio, so the wire format is identical.
- Framing: JSON-RPC 2.0, one JSON object per text frame (`tui_gateway/ws.py:3`, request parse at ~`ws.py:690`;
  responses built in `tui_gateway/server.py:767-772`; parse errors return code -32700).
- Auth: `_ws_auth_reason` in `hermes_cli/web_server_chat.py:204`. On loopback with `auth_required:false`,
  the legacy `?token=<window.__HERMES_SESSION_TOKEN__>` query credential is compared in constant time.
  When `auth_required` is true that token is rejected; use a `?ticket=` or a dashboard session token instead.
  The upgrade is refused with 403 when the credential is wrong. **A browser-style `Origin` header also
  produced 403 in this run**; the client sends no `Origin`.
- No handshake call is required. The server pushes a `gateway.ready` event first (`ws.py:~656`):
  `{"jsonrpc":"2.0","method":"event","params":{"type":"gateway.ready","payload":{skin,change_events,heartbeat,replay_epoch}}}`.
  Server events are notifications with `method:"event"` and `params:{type,payload}` (`server.py:590`).
- Liveness: `gateway.ping` is answered on the reader loop (`ws.py:708`, result `{"ok":true}`); `ping` returns
  `{"pong":true}` (`methods_voice.py:544`). Clients ping about every 15 s, heartbeat deadline 45 s.
- Methods are registered with `@method("<name>")` in `tui_gateway/methods_*.py`. Relevant ones:
  `session.create` (`methods_session.py:479`), `session.list` (:536), `session.resume` (:1044),
  `session.close` (:2177), `prompt.submit` (`methods_prompt.py:820`, streams `message.delta` events),
  `session.interrupt`, `model.options` (`methods_complete.py:319`), `config.get` (`methods_config.py:288`),
  `gateway.capabilities` (`methods_voice.py:514`), `client.capabilities` (:522; send `{"server_requests":true}`
  if the client answers server-to-client requests, otherwise those requests fail fast).
- Not safe for this spike: `prompt.submit`, `config.set`, `shell.exec`, `cli.exec`. Configured model is
  `anthropic/claude-opus-4.6` via OpenRouter (`~/.hermes/config.yaml`), not local Ollama, so no prompt was sent.

### Hermes transcript (trimmed)

```
<< {"jsonrpc":"2.0","method":"event","params":{"type":"gateway.ready","payload":{"skin":{...},"change_events":true,"heartbeat":true,"replay_epoch":...}}}
>> {"jsonrpc":"2.0","id":1,"method":"gateway.ping","params":{}}
<< {"jsonrpc":"2.0","result":{"ok":true},"id":1}
>> {"jsonrpc":"2.0","id":2,"method":"ping","params":{}}
<< {"jsonrpc":"2.0","id":2,"result":{"pong":true}}
>> {"jsonrpc":"2.0","id":3,"method":"gateway.capabilities","params":{}}
<< {"jsonrpc":"2.0","id":3,"result":{"per_session_exclusive_submit":true}}
>> {"jsonrpc":"2.0","id":4,"method":"session.list","params":{"limit":3}}
<< {"jsonrpc":"2.0","id":4,"result":{"sessions":[{"id":"api-4616533c3b295d8a","source":"api_server","message_count":1,...},{"id":"api-63cc1ab78057f124",...}]}}
```

### OpenClaw gateway (2026.5.27): protocol

Docs: `external-integrations/AI-assistant_openclaw/docs/gateway/protocol.md`; schema in
`src/gateway/protocol/schema/frames.ts`.

- Framing is not JSON-RPC. Request `{type:"req",id,method,params}`, response `{type:"res",id,ok,payload|error}`,
  event `{type:"event",event,payload,seq?}`.
- The server sends `connect.challenge` (`{nonce,ts}`) on open. The first client frame must be a `connect`
  request with `minProtocol`/`maxProtocol` 4, `client{id,version,platform,mode}`, `role`, `scopes`, `auth{token}`.
  The reply is `hello-ok` with `features.methods` (full method list), `snapshot`, `auth`, `policy`.
- Auth here is `gateway.auth.mode: "token"`; the token is `gateway.auth.token` in `~/.openclaw/openclaw.json`
  (or `OPENCLAW_GATEWAY_TOKEN`). Per the doc, `client.id:"gateway-client"` with `mode:"backend"` may omit `device`
  on a direct loopback connection, so no pairing was needed. Browser-origin, remote and node clients need device pairing.
- Read-only methods used: `health`, `status` (operator.read). Others: `tasks.list`, `commands.list`,
  `tools.catalog`, `skills.status`.

### OpenClaw transcript (trimmed; token redacted)

```
<< {"type":"event","event":"connect.challenge","payload":{"nonce":"...","ts":...}}
>> {"type":"req","id":"r1","method":"connect","params":{"minProtocol":4,"maxProtocol":4,"client":{"id":"gateway-client","version":"0.0.1","platform":"linux","mode":"backend"},"role":"operator","scopes":["operator.read"],"auth":{"token":"<token>"},...}}
<< {"type":"res","id":"r1","ok":true,"payload":{"type":"hello-ok","protocol":4,"server":{"version":"2026.5.27","connId":"..."},"features":{"methods":["health",...]},...}}
>> {"type":"req","id":"r2","method":"health","params":{}}
<< {"type":"res","id":"r2","ok":true,"payload":{"ok":true,"durationMs":41,"plugins":{"loaded":["browser","canvas","device-pair","file-transfer","memory-core","phone-control","talk-voice"],"errors":[]},...}}
>> {"type":"req","id":"r3","method":"status","params":{}}
<< {"type":"res","id":"r3","ok":true,"payload":{"runtimeVersion":"2026.5.27","heartbeat":{"defaultAgentId":"main",...},"tasks":{"total":0,...},...}}
```

### Verdict per direction

| Direction                                          | Verdict                                                                                                                 |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Client to Hermes (JSON-RPC over `/api/ws`)         | Verified: 4 calls answered, `gateway.ready` event received.                                                             |
| Client to OpenClaw (`connect` + `health`/`status`) | Verified with the gateway token, no pairing.                                                                            |
| OpenClaw uses Hermes as backend                    | Possible by config only, over Hermes' OpenAI-compatible API server (not `/api/ws`). Not applied, not tested end to end. |
| Hermes uses OpenClaw as backend                    | Possible by config only, over OpenClaw's OpenAI-compatible HTTP endpoint. Not applied, not tested end to end.           |

There is no native Hermes-to-OpenClaw message bridge over the two WebSocket protocols. They are different
protocols (JSON-RPC 2.0 vs `req/res/event` frames), so direct WS interop would need an adapter in code, which
the empty-diff rule forbids. HTTP/OpenAI-compatible links need only config. `hermes serve` also does not run
the Hermes API server: `:8642/health` was unreachable, and the source says it is the `api_server` gateway
platform (`gateway/platforms/api_server.py:1-6`, key `API_SERVER_KEY`, port `API_SERVER_PORT`, default 8642),
started by the Hermes gateway process, not by `hermes serve`.

### Config needed for wiring (not applied)

OpenClaw to Hermes (Hermes as a model provider for OpenClaw):

1. Run the Hermes gateway with the `api_server` platform enabled and `API_SERVER_KEY` set in `~/.hermes/.env`
   (`API_SERVER_PORT` optional, default 8642). It serves `/v1/chat/completions`, `/v1/responses`, `/v1/models`.
2. In `~/.openclaw/openclaw.json` add a custom provider (format per `docs/gateway/local-models.md:150`):
   `models.providers.hermes = { baseUrl: "http://127.0.0.1:8642/v1", apiKey: "<API_SERVER_KEY>", api: "openai-completions", models: [{ id: "<model id from /v1/models>", name: "hermes" }] }`,
   then set `agents.defaults.model.primary` to `hermes/<model id>` (or per-agent `model`).
   Caveat: the Hermes agent runs its own tools, so OpenClaw would see Hermes as a plain chat model.

Hermes to OpenClaw (OpenClaw as a custom OpenAI endpoint for Hermes):

1. In OpenClaw: `gateway.http.endpoints.chatCompletions.enabled: true` (`docs/gateway/openai-http-api.md:99`).
   Bearer auth uses the existing `gateway.auth.token`. This endpoint grants full operator access; keep it on loopback.
2. In `~/.hermes/config.yaml`: `model: { provider: "custom", base_url: "http://127.0.0.1:18789/v1", default: "openclaw" }`
   with the gateway token as the provider API key (see `cli-config.yaml.example:107` and `:185`).

The OpenClaw `/v1/models` request returned 200 without credentials in a quick probe; this was not examined further.

### Generator corrections (`scripts/gen-team-artifacts.mjs`, `openclawConfig` at line 87)

The generated `brain-stack/agents/profiles/openclaw/*.json` use a custom schema (`ultra-ai/openclaw-agent@1`)
that OpenClaw does not read. Verified-correct values the generator can keep: gateway WS URL
`ws://127.0.0.1:18789` and health URL `http://127.0.0.1:18789/health`. Fields to change or document:

- `gateway.url`: keep, but add `protocol: 4` and `auth: { mode: "token", tokenEnv: "OPENCLAW_GATEWAY_TOKEN" }`
  (never write the token into the file).
- `hermes.url: "http://127.0.0.1:9119"` is the `hermes serve` dashboard/RPC origin; the JSON-RPC endpoint is
  `ws://127.0.0.1:9119/api/ws` (auth: `?token=` from `GET /`). For an OpenAI-style link use a separate
  `hermes.openaiBaseUrl: "http://127.0.0.1:8642/v1"` with `hermes.apiKeyEnv: "API_SERVER_KEY"`.
- Rename the `$comment` from "not yet validated" to "transport and RPC verified 2026-12-10; wiring config not applied".
- `tools.allow/deny`, `readOnly`, `dryRun`, `bindings` are Ultra-AI-only fields; OpenClaw's real config keys are
  `agents.defaults`, `models.providers`, `gateway.auth`, `gateway.http.endpoints`, `plugins.entries`. Treat the
  generated file as an Ultra-AI manifest, not an OpenClaw config, unless a translator is written.

## Update 2026-12-19 (CP-Z15): OpenClaw to Hermes wiring applied and proven

Hermes `api_server` now runs on :8642 (`bash scripts/hermes.sh up`, key in `~/.config/ultra-ai/hermes-api.env`).
Applied to `~/.openclaw/openclaw.json` (backup `openclaw.json.pre-hermes`; `openclaw config validate` passes):

- `models.providers.hermes = { baseUrl: "http://127.0.0.1:8642/v1", api: "openai-completions", apiKey: <API_SERVER_KEY>, models: [{ id: "hermes-agent", contextWindow: 32768, maxTokens: 2048 }], timeoutSeconds: 300 }`
- `agents.defaults.models["hermes/hermes-agent"] = { alias: "hermes" }` (the default primary model stays `ollama/gemma4:latest`).

Round trip through the live OpenClaw gateway (:18789, Node 24):

```text
openclaw infer model run --gateway --json --model hermes/hermes-agent --prompt "Reply with the single word: pong"
-> { "ok": true, "transport": "gateway", "provider": "hermes", "model": "hermes-agent", "outputs": [{ "text": "pong" }] }
```

Hermes answers through OmniRoute to `ollama-local/llama3.2:1b`, so the call costs nothing. The reverse direction
(Hermes using OpenClaw as an endpoint) stays documented and not applied.

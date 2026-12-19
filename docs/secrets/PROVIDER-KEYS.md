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

# Provider key intake

Script: `scripts/secrets/set-provider-key.sh <provider> [--from-stdin]`. The secret is read from stdin (or a silent TTY prompt). It is never accepted as an argument, never echoed, never printed. Files are written with mode 600 and are gitignored (`.gitignore`: `control/config/ultra-core/.env`, `control/config/docker/omniroute/.env`).

```bash
printf '%s' "$MOONSHOT_KEY" | scripts/secrets/set-provider-key.sh kimi --from-stdin
printf '%s' "$TOKEN" | ULTRA_CORE_URL=https://core.example ULTRA_CORE_USER=svc \
  scripts/secrets/set-provider-key.sh ultra-core --from-stdin
```

Passing an argument after the provider other than `--from-stdin` is rejected (tested: `set-provider-key.sh kimi sk-x` -> `error: unknown option`).

## Kimi (Moonshot) via OmniRoute

What the script does:

1. Writes `MOONSHOT_API_KEY` to `control/config/docker/omniroute/.env`.
2. Logs in to the OmniRoute management API with `INITIAL_PASSWORD` from the same file (cookie session), does a read-only `GET /api/providers`, then `POST /api/providers {provider:"moonshot",...}` or `PUT` if a Moonshot connection exists.
3. Runs `docker compose up -d omniroute` in that directory (falls back to `docker restart ultra-ai-omniroute`; `docker.exe` is used if WSL has no `docker`). Only the omniroute container is touched.
4. Verifies `GET /v1/models` and lists `kimi`/`moonshot` ids.

How OmniRoute 3.8.55 expects keys (read from `external/github-forks/OmniRoute/docs/reference/ENVIRONMENT.md` and source):

- Provider id is `moonshot` (`open-sse/config/providers/registry/moonshot`). Preferred setup is Dashboard -> Providers -> Add API Key. Keys are stored encrypted in the SQLite DB and take precedence over env.
- `{PROVIDER_ID}_API_KEY` env is documented as a recognized pattern, but only DeepSeek and NVIDIA are listed, and the doc says other static entries were removed because the runtime no longer reads them. Treat `MOONSHOT_API_KEY` in `.env` as a staging copy. The API registration in step 2 is what makes the provider work.
- The `OMNIROUTE_API_KEY` (inference) gets HTTP 403 on `/api/providers`. Management calls need a dashboard session, hence the login step.

## Ultra-Core

`ULTRA_CORE_URL`, `ULTRA_CORE_USER`, `ULTRA_CORE_TOKEN` go to `control/config/ultra-core/.env`. The bridge (`platform/services/ultra-core-bridge/src/service.ts`) now calls `loadUltraCoreEnv()` at start (`src/ultra-core-env.ts`):

| File key           | Bridge variable                |
| ------------------ | ------------------------------ |
| `ULTRA_CORE_URL`   | `ULTRA_CORE_INGEST_URL`        |
| `ULTRA_CORE_TOKEN` | `UCI_INGEST_TOKEN`             |
| `ULTRA_CORE_USER`  | `ULTRA_CORE_USER` (label only) |

Real environment variables win over the file. Override the file path with `ULTRA_CORE_ENV_FILE`. Restart the bridge after changing it. Tests: `src/ultra-core-env.test.ts` (4 passing).

## Evidence (2026-12, this host)

- OmniRoute (:20128) and core-api (:4000) were up. `GET :4000/omniroute/models` -> `up:true, count:273`.
- Kimi-related ids already listed: `auto/kimi`, `dva/kimi-k3-max|high|low`, `dva/kimi-k2-7`, `cfp/moonshotai/kimi-k2.7-code`, `cfp/moonshotai/kimi-k2.6`. No direct `moonshot/*` models (no key yet).
- core-api does not proxy completions (read-only bridge), so completions were tried directly on OmniRoute `/v1/chat/completions`, `max_tokens: 20`. None of the three no-key routes works here:
  - `auto/kimi` -> 502, Auggie CLI not installed (`auggie login` needed).
  - `cfp/moonshotai/kimi-k2.7-code` -> 503, needs Playwright + Chromium in the OmniRoute container.
  - `dva/kimi-k2-7` -> 503, Devin bridge not configured (`DEVIN_AGENTIC_HOME`).
- Conclusion: no usable free Kimi route today. A Moonshot API key is required.
- The key-write and registration steps were NOT run against the live instance (no key supplied). Verified: `bash -n`, argument rejection, dashboard login + `GET /api/providers` (200, only `ollama-local` registered).

## Owner to do

Supply the Moonshot key (platform.moonshot.ai) and the Ultra-Core URL, user and token via the commands above.

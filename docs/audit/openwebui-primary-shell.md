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

# Open WebUI as the primary Ultra AI shell (CP-M2)

Verified against Open WebUI **0.13.3**, container `ultra-ai-open-webui`, 2026-12-10.

## Architecture

```
browser ──► Open WebUI :8080 (shell, WEBUI_AUTH=false, localhost only)
              │  provider #1  http://host.docker.internal:4000/v1   core-api (OpenAI-compatible)
              │  provider #2  http://host.docker.internal:20128/v1  OmniRoute (currently down)
              │  Tool     ultra_ai_control   ──► core-api control APIs
              │  Pipe     ultra_agent_os     ──► /agent-os/overview, /engines/matrix, /v1/chat/completions
              │  Action   ultra_open_dashboard ► opens the matching Next.js page in the browser
              └  Preset   ultra-control (ultra-ai/auto + the control tool + action)
```

Source files (all under `control/config/docker/open-webui/`):

| File                                       | Role                                                                                     |
| ------------------------------------------ | ---------------------------------------------------------------------------------------- |
| `tools/ultra_ai_control.py`                | Tool `Ultra AI Control` (Valves: `base_url`, `dashboard_url`, `timeout`, `max_rows`)     |
| `functions/ultra_agent_os_pipe.py`         | Pipe `Ultra Agent OS` (model id `ultra_agent_os.agent-os`)                               |
| `functions/ultra_open_dashboard_action.py` | Action `Open in Ultra dashboard` (global)                                                |
| `custom.css`                               | Ultra theme (dark grey + orange), mounted at `/app/backend/open_webui/static/custom.css` |
| `scripts/openwebui-setup.sh`               | Idempotent provisioning through the REST API                                             |

`functions/ultra_ai_tools.py` (legacy, pre-0.13 format) is untouched and unused by the API installer.

## Feature mapping

| Dashboard feature                | In Open WebUI                                                                            |
| -------------------------------- | ---------------------------------------------------------------------------------------- |
| /services engine matrix, restart | `engine_matrix`, `restart_engine` / `start_engine` / `stop_engine` (need `confirm=True`) |
| /skills                          | `list_skills`, `update_skill` (status, tags)                                             |
| /models policy and entries       | `show_model_policy`, `update_model_policy`, `list_model_entries`                         |
| /agent-os routing, overview      | `route_task`; pipe `Ultra Agent OS` status report                                        |
| /hermes teams                    | `list_teams`, `team_guardrails`, `team_dry_run`                                          |
| /brain-stack graph, memory       | `brain_graph_stats`, `read_memory_file`, `show_brain_map` (iframe embed + link)          |
| Chat                             | Provider `ultra-ai/auto`, `ultra-ai/<family>`                                            |
| Deep link                        | Action button `Open in Ultra dashboard`                                                  |

Stays in the Next.js dashboard: the interactive brain map editing, skill and model editors with forms and diffs, Hermes run history, charts, SSO and admin pages. These need multi-pane, stateful UI that chat tool results do not provide. The dashboard already embeds Open WebUI at `/chat`.

## Setup and recovery

```bash
# recreate only the open-webui container
cd control/config/docker && docker compose up -d --force-recreate --no-deps open-webui
# provision (idempotent; creates or updates)
bash scripts/openwebui-setup.sh
```

- Env vars `OPENAI_API_BASE_URLS`, `OPENAI_API_KEYS`, `DEFAULT_MODELS` are in the compose file, but Open WebUI persists config in its DB (`ENABLE_PERSISTENT_CONFIG`), so the setup script is what actually applies them: `POST /openai/config/update`, `POST /api/v1/configs/models`, `/configs/banners`, `/configs/suggestions`. The persisted config also had a third URL (`:8642/v1`, Hermes), which the script keeps.
- Auth with `WEBUI_AUTH=false`: `POST /api/v1/auths/signin` with `{"email":"admin@localhost","password":""}` returns an admin token. For auth-enabled instances set `OWUI_EMAIL`/`OWUI_PASSWORD` or `OWUI_TOKEN`.
- `/openapi.json` is not served (returns the SPA HTML); endpoints were verified from the router source in the container.
- Secrets: provider keys come from env (`ULTRA_PROVIDER_KEY`, `OMNIROUTE_API_KEY`); nothing is written to files.
- Tools directory is mounted read-only at `/opt/ultra-ai/tools` in the container for import tests.

## Verification evidence (2026-12-10)

- `GET /api/version` -> `0.13.3`. `GET /api/models` lists `ultra-ai/auto`, `ultra-ai/{llm,lcm,lam,moe,vlm,slm,mlm,sam}`, `ultra_agent_os.agent-os`, `ultra-control` (14 models). `DEFAULT_MODELS` = `ultra-ai/auto`.
- `POST /api/chat/completions` with `ultra-ai/auto` returned an answer from llama3.2-1b ("Ultra AI is a research organization focused on..."; the 1B model hallucinates, the path works).
- Pipe `ultra_agent_os.agent-os` with "system status?" returned the status report (16 agents, 5 teams, 5/13 engines running, engine table).
- Direct calls in the container (`from ultra_ai_control import Tools`): `engine_matrix`, `list_skills('react')`, `show_model_policy`, `brain_graph_stats` (155 nodes, 87 edges), `list_teams`, `route_task` (llama3.2-1b), `team_dry_run('anymodelbot')`, `read_memory_file`. `restart_engine('ollama')` without confirm returned "Not executed". `show_brain_map` returns an `HTMLResponse` with `Content-Disposition: inline`, which 0.13.3 renders as an embed.
- Re-running `openwebui-setup.sh` reports `updated` for every item (idempotent).
- Screenshot `C:\Users\PC\AppData\Local\Temp\ua-shots\webui.png`: dark grey background (#14161a), card-grey input, Ultra banner, six Ultra suggestions, default model `ultra-ai/auto`.

## Limits and gaps

- core-api's rate-limit hook sets status **429 but still sends the normal payload**. The tool and pipe accept a 429 body that has no `error` key and retry up to 3 times. This is a core-api issue (hook should return or send), outside this task's scope.
- Orange accent is only partly visible: the update toast link and some controls still use Open WebUI's blue, and its primary buttons are white. Set `ENABLE_VERSION_UPDATE_CHECK=false` to remove the update toast.
- Tools must be enabled per chat unless the `Ultra Control` preset is selected; the default model `ultra-ai/auto` has no tools attached.
- Tool calling quality depends on the routed model; llama3.2-1b is weak at it. Not tested end to end through a chat turn with function calling.
- The brain-map iframe loads `http://localhost:3000` in the browser (no `X-Frame-Options` was returned for that page); not visually verified in a chat.
- OmniRoute (:20128) is down, so its models are absent.
- The `Open in Ultra dashboard` action opens a new tab via `window.open`; popup blockers may need an allow.

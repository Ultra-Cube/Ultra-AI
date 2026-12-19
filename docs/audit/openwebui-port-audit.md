<!--
╔══════════════════════════════════════════════════════════════════════════╗
║                                                                          ║
║ ██╗   ██╗ ██╗      ███████╗ ██████╗   █████╗                             ║
║ ██║   ██║ ██╗      ╚══██╔══╝ ██╔══██╗ ██╔══██╗                           ║
║ ██║   ██║ ██║         ███╗   ██████╔╝ ███████║                           ║
║ ╚██╗ ██╔╝ ██║         ██╔╝   ██╔══██╗ ██╔══██║                           ║
║  ╚████╔╝ ███████╗    ███████╗██║  ██║██║  ██║                            ║
║   ╚═══╝  ╚══════╝    ╚══════╝╚═╝  ╚═╝╚═╝  ╚═╝                            ║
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

# Open WebUI port audit (CP-V)

> Audit-first inventory of what CP-M2 already merged into Open WebUI versus
> the Next.js dashboard pages that remain separate. Date: CP-V round,
> 2026-12-10+. Verified against Open WebUI **0.13.3** (`ultra-ai-open-webui`
> container). Detailed runtime evidence lives in
> [openwebui-primary-shell.md](openwebui-primary-shell.md); this file is the
> per-page gap/keep matrix and the decision record for the shell strategy.

## 0. Verdict

**Open WebUI is the chat + agent-control shell; the Next.js dashboard stays
the multi-pane admin shell.** Full port of every dashboard page into chat
tool-calls is rejected: tool results are text/markdown, not stateful
multi-pane UI. The correct end-state is:

- Open WebUI (`:8080`) = primary daily shell: chat, model routing, engine
  control, skills, teams, brain-map embed.
- Next.js (`:3000`) = admin/editor shell for the ~8 pages that need real
  forms, diffs, charts and editors — reachable via the
  `Open in Ultra dashboard` action and sidebar links.
- Long-term option (not decided): an Open WebUI **iframe tab** or a
  dedicated "Ultra panels" page that embeds selected Next.js views inside
  Open WebUI so it can feel like one shell.

## 1. What CP-M2 already merged (inventory)

All sources under `control/config/docker/open-webui/`:

| Artifact         | File(s)                                    | Content                                                                                                                                                                                                                                                               |
| ---------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Control tool     | `tools/ultra_ai_control.py`                | 18 functions: `engine_matrix`, `start/stop/restart_engine`, `list_skills`, `update_skill`, `show/update_model_policy`, `list_model_entries`, `route_task`, `list_teams`, `team_guardrails`, `team_dry_run`, `brain_graph_stats`, `read_memory_file`, `show_brain_map` |
| Agent-OS pipe    | `functions/ultra_agent_os_pipe.py`         | Model `ultra_agent_os.agent-os` → `/agent-os/overview`, `/engines/matrix`, `/v1/chat/completions`                                                                                                                                                                     |
| Deep-link action | `functions/ultra_open_dashboard_action.py` | `Open in Ultra dashboard` → `window.open` to matching Next.js page                                                                                                                                                                                                    |
| Ultra theme      | `custom.css` + `branding/`                 | Dark grey + orange theme; full favicon/logo/splash/manifest set (`logo.png`, `favicon.svg/.ico/.png`, `splash*.png`, `web-app-manifest-*.png`, `apple-touch-icon.png`)                                                                                                |
| Provisioning     | `scripts/openwebui-setup.sh`               | Idempotent: OpenAI providers config, model presets (`ultra-ai/auto`, `ultra-ai/<8 families>`, `ultra-control`), banners, suggestions                                                                                                                                  |
| Legacy           | `functions/ultra_ai_tools.py`              | Pre-0.13 format, unused — candidate for deletion                                                                                                                                                                                                                      |

Providers wired: `http://host.docker.internal:4000/v1` (core-api,
`ultra-ai/*` models), `http://host.docker.internal:20128/v1` (OmniRoute,
**currently down** — rebuild pending), `:8642/v1` (Hermes, persisted in
Open WebUI DB config).

## 2. Page-by-page port matrix (Next.js `platform/frontend/app/`)

| Route                                                   | Purpose                    | Port status    | Notes                                                                                                             |
| ------------------------------------------------------- | -------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------- |
| `/` (root)                                              | Landing                    | ➖ N/A         | Marketing page, not a tool surface                                                                                |
| `/chat`                                                 | Embeds Open WebUI          | ✅ done        | iframe to `:8080`                                                                                                 |
| `/services`                                             | Engine matrix + lifecycle  | 🟡 partial     | Read/control via `engine_matrix` + `start/stop/restart_engine` tools; live status tables stay native              |
| `/skills`                                               | Skill CRUD                 | 🟡 partial     | `list_skills`/`update_skill` cover status+tags; full editor (front-matter, diffs) stays native                    |
| `/models`                                               | Model zoo + policy         | 🟡 partial     | `show/update_model_policy`, `list_model_entries`; catalog editing stays native (Workstream F scope)               |
| `/agent-os`                                             | Routing/overview           | ✅ done        | Pipe `ultra_agent_os.agent-os` + `route_task`                                                                     |
| `/hermes` + `/hermes/agent`                             | Teams, guardrails, dry-run | 🟡 partial     | `list_teams`, `team_guardrails`, `team_dry_run`; run history/charts stay native                                   |
| `/brain-stack`                                          | Graph + memory browser     | 🟡 partial     | `brain_graph_stats`, `read_memory_file`, `show_brain_map` (inline iframe embed); interactive editing stays native |
| `/control-center`                                       | Legacy control UI          | 🔴 superseded  | Dead routers noted in `api-catalogue.md`; keep for reference only                                                 |
| `/gateway`                                              | Gateway admin              | 🔴 keep native | Admin/security surface                                                                                            |
| `/dashboard`                                            | Overview landing           | 🔴 keep native | Multi-widget overview; candidate for Open WebUI iframe later                                                      |
| `/workspace`                                            | Workspace/files            | 🔴 keep native | Stateful file UI                                                                                                  |
| `/studio`                                               | Studio/tools               | 🔴 keep native | Multi-pane                                                                                                        |
| `/automation`                                           | n8n/automation             | 🔴 keep native | Links out to n8n `:5678`; could add Open WebUI link card                                                          |
| `/integrations`                                         | Integration catalog        | 🔴 keep native | Static catalog                                                                                                    |
| `/agents`                                               | Agent pool browser         | 🟡 partial     | Data reachable via teams/skills tools; dedicated browser stays native                                             |
| `/customers`                                            | Customer mgmt              | 🔴 keep native | Business data, auth-gated                                                                                         |
| `/settings`                                             | App settings               | 🔴 keep native | Admin                                                                                                             |
| `/about`, `/rights`, `/login`, `/zeroai`, `/ultra-zone` | Info/auth/theme            | ➖ N/A         | Not tool surfaces                                                                                                 |

**Coverage:** of 15 functional routes, 2 fully ported, 6 partially
(tool-callable but native UI remains the editor), 7 intentionally native,
1 superseded. Nothing functional is _missing_ from Open WebUI that a chat
tool-call could reasonably replace.

## 3. Branding status

- Assets: complete set present (`branding/` — logo, favicons, splash,
  manifest, apple-touch-icon).
- Theme: `custom.css` applies Ultra dark-grey + orange; verified visually
  (screenshot evidence in `openwebui-primary-shell.md`).
- **Remaining gaps:** Open WebUI's own blue still leaks into update toast
  links and some controls; primary buttons render white. Mitigations:
  `ENABLE_VERSION_UPDATE_CHECK=false` removes the update toast; further
  CSS overrides for buttons/links are a small follow-up (map Open WebUI
  CSS vars `--primary` etc. in `custom.css`).
- Sidebar/nav: Open WebUI cannot be re-themed into the Next.js sidebar;
  accept its chrome, or run it inside the `/chat` iframe for the unified
  look.

## 4. Connection wiring

| Backend          | Port     | Status                                           | Wiring                                                                                                                                                  |
| ---------------- | -------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| core-api         | `:4000`  | ✅ running (when stack up)                       | OpenAI-compatible provider `ultra-ai/*`; tool/pipe `base_url`                                                                                           |
| OmniRoute        | `:20128` | 🔴 down — `build:backend` pending (Workstream D) | Second provider; models absent until rebuilt                                                                                                            |
| Hermes serve     | `:9119`  | ✅ running earlier this round                    | Provider `:8642/v1`?? — **verify**: persisted config references `:8642`; Hermes actually listens `:9119`. Mismatch to fix in setup script or Hermes env |
| Hermes dashboard | `:9120`  | ✅ running                                       | Standalone UI; link from `/hermes` page                                                                                                                 |
| Open WebUI       | `:8080`  | ✅ container `ultra-ai-open-webui`               | `WEBUI_AUTH=false`, localhost only                                                                                                                      |

**Action item:** reconcile the Hermes provider URL (`:8642` persisted vs
`:9119` actual) — check `OPENAI_API_BASE_URLS` in compose and the
`:8642` entry origin (may be an old Hermes proxy port).

## 5. 3D + voice embed evaluation

### 3D brain-stack visualisation

Research complete in [brain-stack-viz-projects.md](brain-stack-viz-projects.md)
(CP-N0). Decision inputs:

- **Top pick: Agent Mirror** (`gnufoo/agent-mirror`) — MIT per README
  (⚠ `LICENSE` file 404 — close that gap before shipping), Node-only,
  3d-force-graph, live WebSocket events, ~30-line patch to read
  `/brain-stack/graph?format=force` (new core-api query option, conversion
  `from/to→source/target`, `size→val`).
- Synaptic: rejected for embedding (custom licence).
- Cortex viz: deferred (needs Cortex store).
- Amnis: **unidentified** — no matching project found.
- Knowledge Compiler candidates: 2D only.

Embed path into Open WebUI: `show_brain_map` tool already returns an
`HTMLResponse` iframe embed; the Agent Mirror dashboard (`:3008`) can be
iframed the same way once integrated. Requires `format=force` endpoint
(small core-api change) — schedule under Workstream W/F follow-ups.

### Voice

Open WebUI ships voice natively: browser SpeechRecognition for STT and
Web Speech API / optional faster-whisper + TTS for speech output
(`AUDIO_STT_*`, `AUDIO_TTS_*` envs in compose). Recommendation: **enable
built-in voice first** (zero new deps), evaluate quality; only add
whisper.cpp/TTS sidecars if accuracy is insufficient. No custom voice UI
needed — it is a chat-input feature, not a dashboard page.

## 6. Gaps & recommended next actions

| #   | Gap                                                                         | Effort | Suggested owner phase                              |
| --- | --------------------------------------------------------------------------- | ------ | -------------------------------------------------- |
| V-1 | Hermes provider URL mismatch (`:8642` vs `:9119`)                           | XS     | fix in `openwebui-setup.sh` + compose env          |
| V-2 | Open WebUI blue leaks (buttons, links, toast)                               | S      | extend `custom.css` var overrides                  |
| V-3 | OmniRoute provider down                                                     | M      | Workstream D (`build:backend` + compose up)        |
| V-4 | `ultra_ai_tools.py` legacy file                                             | XS     | delete after confirming unused                     |
| V-5 | `format=force` graph endpoint + Agent Mirror patch                          | M      | after W (routing design)                           |
| V-6 | Voice STT/TTS enable + test                                                 | S      | config-only                                        |
| V-7 | Optional: unified-shell iframe tab embedding `/dashboard` or `/brain-stack` | M      | post-V decision                                    |
| V-8 | core-api 429 hook sends payload with error status                           | S      | core-api fix (already logged in primary-shell doc) |

## 7. Decision record

- **D-V1:** Open WebUI = primary shell for chat + agent ops. Accepted —
  matches owner direction and CP-M2 evidence.
- **D-V2:** Do NOT port stateful editors (skills/models/hermes history)
  into chat tools. Rejected — tool results cannot express forms/diffs.
- **D-V3:** Keep Next.js as admin shell; unify UX via deep-link action +
  optional iframe embeds, not by rebuilding pages inside Open WebUI.
- **D-V4:** 3D visualisation via Agent Mirror behind `format=force`
  endpoint; voice via Open WebUI built-ins. Both deferred to follow-up
  phases (W/F), not blocking CP-V.

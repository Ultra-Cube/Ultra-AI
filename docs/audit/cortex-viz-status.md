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

# Cortex Viz status (:3010)

Result: **working**. The viewer serves the Ultra-AI Brain-Stack graph on http://127.0.0.1:3010.

## What runs

| Part          | Detail                                                                                                                                                                                      |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Viewer        | `cdeust/cortex-viz` @ `efb4159` (`python -m cortex_viz.server.http_standalone --type unified --port 3010`), pid via `external/github-forks/cortex-viz/.ua-runtime/viz.pid`, RSS about 50 MB |
| Engine source | `cdeust/Cortex` @ `54176f1` (used only for its DDL, `get_all_ddl`)                                                                                                                          |
| Store         | Docker container `ultra-ai-cortex-pg` (`pgvector/pgvector:pg16`, 384 MB cap), 127.0.0.1:5434, db `cortex_ultra`, volume `ultra-ai-cortex-pgdata`                                            |
| Sync          | `scripts/cortex-sync.py` reads core-api `:4000/brain-stack/graph` and writes Cortex tables directly (no torch, embeddings NULL)                                                             |
| Launcher      | `bash scripts/cortex-viz.sh install\|up\|down\|status\|sync`                                                                                                                                |

Licence: both cortex-viz and Cortex are MIT (`external/github-forks/cortex-viz/LICENSE`, "Copyright (c) 2026 Clement Deust"). Run as a separate process, not vendored into the tracked tree (`external/github-forks/` is gitignored).

## Ports

| Port | Service                                                      |
| ---- | ------------------------------------------------------------ |
| 3010 | cortex-viz (added to `scripts/port-matrix.sh`, reports `up`) |
| 5434 | cortex Postgres (127.0.0.1 only)                             |

## Evidence (this session)

- `cortex-viz.sh up`: `sync: memories=30 entities=164 relationships=90 memory_entities=30`, then `viz up: http://127.0.0.1:3010`.
- `cortex-viz.sh status`: viz running, `http: 200 on 127.0.0.1:3010`, postgres Up.
- `curl /` returns 200, 57139 bytes, `<title>Cortex — Neural Graph</title>`.
- `curl /api/graph` returns 200, 266567 bytes of JSON nodes (domain and entity nodes). Log: `full graph snapshot persisted: 197 nodes / 224 edges`.
- Postgres row counts: memories 30, entities 164, relationships 90.
- `port-matrix.sh`: `3010 cortex-viz up`.
- No npm install or build was needed. The venv and clones already existed (Python only).

## Limitations

- **No screenshot.** Headless Edge via `ua-shot.ps1` wrote a 0-byte file (and a second attempt with a fresh profile wrote none; Edge reported a pipe-name conflict with a running instance). The UI uses WebGL, which may also fail under swiftshader. View it manually in a browser.
- The ua-shot script needs `powershell -ExecutionPolicy Bypass -File ...` on this host.
- Log warnings: `igraph is required for layout`, communities `degraded`. Layout is computed client-side or skipped. Fix is `pip install hypermnesia-mcp-viz[viz-tile]` into the venv (not done, to keep the install minimal; it may need a C build).
- Memories carry no embeddings, so semantic views that rely on vectors stay empty.
- Data is a snapshot from the last `sync`; rerun `bash scripts/cortex-viz.sh sync` after brain-stack changes. core-api (:4000) must be up for sync.

## Changes in this task

- `scripts/port-matrix.sh`: added `[3010]=cortex-viz`.
- `scripts/dev-stack.sh`: `up` starts cortex-viz when its venv exists (`timeout 240`); `down` stops it.
- `scripts/cortex-viz.sh`, `scripts/cortex-sync.py`: unchanged (worked as written).

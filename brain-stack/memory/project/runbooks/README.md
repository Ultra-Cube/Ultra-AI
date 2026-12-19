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

# Runbooks

## Start the stack (WSL Ubuntu, Node 24)

1. Start Docker Desktop on Windows; wait for containers (n8n, ollama, open-webui, grafana, prometheus) to return.
2. `cd platform/backend/core-api; source ~/.nvm/nvm.sh; nvm use 24; setsid nohup npx tsx src/server.ts > /tmp/core-api.log 2>&1 &`
3. `cd platform/frontend; npm run dev` (port 3000).
4. Verify: `bash scripts/port-matrix.sh` and `curl localhost:4000/health`.

## Restart one engine

`POST :4000/engines/<id>/stop` then `POST :4000/engines/<id>/start` (needs desktop-bridge :19477 online).
Ask the user for confirmation before calling; both are lifecycle operations.

## After `wsl --shutdown`

Repeat "Start the stack". Confirm `free -h` shows about 11Gi (limit from `C:\Users\PC\.wslconfig`).

## Regenerate derived memory

`python3 scripts/gen-project-memory.py` rewrites `components.md`, `timeline.md`, `conflicts.md`,
`idea-index.md`, and `project.graph.json` from repository facts.

## Add or change an agent team

Edit `brain-stack/agents/teams/<id>.yaml`, then `node scripts/gen-team-artifacts.mjs` (CP-C1) to regenerate
Hermes profiles, OpenClaw configs, and n8n workflows. Run the dry-run (CP-C2) before enabling.

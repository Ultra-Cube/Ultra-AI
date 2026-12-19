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

# CP-A — Environment stabilization

Date: 2026-12-09.

## Host and WSL memory

| Check                    | Result                                                    |
| ------------------------ | --------------------------------------------------------- |
| Host physical RAM        | 15.52 GiB (`Win32_ComputerSystem.TotalPhysicalMemory`)    |
| `C:\Users\PC\.wslconfig` | `[wsl2]` `memory=12GB` (already applied)                  |
| `free -h` in WSL         | `Mem: 11Gi total, 9.8Gi free` (was 7.5 GB before the fix) |

The host reports 15.52 GiB, which is the "16 GB" class; 12 GB for WSL leaves
about 3.5 GiB for Windows and Docker Desktop. Keep it at 12 GB unless the host
is upgraded.

## Stack restart after `wsl --shutdown`

1. Docker Desktop was not running; it was started from Windows
   (`Docker Desktop.exe`). Containers with a restart policy came back on their own.
2. core-api started with Node 24: `nvm use 24; npx tsx src/server.ts` (detached with `setsid`).
3. Probe: `bash scripts/port-matrix.sh` (new in this phase).

## Port matrix (after restart)

| Port                     | Service                                    | State                                          |
| ------------------------ | ------------------------------------------ | ---------------------------------------------- |
| 3001                     | grafana                                    | up                                             |
| 4000                     | core-api                                   | up                                             |
| 5678                     | n8n                                        | up                                             |
| 9090                     | prometheus                                 | up                                             |
| 9093                     | alertmanager                               | up                                             |
| 11434                    | ollama                                     | up                                             |
| 18789                    | openclaw                                   | up                                             |
| 3000                     | frontend                                   | down (started on demand)                       |
| 8080                     | open-webui                                 | down (container restart pending Docker engine) |
| 4100, 9119, 19477, 20128 | gateway, hermes, desktop-bridge, omniroute | down                                           |

`GET :4000/health` → `{"status":"ok","service":"@ultra-ai/api"}`.
`GET :4000/engines` → `connected:false, bridge:"offline"` (desktop-bridge :19477 not started),
served by the static-catalog fallback with TCP probes.

## Not resolved here

- Docker CLI is not inside WSL (C-016: owner must enable WSL integration in Docker Desktop).
- OmniRoute (:20128) and Hermes (:9119) stay down; see CP-C1 and `waiting-queue.md`.

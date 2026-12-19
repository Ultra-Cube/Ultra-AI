#!/usr/bin/env bash
# ╔══════════════════════════════════════════════════════════════════════════╗
# ║                                                                          ║
# ║   ██╗   ██╗ ██╗     ███████╗ ██████╗   █████╗            █████╗  ██╗     ║
# ║   ██║   ██║ ██║    ╚══██╔══╝ ██╔══██╗ ██╔══██╗          ██╔══██╗ ██║     ║
# ║   ██║   ██║ ██║       ██║    ██████╔╝ ███████║          ███████║ ██║     ║
# ║  ╚██╗   ██╔╝██║       ██║    ██╔══██║ ██╔══██║          ██╔══██║ ██║     ║
# ║    ╚████╔╝  ███████╗  ██║    ██║  ██║ ██║  ██║          ██║  ██║ ██║     ║
# ║     ╚═══╝   ╚══════╝  ╚═╝    ╚═╝  ╚═╝ ╚═╝  ╚═╝          ╚═╝  ╚═╝ ╚═╝     ║
# ║                                                                          ║
# ║ Project   : Ultra AI — Proprietary AI Platform                           ║
# ║ Developer : Ultra Cube Tech — ucubetech.com                              ║
# ║ Team      : Ultra Zone Team — ultra-zone.ucubetech.com                   ║
# ║ GitHub Org: github.com/Ultra-Cube                                        ║
# ║ Repository: github.com/Ultra-Cube/Ultra-AI                               ║
# ║ Copyright : (c) Ultra Cube Tech — All rights reserved                    ║
# ║ [UCUBETECH-COPYRIGHT]                                                    ║
# ║                                                                          ║
# ╚══════════════════════════════════════════════════════════════════════════╝

# port-matrix.sh — probe the Ultra-AI port matrix (CP-A). Prints "port name state".
# Usage: bash scripts/port-matrix.sh [--json]
set -u
declare -A PORTS=(
  [3000]=frontend [4000]=core-api [4100]=gateway [5678]=n8n [8080]=open-webui
  [11434]=ollama [18789]=openclaw [19477]=desktop-bridge [9090]=prometheus
  [9093]=alertmanager [3001]=grafana [9119]=hermes [20128]=omniroute [3008]=agent-mirror [3010]=cortex-viz
)
json=0; [ "${1:-}" = "--json" ] && json=1
out=()
for p in $(printf '%s\n' "${!PORTS[@]}" | sort -n); do
  if (exec 3<>"/dev/tcp/127.0.0.1/$p") 2>/dev/null; then s=up; else s=down; fi
  if [ $json -eq 1 ]; then out+=("{\"port\":$p,\"name\":\"${PORTS[$p]}\",\"state\":\"$s\"}")
  else printf '%-6s %-16s %s\n' "$p" "${PORTS[$p]}" "$s"; fi
done
[ $json -eq 1 ] && { IFS=,; echo "[${out[*]}]"; }
exit 0

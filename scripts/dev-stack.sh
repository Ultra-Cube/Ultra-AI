#!/usr/bin/env bash
# ╔══════════════════════════════════════════════════════════════════════════╗
# ║                                                                          ║
# ║ ██╗   ██╗ ██╗     ███████╗ ██████╗   █████╗            █████╗  ██╗       ║
# ║ ██║   ██║ ██║    ╚══██╔══╝ ██╔══██╗ ██╔══██╗          ██╔══██╗ ██║       ║
# ║ ██║   ██║ ██║       ██║    ██████╔╝ ███████║          ███████║ ██║       ║
# ║ ╚██╗   ██╔╝██║       ██║    ██╔══██║ ██╔══██║          ██╔══██║ ██║      ║
# ║  ╚████╔╝  ███████╗  ██║    ██║  ██║ ██║  ██║          ██║  ██║ ██║       ║
# ║   ╚═══╝   ╚══════╝  ╚═╝    ╚═╝  ╚═╝ ╚═╝  ╚═╝          ╚═╝  ╚═╝ ╚═╝       ║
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

# dev-stack.sh — start, stop, or check the Ultra-AI dev services inside WSL (CP-A).
# Usage: bash scripts/dev-stack.sh [up|down|status]
# Detached with setsid so the services survive the calling shell. Logs: /tmp/ua-*.log
# Docker containers (n8n, ollama, open-webui, grafana, ...) are managed by Docker Desktop.
set -u
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
# shellcheck disable=SC1090
source "$HOME/.nvm/nvm.sh" && nvm use 24 >/dev/null

up_port() { (exec 3<>"/dev/tcp/127.0.0.1/$1") 2>/dev/null; }
wait_port() { for _ in $(seq 1 "${2:-60}"); do up_port "$1" && return 0; sleep 1; done; return 1; }

start_hermes() {
  up_port 9119 && { echo "hermes already up"; return; }
  [ -x "$HOME/.local/bin/hermes" ] || { echo "hermes binary not found"; return; }
  setsid nohup "$HOME/.local/bin/hermes" serve --port 9119 --host 127.0.0.1 --skip-build \
    > /tmp/ua-hermes.log 2>&1 < /dev/null &
  wait_port 9119 30 && echo "hermes up" || echo "hermes failed (see /tmp/ua-hermes.log)"
}
start_api() {
  up_port 4000 && { echo "core-api already up"; return; }
  (cd "$ROOT/platform/backend/core-api" && setsid nohup npx tsx src/server.ts \
    > /tmp/ua-core-api.log 2>&1 < /dev/null &)
  wait_port 4000 60 && echo "core-api up" || echo "core-api failed (see /tmp/ua-core-api.log)"
}
start_gateway() {
  # API gateway defaults to :20129 (src/server.ts); the port matrix expects :4100.
  up_port 4100 && { echo "gateway already up"; return; }
  (cd "$ROOT/platform/api/gateway" && GATEWAY_PORT=4100 setsid nohup npx tsx src/server.ts \
    > /tmp/ua-gateway.log 2>&1 < /dev/null &)
  wait_port 4100 40 && echo "gateway up" || echo "gateway failed (see /tmp/ua-gateway.log)"
}
start_bridge() {
  # desktop-bridge (:19477) runs engine lifecycle RPC for the dashboard controls.
  up_port 19477 && { echo "desktop-bridge already up"; return; }
  (cd "$ROOT/platform/devtools/desktop-bridge" && setsid nohup npx tsx src/index.ts \
    > /tmp/ua-bridge.log 2>&1 < /dev/null &)
  wait_port 19477 40 && echo "desktop-bridge up" || echo "desktop-bridge failed (see /tmp/ua-bridge.log)"
}
start_frontend() {
  up_port 3000 && { echo "frontend already up"; return; }
  (cd "$ROOT/platform/frontend" && setsid nohup npx next dev -p 3000 \
    > /tmp/ua-frontend.log 2>&1 < /dev/null &)
  wait_port 3000 60 && echo "frontend up" || echo "frontend failed (see /tmp/ua-frontend.log)"
}

# After `wsl --shutdown`, Docker Desktop keeps containers "Up" but their WSL port
# forwarding can break (connection refused). Restart only the containers whose
# published port does not answer.
heal_docker() {
  local D
  # /usr/bin/docker can be Docker Desktop's "not available in this distro" stub (C-016),
  # so only use it when it actually answers; otherwise call docker.exe on Windows.
  D="docker"
  docker version >/dev/null 2>&1 || D="/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe"
  "$D" version >/dev/null 2>&1 || { echo "docker engine not reachable; start Docker Desktop"; return; }
  local pair c p
  for pair in ultra-ai-n8n:5678 hermes-grafana:3001 hermes-prometheus:9090 \
              hermes-alertmanager:9093 ultra-ai-open-webui:8080 ultra-ai-ollama:11434; do
    c="${pair%%:*}"; p="${pair##*:}"
    curl -s -m3 -o /dev/null "http://127.0.0.1:$p/" && continue
    "$D" inspect "$c" >/dev/null 2>&1 || continue
    echo "restarting $c (port $p not answering)"
    "$D" restart "$c" >/dev/null 2>&1 || "$D" start "$c" >/dev/null 2>&1
  done
}

case "${1:-status}" in
  up)
    heal_docker; start_hermes; start_bridge; start_api; start_gateway; start_frontend
    # Agent Mirror (Brain-Stack Live tab) is optional: start it only if installed.
    [ -d "$ROOT/external/github-forks/agent-mirror/node_modules" ] && bash "$ROOT/scripts/agent-mirror.sh" up
    # Cortex Viz (:3010) is optional: start it only if its venv exists.
    [ -x "$ROOT/external/github-forks/cortex-viz/.venv/bin/python" ] && timeout 240 bash "$ROOT/scripts/cortex-viz.sh" up
    sleep 5 ;;
  down)
    pkill -f 'tsx src/server.ts' 2>/dev/null
    pkill -f 'next dev -p 3000' 2>/dev/null
    pkill -f 'hermes serve' 2>/dev/null
    bash "$ROOT/scripts/agent-mirror.sh" down >/dev/null 2>&1
    bash "$ROOT/scripts/cortex-viz.sh" down >/dev/null 2>&1
    # The bridge runs as `tsx src/index.ts` (relative path), so stop it by port.
    bpid=$(ss -ltnp 2>/dev/null | grep ':19477 ' | grep -oE 'pid=[0-9]+' | head -1 | cut -d= -f2)
    [ -n "$bpid" ] && kill "$bpid" 2>/dev/null
    echo "stopped core-api, gateway (via 'tsx src/server.ts' pkill), frontend, hermes, desktop-bridge, agent-mirror" ;;
  status) ;;
  *) echo "usage: $0 [up|down|status]"; exit 2 ;;
esac
bash "$ROOT/scripts/port-matrix.sh"

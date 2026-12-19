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

# OmniRoute (C-002) docker wrapper. Prebuilt image only; never builds.
# Usage: scripts/omniroute.sh up|down|status|logs
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIR="$ROOT/control/config/docker/omniroute"
cd "$DIR"

health() {
  local code
  code=$(curl -s -m 5 -o /dev/null -w '%{http_code}' http://127.0.0.1:20128/api/health || true)
  echo "health  http://127.0.0.1:20128/api/health -> ${code:-000}"
  if [ -f .env ] && grep -q '^OMNIROUTE_API_KEY=' .env; then
    local key
    key=$(grep '^OMNIROUTE_API_KEY=' .env | cut -d= -f2-)
    code=$(curl -s -m 8 -o /dev/null -w '%{http_code}' -H "Authorization: Bearer $key" http://127.0.0.1:20128/v1/models || true)
    echo "models  http://127.0.0.1:20128/v1/models (api key) -> ${code:-000}"
  fi
}

case "${1:-status}" in
  up)
    [ -f .env ] || { echo "missing $DIR/.env (copy .env.example and fill random values)"; exit 1; }
    avail=$(free -m | awk '/^Mem:/{print $7}')
    [ "$avail" -ge 3072 ] || { echo "only ${avail} MB available, need 3072"; exit 1; }
    docker compose up -d
    for _ in $(seq 1 30); do curl -sf -m 3 http://127.0.0.1:20128/api/health >/dev/null && break; sleep 3; done
    health ;;
  down) docker compose down ;;
  status)
    docker ps -a --filter name=ultra-ai-omniroute --format '{{.Names}}  {{.Status}}'
    docker stats --no-stream ultra-ai-omniroute 2>/dev/null || true
    health ;;
  logs) shift || true; docker compose logs --tail "${1:-100}" -f ;;
  *) echo "usage: $0 up|down|status|logs"; exit 2 ;;
esac

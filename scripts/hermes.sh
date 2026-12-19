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

# Ultra-AI: run Hermes Agent surfaces detached. Usage: scripts/hermes.sh up|down|status
#   :9119 hermes serve (JSON-RPC backend)   :9120 hermes dashboard (web UI)
#   :8642 gateway run with ONLY the api_server platform enabled via env (no ~/.hermes change)
# Never sends prompts. Hermes' configured model is a paid cloud model.
set -u
export PATH="/home/pc/.local/bin:$PATH"
KEY_FILE="${HERMES_API_ENV:-/home/pc/.config/ultra-ai/hermes-api.env}"
HOST="${HERMES_BIND_HOST:-127.0.0.1}"
LOGDIR=/tmp

ensure_key() {
  if [ ! -s "$KEY_FILE" ]; then
    mkdir -p "$(dirname "$KEY_FILE")"
    umask 077
    printf 'API_SERVER_KEY=%s\n' "$(openssl rand -hex 32)" > "$KEY_FILE"
  fi
  chmod 600 "$KEY_FILE"
  # shellcheck disable=SC1090
  . "$KEY_FILE"
}

port_up() { ss -ltn 2>/dev/null | grep -q "[:.]$1 "; }

start_one() { # name port logfile cmd...
  local name=$1 port=$2 log=$3; shift 3
  if port_up "$port"; then echo "$name: already listening on :$port"; return; fi
  setsid nohup "$@" >"$log" 2>&1 < /dev/null &
  echo "$name: starting (log $log)"
}

health() { # name url [auth]
  local code
  if [ -n "${3:-}" ]; then
    code=$(curl -s -o /tmp/.hermes-h.out -w '%{http_code}' -m 5 -H "Authorization: Bearer $3" "$2")
  else
    code=$(curl -s -o /tmp/.hermes-h.out -w '%{http_code}' -m 5 "$2")
  fi
  echo "$1 $2 -> HTTP $code $(head -c 160 /tmp/.hermes-h.out | tr '\n' ' ')"
  rm -f /tmp/.hermes-h.out
}

cmd_up() {
  ensure_key
  start_one serve 9119 $LOGDIR/ua-hermes-serve.log hermes serve --port 9119 --host 127.0.0.1 --skip-build
  start_one dashboard 9120 $LOGDIR/ua-hermes-dashboard.log hermes dashboard --isolated --port 9120 --host "$HOST" --skip-build --no-open
  start_one api_server 8642 $LOGDIR/ua-hermes-api.log \
    env API_SERVER_ENABLED=true API_SERVER_KEY="$API_SERVER_KEY" API_SERVER_HOST="$HOST" API_SERVER_PORT=8642 \
    hermes gateway run --replace
  sleep 8
  cmd_status
}

cmd_down() {
  local p
  for p in 'hermes serve --port 9119' 'hermes dashboard --isolated --port 9120' 'hermes gateway run'; do
    pkill -f "$p" 2>/dev/null && echo "stopped: $p" || echo "not running: $p"
  done
  # python launcher cmdline contains the args too; make sure listeners are gone
  sleep 1
}

cmd_status() {
  ensure_key
  health serve "http://127.0.0.1:9119/api/health"
  health dashboard "http://127.0.0.1:9120/api/health"
  health api_server "http://127.0.0.1:8642/v1/models" "$API_SERVER_KEY"
}

case "${1:-status}" in
  up) cmd_up ;;
  down) cmd_down ;;
  status) cmd_status ;;
  *) echo "usage: $0 up|down|status" >&2; exit 2 ;;
esac

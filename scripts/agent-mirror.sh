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

# agent-mirror.sh — run gnufoo/agent-mirror (3D live Brain-Stack view) via our launcher.
# Usage: bash scripts/agent-mirror.sh [up|down|status]
# Env: PORT (3008), CORE_API_URL (http://127.0.0.1:4000), POLL_MS (10000), FRAME_ANCESTORS
# Log: /tmp/ua-agent-mirror.log. Clone lives in external/github-forks/agent-mirror (gitignored).
set -u
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIR="$ROOT/external/github-forks/agent-mirror"
PORT="${PORT:-3008}"
LOG=/tmp/ua-agent-mirror.log
# shellcheck disable=SC1090
source "$HOME/.nvm/nvm.sh" && nvm use 24 >/dev/null
up_port() { (exec 3<>"/dev/tcp/127.0.0.1/$1") 2>/dev/null; }
wait_port() { for _ in $(seq 1 "${2:-30}"); do up_port "$1" && return 0; sleep 1; done; return 1; }
# Audited upstream commit (docs/audit/agent-mirror-integration.md). Upstream has no
# LICENSE file (README: MIT, package.json: ISC), so it stays connect-only in a
# gitignored clone; the launcher is tracked in control/config/agent-mirror/.
SHA=4f28b921d8c52c40b6734bd7a770c3ecef9fa74f
LAUNCHER_SRC="$ROOT/control/config/agent-mirror/ultra-ai-launcher.js"

case "${1:-status}" in
  install)
    if [ ! -d "$DIR/.git" ]; then
      git clone --quiet https://github.com/gnufoo/agent-mirror "$DIR" || exit 1
    fi
    git -C "$DIR" fetch --quiet origin && git -C "$DIR" checkout --quiet "$SHA" || exit 1
    # Local copies of the browser libraries (both MIT) so the page needs no CDN.
    (cd "$DIR" && npm install --no-audit --no-fund three@0.160.0 3d-force-graph@1.73.4 ws@^8.20.0) || exit 1
    cp "$LAUNCHER_SRC" "$DIR/ultra-ai-launcher.js"
    echo "agent-mirror installed at $SHA"
    ;;
  up)
    [ -f "$LAUNCHER_SRC" ] && [ -d "$DIR" ] && cp "$LAUNCHER_SRC" "$DIR/ultra-ai-launcher.js"
    [ -f "$DIR/ultra-ai-launcher.js" ] || { echo "agent-mirror not installed: $DIR (see docs/audit/agent-mirror-integration.md)"; exit 1; }
    up_port "$PORT" && { echo "agent-mirror already up on :$PORT"; exit 0; }
    (cd "$DIR" && PORT="$PORT" setsid nohup node ultra-ai-launcher.js > "$LOG" 2>&1 < /dev/null &)
    wait_port "$PORT" 30 && echo "agent-mirror up on http://127.0.0.1:$PORT" || { echo "agent-mirror failed (see $LOG)"; exit 1; }
    ;;
  down)
    pkill -f 'node ultra-ai-launcher.js' 2>/dev/null && echo "agent-mirror stopped" || echo "agent-mirror not running"
    ;;
  status)
    if up_port "$PORT"; then
      echo "agent-mirror: UP on :$PORT"
      curl -s -m3 "http://127.0.0.1:$PORT/api/ua-status"; echo
    else
      echo "agent-mirror: DOWN"
    fi
    ;;
  *) echo "usage: $0 install|up|down|status"; exit 2 ;;
esac

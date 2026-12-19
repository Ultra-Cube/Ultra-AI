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

# Cortex Viz (cdeust/cortex-viz, MIT) launcher for Ultra-AI Brain-Stack.
#   scripts/cortex-viz.sh install|up|down|status|sync
# Runs from WSL. Viz on 127.0.0.1:3010; a dedicated pgvector Postgres on
# 127.0.0.1:5434 (container ultra-ai-cortex-pg, database cortex_ultra).
# Nothing here modifies upstream code. See docs/audit/cortex-viz-integration.md.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FORKS="$ROOT/external/github-forks"
CORTEX_DIR="$FORKS/cortex"
VIZ_DIR="$FORKS/cortex-viz"
VENV="$VIZ_DIR/.venv"
RUNTIME="$VIZ_DIR/.ua-runtime"          # sandbox HOME: keeps the viz away from the real ~/.claude
PIDFILE="$RUNTIME/viz.pid"
PASSFILE="$RUNTIME/pg.pass"
LOG="${CORTEX_VIZ_LOG:-/tmp/ua-cortex-viz.log}"

CORTEX_SHA="54176f1e71e7b5d8011836bd4306739c65675b1c"
VIZ_SHA="efb415909e2853a157b161a6eabcec6b32a2dd47"

PORT="${CORTEX_VIZ_PORT:-3010}"
PG_PORT="${CORTEX_PG_PORT:-5434}"
PG_NAME="ultra-ai-cortex-pg"
PG_IMAGE="pgvector/pgvector:pg16"
PG_DB="cortex_ultra"
PG_USER="cortex"

pin() { # pin <dir> <url> <sha>
  local dir="$1" url="$2" sha="$3"
  if [ ! -d "$dir/.git" ]; then git clone --quiet "$url" "$dir"; fi
  if [ "$(git -C "$dir" rev-parse HEAD)" != "$sha" ]; then
    git -C "$dir" fetch --quiet --depth 1 origin "$sha" 2>/dev/null || git -C "$dir" fetch --quiet --unshallow origin
    git -C "$dir" checkout --quiet "$sha"
  fi
}

pg_url() { echo "postgresql://$PG_USER:$(cat "$PASSFILE")@127.0.0.1:$PG_PORT/$PG_DB"; }

mem_ok() {
  local avail
  avail=$(awk '/MemAvailable/ {printf "%d", $2/1024}' /proc/meminfo)
  if [ "$avail" -lt 2048 ]; then echo "refusing: only ${avail} MB available (< 2048)" >&2; return 1; fi
}

cmd_install() {
  mem_ok
  mkdir -p "$FORKS" "$RUNTIME"
  pin "$CORTEX_DIR" https://github.com/cdeust/Cortex.git "$CORTEX_SHA"
  pin "$VIZ_DIR" https://github.com/cdeust/cortex-viz.git "$VIZ_SHA"
  [ -x "$VENV/bin/python" ] || python3 -m venv "$VENV"
  "$VENV/bin/pip" install -q --upgrade pip
  "$VENV/bin/pip" install -q -e "$VIZ_DIR"     # no torch: viz needs fastmcp, numpy, psycopg, pgvector
  [ -s "$PASSFILE" ] || { umask 077; head -c 24 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' | head -c 24 > "$PASSFILE"; }
  docker pull -q "$PG_IMAGE" >/dev/null
  echo "install ok: cortex@$CORTEX_SHA viz@$VIZ_SHA"
}

pg_up() {
  [ -s "$PASSFILE" ] || { echo "run install first" >&2; return 1; }
  if ! docker ps -a --format '{{.Names}}' | grep -qx "$PG_NAME"; then
    docker run -d --name "$PG_NAME" --memory 384m --restart unless-stopped \
      -e POSTGRES_USER="$PG_USER" -e POSTGRES_PASSWORD="$(cat "$PASSFILE")" -e POSTGRES_DB="$PG_DB" \
      -p "127.0.0.1:$PG_PORT:5432" -v ultra-ai-cortex-pgdata:/var/lib/postgresql/data \
      "$PG_IMAGE" >/dev/null
  else
    docker start "$PG_NAME" >/dev/null
  fi
  for _ in $(seq 1 40); do
    # -h 127.0.0.1: the first-boot init server listens on the socket only
    docker exec "$PG_NAME" psql -h 127.0.0.1 -U "$PG_USER" -d "$PG_DB" -Atc 'select 1' >/dev/null 2>&1 && return 0
    sleep 1
  done
  echo "postgres did not become ready" >&2; return 1
}

cmd_sync() {
  local migrate=""
  local has
  has=$(docker exec "$PG_NAME" psql -h 127.0.0.1 -U "$PG_USER" -d "$PG_DB" -Atc "select to_regclass('public.memories') is not null")
  [ "$has" = "t" ] || migrate="--migrate"
  CORTEX_ULTRA_DATABASE_URL="$(pg_url)" CORTEX_SRC="$CORTEX_DIR" "$VENV/bin/python" "$ROOT/scripts/cortex-sync.py" $migrate
}

viz_pid() { [ -f "$PIDFILE" ] && kill -0 "$(cat "$PIDFILE")" 2>/dev/null && cat "$PIDFILE" || true; }

cmd_up() {
  mem_ok
  [ -x "$VENV/bin/python" ] || cmd_install
  pg_up
  cmd_sync
  if [ -n "$(viz_pid)" ]; then echo "viz already running (pid $(viz_pid))"; return 0; fi
  mkdir -p "$RUNTIME/home"
  cd "$VIZ_DIR"
  HOME="$RUNTIME/home" DATABASE_URL="$(pg_url)" CORTEX_IDLE_TIMEOUT=315360000 \
  PYTHONUNBUFFERED=1 \
    setsid nohup "$VENV/bin/python" -m cortex_viz.server.http_standalone --type unified --port "$PORT" \
    > "$LOG" 2>&1 < /dev/null &
  echo $! > "$PIDFILE"
  for _ in $(seq 1 30); do
    curl -fs -o /dev/null "http://127.0.0.1:$PORT/" && { echo "viz up: http://127.0.0.1:$PORT (pid $(cat "$PIDFILE"), log $LOG)"; return 0; }
    sleep 1
  done
  echo "viz did not answer on :$PORT; see $LOG" >&2; return 1
}

cmd_down() {
  local p; p="$(viz_pid)"
  if [ -n "$p" ]; then kill "$p" 2>/dev/null || true; sleep 1; kill -9 "$p" 2>/dev/null || true; fi
  rm -f "$PIDFILE"
  docker stop "$PG_NAME" >/dev/null 2>&1 || true
  echo "down: viz stopped, $PG_NAME stopped (volume ultra-ai-cortex-pgdata kept)"
}

cmd_status() {
  local p; p="$(viz_pid)"
  if [ -n "$p" ]; then
    echo "viz:      running pid $p, RSS $(awk '/VmRSS/ {printf "%d MB", $2/1024}' /proc/"$p"/status)"
  else echo "viz:      stopped"; fi
  echo "http:     $(curl -s -o /dev/null -w '%{http_code}' -m 3 "http://127.0.0.1:$PORT/" || true) on 127.0.0.1:$PORT"
  echo "postgres: $(docker ps --filter "name=^$PG_NAME$" --format '{{.Status}}' | grep . || echo stopped) (127.0.0.1:$PG_PORT/$PG_DB)"
  echo "pinned:   cortex $(git -C "$CORTEX_DIR" rev-parse --short HEAD 2>/dev/null || echo -), viz $(git -C "$VIZ_DIR" rev-parse --short HEAD 2>/dev/null || echo -)"
}

case "${1:-}" in
  install) cmd_install ;;
  up) cmd_up ;;
  down) cmd_down ;;
  status) cmd_status ;;
  sync) pg_up; cmd_sync ;;
  *) echo "usage: $0 install|up|down|status|sync" >&2; exit 2 ;;
esac

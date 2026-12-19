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

# verify-all.sh — P6.3 re-run verification (no turbo, no full builds).
# Runs, one after another: port matrix, generator checks, skills check,
# core-api jest, agent-teams jest, DCS node --test, frontend tsc, core-api tsc.
# Prints a summary table; exit 1 when any step fails.
# Usage: bash scripts/verify-all.sh [--skip-jest]   (run inside WSL, repo root)
set -u
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 1
# shellcheck disable=SC1090
source ~/.nvm/nvm.sh >/dev/null 2>&1 && nvm use 24 >/dev/null 2>&1
SKIP_JEST=0
[ "${1:-}" = "--skip-jest" ] && SKIP_JEST=1

LOG_DIR="$(mktemp -d /tmp/ua-verify.XXXXXX)"
NAMES=(); RESULTS=(); SECS=(); NOTES=()

run_step() { # name, timeout-seconds, command...
  local name="$1" to="$2"; shift 2
  local log="$LOG_DIR/${#NAMES[@]}.log" t0 rc
  t0=$(date +%s)
  echo ">> $name"
  timeout "$to" bash -c "$*" >"$log" 2>&1
  rc=$?
  NAMES+=("$name"); SECS+=("$(( $(date +%s) - t0 ))")
  if [ $rc -eq 0 ]; then RESULTS+=("PASS"); else RESULTS+=("FAIL($rc)"); tail -15 "$log" | sed 's/^/     /'; fi
  NOTES+=("$(grep -E 'Tests:|tests [0-9]+|# pass|^# fail|checked [0-9]+|error\(s\)|Found [0-9]+ error|up$' "$log" | tail -3 | tr '\n' ' ' | cut -c1-90)")
}

# 1. port matrix: core ports must answer
run_step "port matrix (core :3000 :4000 :8080 :11434)" 90 \
  'out=$(bash scripts/port-matrix.sh); echo "$out"; echo "$out" | grep -c " up" | sed "s/^/up: /"; for p in 3000 4000 8080 11434; do echo "$out" | grep -E "^$p +" | grep -q " up" || { echo "port $p down"; exit 1; }; done'
# 2. generators
run_step "gen-team-artifacts --check" 120 'node scripts/gen-team-artifacts.mjs --check'
run_step "gen-capability-map --check" 120 'node scripts/gen-capability-map.mjs --check'
# 3. skills
run_step "check-skills (brain-stack/skills)" 60 'node scripts/check-skills.mjs'
if [ "$SKIP_JEST" -eq 0 ]; then
  # 4. core-api jest
  run_step "core-api jest" 900 'cd platform/backend/core-api && npx jest --config jest.config.cjs 2>&1 | tail -40; exit ${PIPESTATUS[0]}'
  # 5. agent-teams jest
  run_step "agent-teams jest" 300 'cd platform/services/agent-teams && npx jest --config jest.config.cjs 2>&1 | tail -30; exit ${PIPESTATUS[0]}'
fi
# 6. DCS node --test
run_step "DCS node --test" 120 'cd control/directory-control-systems && npm test 2>&1 | tail -20; exit ${PIPESTATUS[0]}'
# 7. type checks
run_step "frontend tsc --noEmit" 600 'cd platform/frontend && npx tsc --noEmit'
run_step "core-api tsc --noEmit" 600 'cd platform/backend/core-api && npx tsc --noEmit'

echo
echo "| Step | Result | Seconds | Detail |"
echo "| --- | --- | --- | --- |"
FAILED=0
for i in "${!NAMES[@]}"; do
  echo "| ${NAMES[$i]} | ${RESULTS[$i]} | ${SECS[$i]} | ${NOTES[$i]} |"
  case "${RESULTS[$i]}" in FAIL*) FAILED=$((FAILED + 1));; esac
done
echo
echo "date: $(date -u +%Y-%m-%dT%H:%M:%SZ)  commit: $(git rev-parse --short HEAD 2>/dev/null)  node: $(node -v)  logs: $LOG_DIR"
echo "failed steps: $FAILED"
[ "$FAILED" -eq 0 ]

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

# n8n-import-workflows.sh — import platform/services/n8n-workflows/*.json into the
# ultra-ai-n8n container (CP-C1 / AT-06) and publish (activate) them (AT activation).
# Needs Docker Desktop; uses docker.exe from WSL when the docker CLI is not installed in the
# distro (C-016). Set N8N_ACTIVATE=0 to import only (workflows stay inactive).
# Activation is safe without paid inference: team workflows take the guardrails dry-run path
# while the team status is not 'active' (dryRunDefault), and no step here calls a model.
set -eu
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../platform/services/n8n-workflows" && pwd)"
DOCKER="$(command -v docker || true)"
[ -n "$DOCKER" ] || DOCKER="/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe"
C="${N8N_CONTAINER:-ultra-ai-n8n}"
"$DOCKER" exec "$C" rm -rf /tmp/ultra-wf
"$DOCKER" exec "$C" mkdir -p /tmp/ultra-wf
for f in "$DIR"/*.json; do "$DOCKER" cp "$f" "$C:/tmp/ultra-wf/$(basename "$f")"; done
"$DOCKER" exec "$C" n8n import:workflow --separate --input=/tmp/ultra-wf 2>&1 | grep -v 'license SDK'
echo "--- workflows in n8n"
"$DOCKER" exec "$C" n8n list:workflow 2>&1 | grep -v 'license SDK'

if [ "${N8N_ACTIVATE:-1}" = "1" ]; then
  echo "--- publishing (activating) workflows"
  for f in "$DIR"/*.json; do
    id="$(basename "$f" .json)"
    "$DOCKER" exec "$C" n8n publish:workflow --id="$id" 2>&1 | grep -v 'license SDK' || true
  done
  echo "--- restarting $C so triggers register"
  "$DOCKER" restart "$C" >/dev/null
  for _ in $(seq 1 30); do
    "$DOCKER" exec "$C" n8n list:workflow >/dev/null 2>&1 && break
    sleep 2
  done
  echo "--- active workflows"
  "$DOCKER" exec "$C" n8n list:workflow --active=true 2>&1 | grep -v 'license SDK'
fi

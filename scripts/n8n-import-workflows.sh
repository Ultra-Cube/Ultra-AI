#!/usr/bin/env bash
# n8n-import-workflows.sh — import platform/services/n8n-workflows/*.json into the
# ultra-ai-n8n container (CP-C1 / AT-06). Needs Docker Desktop; uses docker.exe from WSL
# when the docker CLI is not installed in the distro (C-016). Workflows stay inactive.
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

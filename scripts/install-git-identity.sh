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

# Install Ultra-AI git identity: hooks path + canonical author identity.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

chmod +x .githooks/prepare-commit-msg .githooks/commit-msg .husky/prepare-commit-msg .husky/commit-msg 2>/dev/null || true

# Husky owns core.hooksPath (.husky/_) when installed — our .husky/* shims
# delegate to .githooks/, so attribution works without touching hooksPath.
# Only set .githooks when Husky is not managing hooks.
CURRENT_HOOKS="$(git config core.hooksPath || true)"
if [ "$CURRENT_HOOKS" = ".husky/_" ] || [ -d .husky/_ ]; then
  echo "core.hooksPath kept at '$CURRENT_HOOKS' (Husky active; .husky shims delegate to .githooks/)"
else
  git config core.hooksPath .githooks
  echo "core.hooksPath = .githooks"
fi

# Canonical primary author (from .github/commit-identities.yml)
IDENT=.github/commit-identities.yml
NAME="$(grep -m1 'name:' "$IDENT" | sed -E 's/.*name:[[:space:]]*"?([^"[:space:]]+)"?.*/\1/')"
EMAIL="$(grep -m1 'email:' "$IDENT" | sed -E 's/.*email:[[:space:]]*"?([^"[:space:]]+)"?.*/\1/')"
[ -n "$NAME" ] && [ -n "$EMAIL" ] || { echo "commit-identities.yml parse failed"; exit 1; }

git config user.name "$NAME"
git config user.email "$EMAIL"
git config commit.template "$(pwd)/.gitmessage"

echo "Ultra-AI git identity installed:"
echo "  hooksPath      = $(git config core.hooksPath)"
echo "  user.name      = $NAME"
echo "  user.email     = $EMAIL"
echo "  commit.template= .gitmessage"

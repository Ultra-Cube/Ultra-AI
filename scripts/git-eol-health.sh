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

# git-eol-health.sh — detect (and with --fix, repair) files that a Windows-side tool
# rewrote with CRLF although the committed blob is LF. Such files show up as thousands
# of "modified" entries in Windows Git / the editor while their content is unchanged.
# Usage: bash scripts/git-eol-health.sh [--fix]
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
# *.ps1 are CRLF on purpose (.gitattributes eol=crlf) and are skipped.
mapfile -t files < <(git ls-files --eol | grep -v 'eol=crlf' \
  | awk '$1=="i/lf" && ($2=="w/crlf" || $2=="w/mixed")' | sed -E 's/^[^\t]*\t//')
echo "files with CRLF in the worktree but LF in git: ${#files[@]}"
[ "${#files[@]}" -eq 0 ] && exit 0
printf '  %s\n' "${files[@]:0:10}"
if [ "${1:-}" != "--fix" ]; then echo "run with --fix to restore LF"; exit 1; fi
fixed=0
for f in "${files[@]}"; do
  [ -f "$f" ] && [ ! -L "$f" ] || continue
  sed -i 's/\r$//' "$f"
  fixed=$((fixed + 1))
done
git add -u >/dev/null 2>&1 || true          # refresh cached stat data (no content change)
git status >/dev/null 2>&1 || true
echo "restored LF in $fixed files; git status entries now: $(git status --porcelain | wc -l)"

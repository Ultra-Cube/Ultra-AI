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

# cpf-live.sh — live evidence for CP-F against a running core-api (:4000).
cd "$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)" || exit 1
source "$HOME/.nvm/nvm.sh" && nvm use 24 >/dev/null
echo "== tsc model-zoo"; (cd platform/backend/model-zoo && npx tsc --noEmit 2>&1 | tail -5; echo "rc=${PIPESTATUS[0]}")
echo "== model entries by tier"
curl -s -m20 localhost:4000/models/entries | python3 -c '
import sys, json
d = json.load(sys.stdin)
print("total", d["total"], "families", len({e["family"] for e in d["entries"]}))
for e in d["entries"]:
    print(f'"'"'{e["family"]:4} {e["id"]:18} {e["tier"]:5} {e["runtime"]:6} available={e["available"]} enabled={e["enabled"]} {e.get("requiresEnv") or e.get("ollamaTag") or ""}'"'"')
'
echo "== model-router node against live data"; node scripts/verify-model-router.mjs
echo "== eight required skills (T-19)"
curl -s -m60 "localhost:4000/skills?source=brain-stack&q=ai-engineering" | python3 -c '
import sys, json
d = json.load(sys.stdin)
need = ["rag","agents","llmops","evals","fine-tuning","guardrails","ai-agent","agentic-ai"]
have = {s["id"].split("/")[-1]: s for s in d["skills"] if s["id"].startswith("brain-stack:ai-engineering/")}
for n in need:
    s = have.get(n)
    print(f"{n:12} {'"'"'registered'"'"' if s else '"'"'MISSING'"'"'} icon={s and s.get('"'"'icon'"'"')} color={s and s.get('"'"'color'"'"')} status={s and s['"'"'status'"'"']}")
print("all eight present:", all(n in have for n in need))
'
echo "== n8n import"; bash scripts/n8n-import-workflows.sh 2>&1 | tail -12

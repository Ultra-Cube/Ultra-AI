#!/usr/bin/env python3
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

"""CP-C2 / AT-09: write docs/audit/agent-teams-evidence.md from the live core-api.

Calls GET /hermes/teams, GET /hermes/teams/:id/guardrails and
POST /hermes/teams/:id/dry-run for every team and renders the transcripts.
Usage: python3 scripts/gen-agent-teams-evidence.py [api-base]
"""
import json
import sys
import urllib.request
from datetime import date
from pathlib import Path

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:4000"
OUT = Path(__file__).resolve().parent.parent / "docs" / "audit" / "agent-teams-evidence.md"


def call(path, method="GET"):
    req = urllib.request.Request(BASE + path, method=method, data=b"{}" if method == "POST" else None,
                                 headers={"content-type": "application/json"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.load(r)


def main():
    teams = call("/hermes/teams")["teams"]
    lines = [
        "# Agent teams evidence (AT-06, AT-08, AT-09)",
        "",
        f"Generated {date.today().isoformat()} by `scripts/gen-agent-teams-evidence.py` against `{BASE}`.",
        "Dry-run transcripts are simulations: no workflow is executed and no external app is called.",
        "",
        "## Summary",
        "",
        "| Team | Trigger | n8n workflow | Runs/hour | Read-only | Steps allowed | Steps blocked |",
        "|---|---|---|---|---|---|---|",
    ]
    details = []
    for t in teams:
        g = call(f"/hermes/teams/{t['id']}/guardrails")["guardrails"]
        tr = call(f"/hermes/teams/{t['id']}/dry-run", "POST")["transcript"]
        lines.append(
            f"| {t['displayName']} | {t['trigger']} | `{t['n8nWorkflow']}` | {g['rateLimit']['maxRunsPerHour']} | "
            f"{'yes' if g['readOnly'] else 'no'} | {tr['allowed']} | {tr['blocked']} |"
        )
        block = [f"### {t['displayName']} (`{t['id']}`)", "",
                 f"Members: {', '.join(t['members'])}. Memory scope: {g['memoryScope']}. "
                 f"Tools: {', '.join(g['allowList']['tools'])}.", "",
                 "| # | Actor | Action | Result | Rule | Note |", "|---|---|---|---|---|---|"]
        for s in tr["steps"]:
            block.append(f"| {s['n']} | {s['actor']} | {s['action']} | {'allow' if s['allowed'] else 'BLOCK'} | `{s['rule']}` | {s['note']} |")
        details.append("\n".join(block))
    lines += ["", "## Transcripts", ""] + [d + "\n" for d in details]
    lines += [
        "## Artifacts per team",
        "",
        "| Item | Location | Source |",
        "|---|---|---|",
        "| Hermes profiles (AT-04) | `brain-stack/agents/profiles/hermes/<id>.yaml` | `scripts/gen-team-artifacts.mjs` |",
        "| OpenClaw configs (AT-05) | `brain-stack/agents/profiles/openclaw/<id>.json` | same generator; schema not yet validated against OpenClaw |",
        "| n8n workflows (AT-06) | `platform/services/n8n-workflows/*.json` (6 files) | same generator; imported into the `ultra-ai-n8n` container, inactive |",
        "| Guardrails (AT-08) | `platform/services/agent-teams/src/guardrails.ts` | derived from team YAML `policies` |",
        "| Interop spike (AT-01) | `docs/spikes/at-01-hermes-openclaw-interop.md` | live probes |",
        "",
    ]
    OUT.write_text("\n".join(lines), encoding="utf-8")
    print(f"wrote {OUT} ({len(teams)} teams)")


if __name__ == "__main__":
    main()

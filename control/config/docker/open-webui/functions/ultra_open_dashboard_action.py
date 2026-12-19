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

"""
title: Open in Ultra dashboard
author: Ultra Cube Tech
version: 1.0.0
description: Adds a message button that opens the Ultra AI dashboard page matching the conversation topic (skills, models, Hermes, services, brain map, Agent OS).
"""

import json
from typing import Optional

from pydantic import BaseModel, Field

# First match wins. Keys are lowercase substrings of the message text.
PAGES = [
    (("brain", "memory", "graph", "map"), "/brain-stack?tab=map"),
    (("skill",), "/skills"),
    (("model", "policy", "route", "routing"), "/models"),
    (("hermes", "team", "guardrail", "dry-run"), "/hermes"),
    (("engine", "service", "restart", "docker", "n8n", "ollama"), "/services"),
    (("agent",), "/agent-os"),
]


class Action:
    class Valves(BaseModel):
        dashboard_url: str = Field(
            default="http://localhost:3000",
            description="Ultra AI dashboard URL as seen from the user's browser.",
        )
        default_page: str = Field(default="/agent-os", description="Page used when no topic matches.")

    def __init__(self):
        self.valves = self.Valves()

    def _target(self, text: str) -> str:
        t = text.lower()
        for keys, page in PAGES:
            if any(k in t for k in keys):
                return page
        return self.valves.default_page

    async def action(
        self,
        body: dict,
        __user__: Optional[dict] = None,
        __event_emitter__=None,
        __event_call__=None,
    ) -> Optional[dict]:
        msgs = body.get("messages") or []
        text = " ".join(str(m.get("content", ""))[:2000] for m in msgs[-3:])
        url = self.valves.dashboard_url.rstrip("/") + self._target(text)
        if __event_emitter__:
            await __event_emitter__(
                {"type": "notification", "data": {"type": "info", "content": f"Opening {url}"}}
            )
        if __event_call__:
            await __event_call__(
                {"type": "execute", "data": {"code": f"window.open({json.dumps(url)}, '_blank', 'noopener');"}}
            )
        return None

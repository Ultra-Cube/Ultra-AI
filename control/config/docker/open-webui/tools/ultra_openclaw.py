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
title: Ultra AI OpenClaw
author: Ultra Cube Tech
author_url: https://ucubetech.com
version: 0.1.0
license: Proprietary
description: Read-only view of the OpenClaw gateway from chat - gateway health, the supervisor's engine record and the Hermes side of the OpenClaw-Hermes wiring. Changes nothing.
requirements: requests
"""
import json

import requests
from pydantic import BaseModel, Field


class Tools:
    class Valves(BaseModel):
        openclaw_url: str = Field(
            default="http://host.docker.internal:18789",
            description="OpenClaw gateway HTTP base URL, as reachable from the Open WebUI container.",
        )
        hermes_url: str = Field(
            default="http://host.docker.internal:9119",
            description="Hermes backend base URL (for the wiring check).",
        )
        base_url: str = Field(
            default="http://host.docker.internal:4000",
            description="Ultra AI core-api base URL.",
        )
        timeout: int = Field(default=8, description="HTTP timeout in seconds.")

    def __init__(self):
        self.valves = self.Valves()

    def _get(self, url: str) -> tuple:
        """Return (json_or_None, error_or_None)."""
        try:
            r = requests.get(url, timeout=self.valves.timeout)
        except Exception as e:  # network error
            return None, f"unreachable: {e}"
        try:
            data = r.json()
        except Exception:
            data = {"raw": r.text[:300]}
        if r.status_code >= 400:
            return None, f"HTTP {r.status_code}: {str(data)[:200]}"
        return data, None

    @staticmethod
    def _fmt(obj) -> str:
        return "```json\n" + json.dumps(obj, indent=2, ensure_ascii=False)[:1500] + "\n```"

    def openclaw_health(self) -> str:
        """Check the OpenClaw gateway health endpoint (GET /health)."""
        d, err = self._get(self.valves.openclaw_url.rstrip("/") + "/health")
        if err:
            return f"OpenClaw gateway {err} (url `{self.valves.openclaw_url}`)."
        return "OpenClaw gateway reachable.\n\n" + self._fmt(d)

    def openclaw_engine_record(self) -> str:
        """Show the engine supervisor's record for OpenClaw (state, port, operations) from core-api."""
        d, err = self._get(self.valves.base_url.rstrip("/") + "/engines/matrix")
        if err:
            return f"core-api {err}"
        rows = [e for e in d.get("engines", []) if e.get("id") == "openclaw"]
        if not rows:
            return "No `openclaw` entry in the engine matrix."
        return self._fmt(rows[0])

    def openclaw_hermes_wiring(self) -> str:
        """Report health of both ends of the OpenClaw-Hermes wiring side by side. Read-only."""
        oc, oc_err = self._get(self.valves.openclaw_url.rstrip("/") + "/health")
        hm, hm_err = self._get(self.valves.hermes_url.rstrip("/") + "/api/health")
        lines = [
            "| Side | URL | Result |",
            "| --- | --- | --- |",
            f"| OpenClaw gateway | {self.valves.openclaw_url}/health | {oc_err or json.dumps(oc)} |",
            f"| Hermes backend | {self.valves.hermes_url}/api/health | {hm_err or json.dumps(hm)} |",
        ]
        lines.append(
            "\nConfig-based wiring is documented in `docs/spikes/at-01-hermes-openclaw-interop.md`; "
            "it is not applied automatically."
        )
        return "\n".join(lines)

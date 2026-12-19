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

"""ultra-state: read-only Hermes tool that exposes Ultra AI platform state (B2.3).

One tool, ``ultra_state(section)``. Every section is a GET against core-api, so the
plugin cannot start, stop or edit anything. Standard library only.

Install (not done automatically):
    ln -s "$PWD/brain-stack/agents/plugins/hermes/ultra-state" ~/.hermes/plugins/ultra-state
    hermes plugins enable ultra-state
Config: ULTRA_CORE_API_URL (default http://127.0.0.1:4000), ULTRA_CORE_API_TIMEOUT (seconds, default 10).
"""
from __future__ import annotations

import json
import logging
import os
import urllib.error
import urllib.request
from typing import Any

logger = logging.getLogger(__name__)

# section -> core-api path. Keep in sync with docs/api-catalogue.md.
SECTIONS: dict[str, str] = {
    "engines": "/engines/matrix",
    "agent_os": "/agent-os/overview",
    "teams": "/hermes/teams",
    "capabilities": "/capabilities",
    "model_policy": "/models/policy",
    "apps": "/apps",
    "dcs": "/dcs",
    "health": "/health",
}

SCHEMA: dict[str, Any] = {
    "name": "ultra_state",
    "description": (
        "Read Ultra AI platform state from core-api (read-only). Sections: "
        + ", ".join(SECTIONS)
        + "."
    ),
    "parameters": {
        "type": "object",
        "properties": {
            "section": {
                "type": "string",
                "enum": list(SECTIONS),
                "description": "Which part of the platform state to read.",
            }
        },
        "required": ["section"],
        "additionalProperties": False,
    },
}

_MAX_CHARS = 8000


def _base_url() -> str:
    return os.environ.get("ULTRA_CORE_API_URL", "http://127.0.0.1:4000").rstrip("/")


def _timeout() -> float:
    try:
        return float(os.environ.get("ULTRA_CORE_API_TIMEOUT", "10"))
    except ValueError:
        return 10.0


def fetch_section(section: str) -> dict[str, Any]:
    """Return ``{"ok": True, "section", "data"}`` or ``{"ok": False, "error"}``."""
    path = SECTIONS.get(section)
    if path is None:
        return {"ok": False, "error": f"unknown section {section!r}; use one of {sorted(SECTIONS)}"}
    url = _base_url() + path
    try:
        req = urllib.request.Request(url, headers={"Accept": "application/json"}, method="GET")
        with urllib.request.urlopen(req, timeout=_timeout()) as resp:  # noqa: S310 - fixed http(s) base
            raw = resp.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as exc:
        return {"ok": False, "error": f"GET {path} -> HTTP {exc.code}"}
    except (urllib.error.URLError, TimeoutError, OSError) as exc:
        return {"ok": False, "error": f"core-api unreachable at {_base_url()}: {exc}"}
    try:
        data: Any = json.loads(raw)
    except ValueError:
        data = {"raw": raw[:500]}
    return {"ok": True, "section": section, "data": data}


def handle_ultra_state(args: dict[str, Any], **_kw: Any) -> str:
    result = fetch_section(str((args or {}).get("section", "")))
    text = json.dumps(result, ensure_ascii=False)
    if len(text) > _MAX_CHARS:
        text = json.dumps(
            {"ok": result.get("ok", False), "truncated": True, "text": text[:_MAX_CHARS]},
            ensure_ascii=False,
        )
    return text


def register(ctx: Any) -> None:
    ctx.register_tool(
        name="ultra_state",
        toolset="ultra",
        schema=SCHEMA,
        handler=handle_ultra_state,
        emoji="🧊",
    )

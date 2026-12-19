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
title: Ultra Agent OS
author: Ultra Cube Tech
version: 1.0.0
description: Custom model that reports Ultra AI system state (Agent OS overview + engine matrix) and routes all other chat to the Ultra AI provider (ultra-ai/auto).
requirements: requests
"""

import json
import re
from typing import Generator, Iterator, Union

import requests
from pydantic import BaseModel, Field

STATUS_RE = re.compile(
    r"\b(status|state|health|healthy|overview|report|engines?|services?|running|what'?s up|system)\b", re.I
)


class Pipe:
    class Valves(BaseModel):
        base_url: str = Field(default="http://host.docker.internal:4000", description="core-api base URL.")
        route_model: str = Field(default="ultra-ai/auto", description="Model id used for non-status chat.")
        timeout: int = Field(default=120, description="HTTP timeout in seconds.")

    def __init__(self):
        self.valves = self.Valves()

    def pipes(self):
        return [{"id": "agent-os", "name": "Ultra Agent OS"}]

    def _get(self, path: str):
        try:
            r = requests.get(self.valves.base_url.rstrip("/") + path, timeout=15)
            # core-api's rate-limit hook answers 429 but still sends the payload; accept that.
            if r.status_code >= 400 and r.status_code != 429:
                return None, f"{path}: HTTP {r.status_code}"
            d = r.json()
            if r.status_code == 429 and isinstance(d, dict) and "error" in d:
                return None, f"{path}: rate limited"
            return d, None
        except Exception as e:
            return None, f"{path}: {e}"

    def _report(self) -> str:
        ov, e1 = self._get("/agent-os/overview")
        mx, e2 = self._get("/engines/matrix")
        lines = ["## Ultra AI system status", ""]
        if ov:
            m = ov.get("models", {})
            lines += [
                f"- Agents: **{ov.get('agents', {}).get('total')}**; Hermes teams: **{ov.get('teams', {}).get('total')}**",
                f"- Models: **{m.get('available')}** available of {m.get('entries')} entries, "
                f"{m.get('families')} families, local-first: {m.get('localFirst')}",
                f"- Engines: **{ov.get('engines', {}).get('running')}/{ov.get('engines', {}).get('total')}** running, "
                f"{ov.get('engines', {}).get('controllable')} controllable",
            ]
        else:
            lines.append(f"- Agent OS overview unavailable ({e1})")
        if mx:
            lines += ["", "| Engine | State | Port | Healthy |", "| --- | --- | --- | --- |"]
            for e in mx.get("engines", []):
                lines.append(f"| {e.get('id')} | {e.get('state')} | {e.get('port', '')} | {e.get('healthOk')} |")
            if not mx.get("connected"):
                lines.append(f"\nSupervisor bridge: `{mx.get('bridge')}` (lifecycle actions limited).")
        else:
            lines.append(f"\nEngine matrix unavailable ({e2})")
        lines.append("\nUse the **Ultra AI Control** tool to restart engines, edit skills or the model policy.")
        return "\n".join(lines)

    def pipe(self, body: dict, __user__: dict = None) -> Union[str, Generator, Iterator]:
        msgs = body.get("messages") or []
        last = next((m for m in reversed(msgs) if m.get("role") == "user"), None)
        text = last.get("content", "") if last else ""
        if isinstance(text, list):  # multimodal content parts
            text = " ".join(p.get("text", "") for p in text if isinstance(p, dict))
        if STATUS_RE.search(text) and len(text) < 300:
            return self._report()

        payload = {
            "model": self.valves.route_model,
            "messages": msgs,
            "stream": bool(body.get("stream", False)),
        }
        for k in ("temperature", "max_tokens", "top_p"):
            if k in body:
                payload[k] = body[k]
        url = self.valves.base_url.rstrip("/") + "/v1/chat/completions"
        try:
            r = requests.post(url, json=payload, stream=payload["stream"], timeout=self.valves.timeout)
            if r.status_code >= 400 and r.status_code != 429:
                return f"Ultra AI provider error HTTP {r.status_code}: {r.text[:300]}"
            if not payload["stream"]:
                return r.json()["choices"][0]["message"]["content"]
            return self._stream(r)
        except Exception as e:
            return f"Ultra AI provider unreachable: {e}"

    def _stream(self, r) -> Generator:
        for raw in r.iter_lines():
            if not raw:
                continue
            line = raw.decode("utf-8", "replace")
            if not line.startswith("data:"):
                continue
            data = line[5:].strip()
            if data == "[DONE]":
                break
            try:
                delta = json.loads(data)["choices"][0].get("delta", {}).get("content")
            except Exception:
                continue
            if delta:
                yield delta

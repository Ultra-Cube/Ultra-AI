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
title: Ultra AI Control
author: Ultra Cube Tech
author_url: https://ucubetech.com
version: 1.0.0
license: Proprietary
description: Operate the Ultra AI control plane from chat - engines, skills, model policy, Hermes teams, Agent OS routing and the brain-stack map. Lifecycle actions require confirm=True.
requirements: requests
"""

import json
import time
from typing import Optional
from urllib.parse import quote

import requests
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field


def _cell(v) -> str:
    if v is None:
        return ""
    if isinstance(v, (list, tuple)):
        v = ", ".join(str(x) for x in v)
    s = str(v).replace("|", "\\|").replace("\n", " ")
    return s if len(s) <= 120 else s[:117] + "..."


def _table(rows: list, cols: list) -> str:
    """Render dict rows as a markdown table. cols = [(key, header), ...]."""
    if not rows:
        return "_No rows._"
    head = "| " + " | ".join(h for _, h in cols) + " |"
    sep = "| " + " | ".join("---" for _ in cols) + " |"
    body = ["| " + " | ".join(_cell(r.get(k)) for k, _ in cols) + " |" for r in rows]
    return "\n".join([head, sep, *body])


class Tools:
    class Valves(BaseModel):
        base_url: str = Field(
            default="http://host.docker.internal:4000",
            description="Ultra AI core-api base URL, as reachable from the Open WebUI container.",
        )
        dashboard_url: str = Field(
            default="http://localhost:3000",
            description="Ultra AI dashboard URL, as reachable from the user's browser.",
        )
        timeout: int = Field(default=15, description="HTTP timeout in seconds.")
        max_rows: int = Field(default=25, description="Maximum rows in returned tables.")

    def __init__(self):
        self.valves = self.Valves()

    # ------------------------------------------------------------------ http
    def _req(self, method: str, path: str, body: Optional[dict] = None):
        url = self.valves.base_url.rstrip("/") + path
        for attempt in range(3):
            try:
                r = requests.request(method, url, json=body, timeout=self.valves.timeout)
            except Exception as e:  # network error
                return None, f"core-api unreachable at {self.valves.base_url}: {e}"
            if r.status_code != 429 or attempt == 2:
                break
            time.sleep(1.5 * (attempt + 1))
        try:
            data = r.json()
        except Exception:
            data = {"raw": r.text[:500]}
        # core-api's rate-limit hook sets status 429 but still lets the route answer with its
        # normal payload. Accept such a body; only an explicit {"error": ...} is a failure.
        if r.status_code == 429 and isinstance(data, dict) and "error" not in data:
            return data, None
        if r.status_code >= 400:
            msg = data.get("error") if isinstance(data, dict) else None
            return None, f"{method} {path} -> HTTP {r.status_code}: {msg or data}"
        return data, None

    # --------------------------------------------------------------- engines
    def engine_matrix(self) -> str:
        """Show every Ultra AI engine (Ollama, Hermes, n8n, OmniRoute, ...) with state, port and available operations."""
        d, err = self._req("GET", "/engines/matrix")
        if err:
            return err
        s = d.get("summary", {})
        rows = [
            {**e, "ops": e.get("operations")} for e in d.get("engines", [])
        ][: self.valves.max_rows]
        head = (
            f"**Engines**: {s.get('running', '?')}/{s.get('total', '?')} running, "
            f"{s.get('controllable', '?')} controllable. Supervisor bridge: `{d.get('bridge')}`.\n\n"
        )
        return head + _table(
            rows,
            [("id", "Engine"), ("category", "Category"), ("port", "Port"), ("state", "State"),
             ("healthOk", "Healthy"), ("type", "Type"), ("ops", "Operations")],
        )

    def restart_engine(self, engine_id: str, confirm: bool = False) -> str:
        """Restart an engine. Changes running services, so it only runs when confirm is true.

        :param engine_id: Engine id from engine_matrix, e.g. "ollama" or "hermes".
        :param confirm: Must be true to actually restart. Ask the user before setting it.
        """
        return self._lifecycle("restart", engine_id, confirm)

    def start_engine(self, engine_id: str, confirm: bool = False) -> str:
        """Start a stopped engine. Only runs when confirm is true.

        :param engine_id: Engine id from engine_matrix.
        :param confirm: Must be true to actually start.
        """
        return self._lifecycle("start", engine_id, confirm)

    def stop_engine(self, engine_id: str, confirm: bool = False) -> str:
        """Stop a running engine. Only runs when confirm is true.

        :param engine_id: Engine id from engine_matrix.
        :param confirm: Must be true to actually stop.
        """
        return self._lifecycle("stop", engine_id, confirm)

    def _lifecycle(self, action: str, engine_id: str, confirm: bool) -> str:
        if confirm is not True:
            return (
                f"Not executed. `{action}` on engine `{engine_id}` changes a running service. "
                f"Ask the user to confirm, then call again with confirm=True."
            )
        d, err = self._req("POST", f"/engines/{quote(engine_id, safe='')}/{action}")
        if err:
            return err
        return f"`{action}` on `{engine_id}` accepted.\n\n```json\n{json.dumps(d, indent=2)[:1200]}\n```"

    # ---------------------------------------------------------------- skills
    def list_skills(self, query: str = "", source: str = "", status: str = "") -> str:
        """List or search Ultra AI skills.

        :param query: Free-text search over name, id, description and tags.
        :param source: Optional source filter: agent, brain-stack or devin.
        :param status: Optional status filter.
        """
        qs = "&".join(
            f"{k}={quote(v)}" for k, v in (("q", query), ("source", source), ("status", status)) if v
        )
        d, err = self._req("GET", "/skills" + (f"?{qs}" if qs else ""))
        if err:
            return err
        c = d.get("counts", {})
        rows = d.get("skills", [])[: self.valves.max_rows]
        head = (
            f"**Skills**: {d.get('total', len(rows))} match (catalog total {c.get('total', '?')}; "
            f"showing {len(rows)}).\n\n"
        )
        return head + _table(
            rows,
            [("id", "Id"), ("source", "Source"), ("status", "Status"), ("tags", "Tags"), ("description", "Description")],
        )

    def update_skill(self, skill_id: str, status: str = "", tags: str = "") -> str:
        """Update a skill's status and/or tags.

        :param skill_id: Full skill id from list_skills, e.g. "brain-stack:ai-engineering/ai-agent".
        :param status: New status (for example active or disabled). Leave empty to keep.
        :param tags: Comma-separated tags that replace the current tags. Leave empty to keep.
        """
        body: dict = {}
        if status:
            body["status"] = status
        if tags:
            body["tags"] = [t.strip() for t in tags.split(",") if t.strip()]
        if not body:
            return "Nothing to update: give status and/or tags."
        d, err = self._req("PUT", "/skills/" + quote(skill_id, safe="/:"), body)
        if err:
            return err
        sk = d.get("skill", d)
        return f"Updated `{skill_id}`: status=`{sk.get('status')}`, tags={sk.get('tags')}."

    # ---------------------------------------------------------------- models
    def show_model_policy(self) -> str:
        """Show the model routing policy (default family, local-first, research-only blocking, rules)."""
        d, err = self._req("GET", "/models/policy")
        if err:
            return err
        p = d.get("policy", {})
        out = (
            f"| Setting | Value |\n| --- | --- |\n"
            f"| defaultFamily | {p.get('defaultFamily')} |\n"
            f"| localFirst | {p.get('localFirst')} |\n"
            f"| blockResearchOnly | {p.get('blockResearchOnly')} |\n"
            f"| rules | {len(p.get('rules', []))} |"
        )
        if p.get("rules"):
            out += "\n\n```json\n" + json.dumps(p["rules"], indent=2)[:1500] + "\n```"
        return out

    def update_model_policy(
        self,
        default_family: str = "",
        local_first: Optional[bool] = None,
        block_research_only: Optional[bool] = None,
    ) -> str:
        """Change the model routing policy. Unset arguments keep their current value; rules are preserved.

        :param default_family: Default model family, e.g. llm, slm, vlm.
        :param local_first: Prefer local models when true.
        :param block_research_only: Block research-only models when true.
        """
        cur, err = self._req("GET", "/models/policy")
        if err:
            return err
        p = dict(cur.get("policy", {}))
        if default_family:
            p["defaultFamily"] = default_family
        if local_first is not None:
            p["localFirst"] = bool(local_first)
        if block_research_only is not None:
            p["blockResearchOnly"] = bool(block_research_only)
        d, err = self._req("PUT", "/models/policy", p)
        if err:
            return err
        return "Policy updated.\n\n" + self.show_model_policy()

    def list_model_entries(self, family: str = "") -> str:
        """List registered models with availability, tier and runtime.

        :param family: Optional family filter, e.g. llm, slm, vlm.
        """
        d, err = self._req("GET", "/models/entries" + (f"?family={quote(family)}" if family else ""))
        if err:
            return err
        rows = d.get("entries", [])[: self.valves.max_rows]
        return f"**Models**: {d.get('total', len(rows))} registered.\n\n" + _table(
            rows,
            [("id", "Id"), ("family", "Family"), ("provider", "Provider"), ("tier", "Tier"),
             ("runtime", "Runtime"), ("available", "Available"), ("enabled", "Enabled")],
        )

    def route_task(
        self,
        task: str,
        domain: str = "",
        data_class: str = "public",
        log: bool = True,
    ) -> str:
        """Route a task through the brain-stack router (core-api /route).

        Returns the skill domain, intent, complexity band, environment and the
        model family/candidate the router picked, plus the decision id for
        explain_route.

        :param task: Task description (up to 2000 chars).
        :param domain: Optional domain hint, e.g. development, qa, design.
        :param data_class: Data sensitivity: public, internal or confidential.
        :param log: Append the decision to the route ledger (default true).
        """
        body: dict = {
            "task": task[:2000],
            "dataClass": data_class or "public",
            "log": bool(log),
        }
        if domain:
            body["domain"] = domain
        d, err = self._req("POST", "/route", body)
        if err:
            return err
        cls = d.get("classification", {})
        comp = d.get("complexity", {})
        env = d.get("environment", {})
        m = d.get("model_req", {})
        sub = d.get("subagent", {})
        lines = [
            f"**Route decision** `{d.get('id', '?')}` — `{d.get('request_preview', '')}`",
            "",
            f"- domain: `{cls.get('domain')}` / intent: `{cls.get('intent')}` "
            f"(confidence {cls.get('confidence')})",
            f"- skills: {_cell(cls.get('skills')) or 'none'}",
            f"- complexity: `{comp.get('score')}` → band `{comp.get('band')}` "
            f"(max skills {comp.get('max_skills')}, subagents {'yes' if comp.get('subagent_allowed') else 'no'})",
            f"- environment: `{env.get('name')}` (token budget {env.get('token_budget') or 'unbounded'})",
            f"- model: tier `{m.get('tier')}`, family `{m.get('family')}`, "
            f"candidate `{m.get('candidate_id') or 'none'}` — {m.get('reason')}",
            f"- subagent: `{sub.get('allowed')}` profiles {_cell(sub.get('suggested_profiles')) or 'none'}",
        ]
        if d.get("needs_llm_fallback"):
            lines.append("- ⚠ classifier confidence < 0.6 — LLM fallback advised")
        lines.append("")
        lines.append("**Rationale**")
        lines.extend(f"- {r}" for r in d.get("rationale", [])[:8])
        lines.append(f"\nUse `explain_route` with id `{d.get('id')}` for the stored decision.")
        return "\n".join(lines)

    def explain_route(self, decision_id: str) -> str:
        """Fetch a stored brain-stack route decision by id.

        :param decision_id: Decision id returned by route_task, e.g. rt-2026-12-16T12-28-06-437Z-b7fd15be.
        """
        d, err = self._req("GET", "/route/" + quote(decision_id, safe=''))
        if err:
            return err
        dec = d.get("decision", d)
        return "```json\n" + json.dumps(dec, indent=2, ensure_ascii=False)[:3000] + "\n```"

    # ----------------------------------------------------------------- teams
    def list_teams(self) -> str:
        """List Hermes agent teams with role, status, engine and trigger."""
        d, err = self._req("GET", "/hermes/teams")
        if err:
            return err
        return _table(
            d.get("teams", []),
            [("id", "Id"), ("role", "Role"), ("status", "Status"), ("engine", "Engine"), ("trigger", "Trigger")],
        )

    def team_guardrails(self, team_id: str) -> str:
        """Show the derived guardrails of a Hermes team.

        :param team_id: Team id from list_teams, e.g. anymodelbot.
        """
        d, err = self._req("GET", f"/hermes/teams/{quote(team_id, safe='')}/guardrails")
        if err:
            return err
        g = d.get("guardrails")
        body = json.dumps(g, indent=2, ensure_ascii=False)[:2500]
        return f"**{d.get('teamId')}** ({d.get('status')}) guardrails:\n\n```json\n{body}\n```"

    def team_dry_run(self, team_id: str) -> str:
        """Run a side-effect-free dry run of a Hermes team and show the step transcript.

        :param team_id: Team id from list_teams.
        """
        d, err = self._req("POST", f"/hermes/teams/{quote(team_id, safe='')}/dry-run")
        if err:
            return err
        t = d.get("transcript", {})
        steps = t.get("steps", []) if isinstance(t, dict) else []
        if not steps:
            return "```json\n" + json.dumps(t, indent=2)[:2000] + "\n```"
        return _table(steps[: self.valves.max_rows], [(k, k) for k in list(steps[0].keys())[:6]])

    # ----------------------------------------------------------- brain-stack
    def brain_graph_stats(self) -> str:
        """Summarise the brain-stack graph: node and edge counts by type."""
        d, err = self._req("GET", "/brain-stack/graph")
        if err:
            return err
        st = d.get("stats", {})
        rows = [{"type": k, "nodes": v} for k, v in st.get("byType", {}).items()]
        return (
            f"**Brain graph**: {st.get('nodes', len(d.get('nodes', [])))} nodes, "
            f"{st.get('edges', len(d.get('edges', [])))} edges.\n\n" + _table(rows, [("type", "Type"), ("nodes", "Nodes")])
        )

    def read_memory_file(self, path: str) -> str:
        """Read a brain-stack memory file (relative path, e.g. project/architecture.md).

        :param path: Path relative to brain-stack/memory.
        """
        d, err = self._req("GET", f"/brain-stack/memory-file?path={quote(path)}")
        if err:
            return err
        text = d.get("text", d.get("content", json.dumps(d)))
        note = " (truncated)" if d.get("truncated") or len(str(text)) > 6000 else ""
        return f"**{d.get('path', path)}** ({d.get('bytes', '?')} bytes){note}\n\n{str(text)[:6000]}"

    def show_brain_map(self):
        """Show the interactive brain-stack map inside the chat (falls back to a link)."""
        url = self.valves.dashboard_url.rstrip("/") + "/brain-stack?tab=map"
        html = (
            '<div style="font-family:system-ui;background:#14161a;color:#e8eaf0;padding:8px">'
            f'<iframe src="{url}" style="width:100%;height:560px;border:1px solid rgba(255,255,255,.08);'
            'border-radius:8px;background:#14161a" loading="lazy"></iframe>'
            f'<p style="margin:6px 0 0"><a style="color:#f97316" href="{url}" target="_blank" '
            'rel="noopener">Open the brain map in the Ultra dashboard</a></p></div>'
        )
        ctx = f"The brain map is displayed to the user. Direct link: {url}"
        return HTMLResponse(content=html, headers={"Content-Disposition": "inline"}), ctx

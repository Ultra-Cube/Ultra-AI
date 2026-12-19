<!--
╔══════════════════════════════════════════════════════════════════════════╗
║                                                                          ║
║   ██╗   ██╗ ██╗     ███████╗ ██████╗   █████╗            █████╗  ██╗     ║
║   ██║   ██║ ██║    ╚══██╔══╝ ██╔══██╗ ██╔══██╗          ██╔══██╗ ██║     ║
║   ██║   ██║ ██║       ██║    ██████╔╝ ███████║          ███████║ ██║     ║
║  ╚██╗   ██╔╝██║       ██║    ██╔══██║ ██╔══██║          ██╔══██║ ██║     ║
║    ╚████╔╝  ███████╗  ██║    ██║  ██║ ██║  ██║          ██║  ██║ ██║     ║
║     ╚═══╝   ╚══════╝  ╚═╝    ╚═╝  ╚═╝ ╚═╝  ╚═╝          ╚═╝  ╚═╝ ╚═╝     ║
║                                                                          ║
║ Project   : Ultra AI — Proprietary AI Platform                           ║
║ Developer : Ultra Cube Tech — ucubetech.com                              ║
║ Team      : Ultra Zone Team — ultra-zone.ucubetech.com                   ║
║ GitHub Org: github.com/Ultra-Cube                                        ║
║ Repository: github.com/Ultra-Cube/Ultra-AI                               ║
║ Copyright : (c) Ultra Cube Tech — All rights reserved                    ║
║ [UCUBETECH-COPYRIGHT]                                                    ║
║                                                                          ║
╚══════════════════════════════════════════════════════════════════════════╝
-->

# subagent profile template

`profiles/subagent/` holds **ephemeral sub-agent profiles** spawned mid-task
by a00-orchestrator per `brain-stack/agents/protocol.md` (§ sub-agent
contract). Unlike `profiles/hermes/` and `profiles/openclaw/` — which are
generated team configs — a subagent profile is a **per-spawn document**: one
file per spawn, generated from the agent definition frontmatter + the route
decision's `subagent` block.

## File layout

```
profiles/subagent/
├── README.md            ← this file
└── <spawn-id>.md        ← one file per spawn (gitignored after merge)
```

Spawn ids follow `sub-<parent_task_id>-<role>-<seq>` so every file traces
back to its route decision and parent task in the route ledger.

## Template (copy → fill)

```markdown
---
schema: subagent-profile-v1
spawn_id: sub-<parent>-<role>-<seq>
parent_task_id: route:<decision-id>|task:<board-id>
role: aNN-<slug> # one of a00–a15
runtime: hermes|openclaw|claude-code|core-api
spawn_depth: 1 # always 1; depth 2 is a hard cap
---

# Sub-agent: <role>

## Source agent definition

`brain-stack/agents/aNN-<slug>.md` (frontmatter → this profile)

## Request envelope

(see protocol.md — parent_task_id, skills_subset, model_req, budget,
owned_paths, return_contract)

## Inherited guardrails

- Team guardrails: AT-08 policies of the dispatching team
- Path ownership: writes restricted to `owned_paths`
- Evidence-or-it-didn't-happen; untrusted-input rule applies
- Max depth 2; ledger-logged on spawn and on result

## Return

Emit a `subagent-result-v1` object (protocol.md § result contract).
```

## Generation rule

A spawn profile is generated mechanically:

1. `POST /route` (or `resolveRoute` in `@ultra-ai/core`) returns
   `subagent.suggested_profiles` + `model_req`.
2. The dispatcher copies the referenced `agents/aNN-*.md` frontmatter
   (`name`, `description`, `owned paths`, `primary skills`) into the
   envelope fields.
3. `skills_subset` = intersection of agent `primary_skills`, the active
   environment's `skills_whitelist`, and the capability map.
4. The finished profile file is written under `profiles/subagent/` and its
   path appended to the route-ledger entry for that spawn.

Sub-agent profiles are **runtime-neutral documents**, not executable
configs — Hermes/OpenClaw translate the envelope at dispatch time (see
protocol.md § runtime mapping).

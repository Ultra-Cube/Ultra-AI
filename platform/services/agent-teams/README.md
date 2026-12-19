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

# @ultra-ai/agent-teams

Agent-teams registry for Ultra AI (R9 / V3-P2.6).

Loads declarative team definitions from
[`brain-stack/agents/teams/*.yaml`](../../../brain-stack/agents/teams/)
and exposes them to the `/api/agents` registry in core-api.

## Teams

| id          | name        | role                   | trigger                 |
| ----------- | ----------- | ---------------------- | ----------------------- |
| dot         | Dot         | ongoing-ops-assistant  | schedule (continuous)   |
| muse        | Muse        | personal-assistant     | on-demand chat          |
| grok-bot    | Grok Bot    | ai-team-coordinator    | events (PR/issue/model) |
| skilltree   | SkillTree   | per-department-teams   | schedule per dept       |
| anymodelbot | AnyModelBot | background-code-review | CI hook / schedule      |

## Wiring

```
n8n workflow ──▶ Hermes api_server (:9119) ──▶ team profile
User/schedule ──▶ core-api /api/agents ──▶ this registry
```

Activation is via the core-api `/api/agents` route; this package is the
source of truth for team metadata. See `brain-stack/agents/teams.md`
for the architecture narrative and Q12 decision for the `grok-bot`
naming constraint (internal-only).

## Usage

```ts
import { loadTeams, getTeam } from '@ultra-ai/agent-teams';

const teams = loadTeams(); // all five teams
const dot = getTeam('dot');
```

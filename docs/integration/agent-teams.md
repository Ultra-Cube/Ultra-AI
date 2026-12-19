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

# Agent Teams Integration Runbook (v3.1 R9 / M5 / M7)

Teams: Dot (ongoing ops), Muse (personal), Grok Bot (AI-team coordination, internal name only — xAI trademark), SkillTree (per-department), AnyModelBot (background code review).

## Wiring

- Team definitions: `brain-stack/agents/teams/*.yaml` (Hermes profiles + tools + policies).
- Runtime registry: `platform/services/agent-teams/` (`@ultra-ai/agent-teams`).
- n8n workflows: `platform/services/n8n-workflows/*.json` — per-team trigger/route/review flows (M5).
- Hermes↔OpenClaw bridge: both directions per Q13=A; OpenClaw pinned upstream `openclaw/openclaw` as sidecar (C-008 private-repo path documented as fallback).

## Operations

1. Load team YAML → registry validates schema.
2. n8n workflow dispatches task → Hermes profile executes → result posted to team channel.
3. AnyModelBot reviews diffs on `autopilot/*` branches; findings → conflict register.

## Status

SPEC: configs + registry skeleton committed (P5); live n8n import pending n8n instance (C-016 Docker).

<!--
╔══════════════════════════════════════════════════════════════════════════╗
║                                                                          ║
║ ██╗   ██╗ ██╗      ███████╗ ██████╗   █████╗                             ║
║ ██║   ██║ ██╗      ╚══██╔══╝ ██╔══██╗ ██╔══██╗                           ║
║ ██║   ██║ ██╗         ██║    ██████╔╝ ███████║                           ║
║ ╚██╗ ██╔╝ ██║         ██║    ██║  ██║ ██║  ██║                            ║
║  ╚████╔╝ ███████╗    ██║    ██║  ██║ ██║  ██║                            ║
║   ╚═══╝  ╚══════╝    ╚═╝    ╚═╝  ╚═╝ ╚═╝  ╚═╝                            ║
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

---

name: editing
domain: media
skills_whitelist:

- threejs-control-center
- evidence-report
- ask-with-options
  token_budget: { prompt: 32000, completion: 4096 }
  model_prefs: { tier: local-first, fallbacks: [ultra-ai/auto] }
  workflow: [classify, inspect-media, plan-timeline, render, verify]
  device_budget: { cpu: high, ram_mb: 4096, gpu: true }
  apps: [filesystem, ffmpeg, remotion]
  gates: [no-cloud-upload-without-approval, file-size-budget]

---

# Environment: editing

Video/audio/media editing and generation support.

## Rules

- Local tools only by default: `ffmpeg`, Remotion (React-based video),
  skill packs under `.devin/skills/` for image/video generation
  (higgsfield-_, fal-_, videodb, video-editing, manim-video).
- **No cloud uploads** of source media without explicit owner approval —
  media may contain unreleased product footage.
- File-size budgets: keep intermediates under `/tmp` or a scratch dir;
  final outputs go to the requested destination only.
- Long renders run detached (`nohup`) — WSL has died mid-render before
  (0x8007274c); check `dev-stack.sh status` after.

## Workflow

1. Inspect input (probe with ffmpeg) → confirm target format/duration.
2. Plan timeline/edits → render locally → verify output (duration, codec,
   spot-check frames).
3. Report artifact paths + commands used (reproducibility).

## Gates

- Upload/publish actions always require owner approval.
- Anything touching licensed music/assets → `license-audit` skill first.

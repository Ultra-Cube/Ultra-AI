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

# CP-E — Design sweep N1 (hard-coded colours)

Command: `grep -rEn '#[0-9a-fA-F]{6}\b' platform/frontend/app --include=*.tsx`

| Metric                                                   | Before | After                   |
| -------------------------------------------------------- | ------ | ----------------------- |
| Hex literals in `.tsx` (6-digit)                         | 51     | 30                      |
| `#f97316` in SVG attributes (Sidebar, about, ultra-zone) | 21     | 0 (now `var(--accent)`) |

Remaining literals are intentional and listed here:

| File                                                                       | Reason                                                                                          |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `components/AgentOrbScene3D.tsx`                                           | three.js materials take hex values, not CSS variables                                           |
| `ultra-zone/page.tsx`, others (`#14161c`, `#1b1e26`, `#20242e`, `#23262f`) | dark-grey surface gradients in the Ultra Zone hero; map to `--card`/`--card-2` in a later sweep |

Theme tokens: `platform/frontend/app/ultra-theme.css` (`--bg #14161a`, `--card #1c1f26`, `--accent #f97316`).
Contrast of `--ink #e8eaf0` on `--bg #14161a` is above 4.5:1 (about 14:1).

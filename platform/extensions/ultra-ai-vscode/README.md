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

# Ultra AI for VS Code / Kiro / Code-OSS

Proprietary extension by Ultra Cube Tech. Requires a running Ultra AI stack
(`bash scripts/dev-stack.sh up` in the repository).

## Commands

| Command                         | What it does                                                                                                                                   |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Ultra AI: Open Control Panel    | Open WebUI (`ultraAi.openWebUiUrl`) in a webview panel.                                                                                        |
| Ultra AI: Open Dashboard        | Frontend dashboard (`ultraAi.dashboardUrl`).                                                                                                   |
| Ultra AI: Open Hermes Dashboard | Hermes dashboard (`ultraAi.hermesDashboardUrl`).                                                                                               |
| Ultra AI: Route Selection       | `POST {coreApiUrl}/route` with `{ "task": <selected text> }` (max 2000 chars). The route decision is printed in the "Ultra AI" output channel. |
| Ultra AI: Show Platform Health  | `GET /health` and `GET /engines/matrix` on core-api, printed in the output channel.                                                            |

The status bar item polls `GET {coreApiUrl}/health` every 30 seconds.

Some web UIs forbid being embedded in an iframe (X-Frame-Options / CSP
`frame-ancestors`). If a panel stays blank, open the URL in your browser.

## Settings

- `ultraAi.coreApiUrl` (default `http://localhost:4000`)
- `ultraAi.openWebUiUrl` (default `http://localhost:8080`)
- `ultraAi.dashboardUrl` (default `http://localhost:3000`)
- `ultraAi.hermesDashboardUrl` (default `http://localhost:9120`)

## Install

`code --install-extension ultra-ai-vscode-0.4.0.vsix` (or "Install from VSIX..." in Kiro / Code-OSS).

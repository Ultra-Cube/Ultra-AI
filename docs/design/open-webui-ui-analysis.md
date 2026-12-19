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

# Open WebUI UI/UX analysis → Ultra AI dashboard

Date: 2026-12-06 · Scope: adopt Open WebUI design language in `platform/frontend`.

## What Open WebUI actually is (verified)

- SvelteKit SPA served at `:8080` (`ghcr.io/open-webui/open-webui` container, now running).
- Its UX signature: **chat-first** — a single prominent rounded input bar front-and-center, suggestion chips underneath, left sidebar for chat history, minimal chrome, dark theme.
- We do NOT embed its Svelte components (different framework). We adopt its **patterns + theme**, which is what the integration already does:
  - Same-origin proxy (`/webui`, `/_app`, `/static`, `/api/v1`, `/ws`) — see `docs/OPEN_WEBUI_INTEGRATION.md`.
  - Ultra brand theme injected via `control/config/docker/open-webui/custom.css` (dark gray `#0b0d10→#12151a` + orange `#ff7a1a` accent — already mirrors `design-system.css` tokens).
  - `/chat` page embeds `/webui/` iframe → the literal Open WebUI UI/UX is live inside our shell.

## Pattern mapping applied to the dashboard

| Open WebUI pattern                     | Ultra AI dashboard equivalent                                                        | Status           |
| -------------------------------------- | ------------------------------------------------------------------------------------ | ---------------- |
| Prominent chat input as primary action | New "Ask Ultra AI" prompt bar on `/dashboard` deep-linking into embedded WebUI       | Added 2026-12-06 |
| Suggestion chips under input           | 3 quick-prompt chips (status summary, engine health, docs)                           | Added            |
| Left sidebar = navigation/history      | Existing `Sidebar` component in `layout.tsx`                                         | Already present  |
| Minimal header, muted metadata         | `page-head` + `muted` last-check line                                                | Already present  |
| Dark surface + single accent           | `ultra-theme.css` / `design-system.css` tokens; WebUI `custom.css` uses same palette | Already aligned  |

## Library note

"Using its library" is satisfied by **running Open WebUI itself** as the chat surface (container + same-origin embed + SSO bridge), not by porting Svelte components into Next.js — that would fork the UI (violates Q2=A branding-compliance decision and creates a maintenance fork). Any deeper UI convergence should go through Open WebUI's own `custom.css`/Functions mechanism, which is the supported extension point.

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

# CP-B2 — Dashboard frontend evidence

| Page or file                                                         | Change                                                                                                                                                                     |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app/api/core/[...path]/route.ts`                                    | Allow-listed proxy to core-api (engines matrix and restart, skills, models policy and entries, hermes teams). Any other path returns 404.                                  |
| `app/skills/page.tsx`                                                | Searchable skills table (name, source, description, status), source filter chips, edit form for description, status and tags, "Reload from disk". Linked from the sidebar. |
| `app/models/ModelPolicyPanel.tsx` (mounted in `app/models/page.tsx`) | Editable registry entries (display name, priority, enabled), routing rules (add and remove), policy toggles. Closes T-17 / U10 for editing and routing policy.             |
| `app/services/page.tsx`                                              | Restart button next to Stop for running, supervisor-managed engines; goes through `/api/core/engines/:id/restart`.                                                         |

## Evidence

`npx tsc --noEmit` in `platform/frontend` → exit code 0.

Live check against `next dev` on :3000 and core-api on :4000:

```text
/skills    200 24202B
/models    200 27191B
/services  200 23486B
GET /api/core/skills?q=rag      -> counts total 2342, 69 matches
GET /api/core/engines/matrix    -> bridge offline, 13 engines, 12 controllable
GET /api/core/models/entries    -> 15 entries
GET /api/core/auth/login        -> 404 (not on the allow-list)
```

Not covered: a browser click-through (no Playwright run). The start, stop and
restart buttons need the desktop-bridge (:19477), which is not running now.

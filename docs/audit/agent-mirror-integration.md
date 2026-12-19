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

# Agent Mirror integration (CP-N1)

3D, live view of the Brain-Stack graph using [gnufoo/agent-mirror](https://github.com/gnufoo/agent-mirror), run connect-only (cloned outside the tracked tree, not vendored into the repo). Selection rationale: `docs/audit/brain-stack-viz-projects.md`.

## Source and licence

- Clone: `external/github-forks/agent-mirror` (gitignored, confirmed with `git check-ignore`).
- Commit: `4f28b921d8c52c40b6734bd7a770c3ecef9fa74f`.
- Licence: the README says MIT. There is **no LICENSE file** in the repo, and `package.json` says `ISC`. Treat as unlicensed for redistribution: do not copy it into the repo or ship it. Owner action: ask upstream for a LICENSE file.
- Libraries installed into the clone (both permissive, LICENSE files read): three 0.160.0 (MIT), 3d-force-graph 1.73.4 (MIT). `npm install` added 39 packages, 91 MB in `node_modules`, no audit run.

## Audit findings (read before running)

Upstream `server.js` (588 lines) and the three HTML files:

- **Server network calls:** none outbound. No `fetch`, `http.request`, `child_process`, `eval` or `new Function` in `server.js`. It listens, serves files, accepts `POST /api/event` and `/api/scan`, and hosts a WebSocket.
- **Browser external URLs (index-3d.html, the default page):**
  - `https://accounts.google.com/gsi/client` (Google Sign-In script, gates the History panel on a hard-coded email and client id).
  - `//cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js`
  - `//unpkg.com/3d-force-graph@1.73.4/dist/3d-force-graph.min.js`
  - `https://fonts.googleapis.com/...` (JetBrains Mono)
  - a footer link to the upstream GitHub repo (only on click).
  - `/legacy` (index.html) also uses `cdn.jsdelivr.net` (d3-force-3d, three modules) and Google Fonts.
- **File-system access:** reads `~/clawd/memory` and `~/clawd/*.md` (scan), `~/.openclaw/agents/main/sessions/*.jsonl` (watcher, read only), writes `graph-data.json` and `access-history.jsonl` inside its own directory. Nothing else.
- **Weaknesses in upstream:**
  - `listen(3008)` binds all interfaces.
  - Static handler does `path.join(__dirname, req.url)`: any file under the directory is served, including `server.js` and `access-history.jsonl`, and `../` traversal is not stopped.
  - `Access-Control-Allow-Origin: *` on every response, so any web page could read `/api/history` or post events.
  - No auth on `/api/event`, `/api/scan`, `/api/history`; the Google check is client-side only. No request body size limit.
  - Paths are hard-coded for the author (`/home/gnufoo/clawd`).
- **Framing:** upstream sends no `X-Frame-Options` and no CSP, so it can be framed as is. The launcher now sends an explicit `Content-Security-Policy: frame-ancestors 'self' http://localhost:3000 http://127.0.0.1:3000`.
- **OpenClaw watcher:** it does not talk to the gateway (`ws://127.0.0.1:18789`). It tails the newest `.jsonl` in `~/.openclaw/agents/main/sessions/` on the local disk, so no credentials are needed. The directory exists here and the watcher started. Caveat: it picks the newest file by mtime, which is currently `*.trajectory.jsonl`, and its event paths (`/home/gnufoo/clawd/...`) rarely map to our node ids. Pulses appear only for paths that match a node (see the resolver patch below). Kept enabled.

## What was changed

Upstream files are **unmodified**. Added/changed:

- `external/github-forks/agent-mirror/ultra-ai-launcher.js` (new). It hooks `http.createServer`, `listen` and `ws.Server` before `require('./server.js')`, and:
  - binds `127.0.0.1`, `PORT` (default 3008);
  - polls `CORE_API_URL/brain-stack/graph?format=force` (default `http://127.0.0.1:4000`) every `POLL_MS` (10 s), converts it to Agent Mirror's shape (`label`, `category`=our type, `size`=`val`, `edges`), and broadcasts `{"type":"graph-diff","data":{addedNodes,removedNodes,addedLinks,removedLinks}}` over the existing WebSocket;
  - route allow-list: `/`, `/3d`, `/vendor/*`, `/api/graph-data`, `/api/ua-status`, `/api/history`, `POST /api/event`, `POST /api/scan` (rescan = poll now). Everything else is 404, which closes the traversal and file exposure. `/legacy` (2D) is not served because it needs CDNs;
  - rejects Host headers other than `localhost:PORT` / `127.0.0.1:PORT`, and Origins other than those plus `http://localhost:3000` / `http://127.0.0.1:3000` (extend with `EXTRA_ORIGINS`); removes the wildcard CORS header; WebSocket origin check, 64 KB max payload;
  - rewrites `index-3d.html` in memory at request time: CDN script tags point to `/vendor/*`, Google script and font import removed, node colours come from our `color`, legend lists our six types, History no longer asks for Google sign-in, title/header renamed, dead 2D link and promo footer removed, a `graph-diff` handler adds/removes nodes and links live, and the event resolver also matches our ids (`memory:<path>`) and `meta.path`.
- `platform/backend/core-api/src/services/brain/graph-builder.ts`: `toForceGraph()` plus `ForceNode/ForceLink/ForceGraph` types.
- `platform/backend/core-api/src/routes/brain-graph.routes.ts`: `?format=force` returns `{nodes:[{id,name,group,type,val,color,meta}], links:[{source,target,kind}]}`. Any other value of `format` returns the default response.
- `platform/backend/core-api/src/routes/brain-graph.routes.test.ts`: 3 new tests.
- `scripts/agent-mirror.sh` (new): `up|down|status`, setsid, log `/tmp/ua-agent-mirror.log`, Node 24 via nvm, honours `PORT` and `CORE_API_URL`.
- Diff granularity: nodes and links added or removed. Changes to an existing node's size, colour or name are not pushed (a page reload shows them).

## How to run

```
bash scripts/agent-mirror.sh up        # http://127.0.0.1:3008
bash scripts/agent-mirror.sh status    # also prints /api/ua-status
bash scripts/agent-mirror.sh down
```

Re-install from scratch: clone the repo to `external/github-forks/agent-mirror`, run `npm install`, then `npm install --save-exact three@0.160.0 3d-force-graph@1.73.4`, and copy `ultra-ai-launcher.js` back (it lives only in the gitignored clone; keep a copy if the clone is deleted).

Ports: 3008 (viewer, HTTP and WebSocket, localhost only), 4000 (core-api source). Data flow:
core-api `/brain-stack/graph?format=force` -> launcher poll (10 s, diff) -> WebSocket `graph-diff` -> 3D view. Initial load uses `GET /api/graph-data`. Access pulses: OpenClaw session watcher or `POST /api/event {type:'read'|'write'|'search'|'grep', path}` -> WebSocket `event`.

## Verification evidence

- core-api in `platform/backend/core-api`: `npx jest --config jest.config.cjs src/routes/brain-graph.routes.test.ts` 12/12 pass (9 existing + 3 new), `npx tsc --noEmit` exit 0, `npx eslint` on the 3 files exit 0, `prettier --write` run.
- Throwaway Fastify on :4998 (stopped, temp file removed): default `/brain-stack/graph` md5 equals the live :4000 response (`0cf8eb52...`), so the default output is unchanged. `format=force` returned 155 nodes and 87 links.
- Launcher against :4998: `/` returns HTML, `/vendor/three.min.js` 669,884 B and `/vendor/3d-force-graph.min.js` 706,907 B served locally; rewritten page has no external URLs except the removed-from-page footer link. `/server.js`, `/access-history.jsonl`, `/../../etc/passwd`, `/legacy` -> 404. Foreign Origin -> 403, foreign Host -> 403, foreign WebSocket origin -> 401. `POST /api/event` reaches a WebSocket client as `{"type":"event",...}`.
- Live diff: with a fake core-api changing its graph, a WebSocket client received one `graph-diff` (+1 node, -1 node, +1 link, -1 link) within the 1 s poll.
- Screenshot `C:\Users\PC\AppData\Local\Temp\ua-shots\agent-mirror.png` (headless Edge with `--use-angle=swiftshader --enable-unsafe-swiftshader`; I did not try without them): the 3D graph is drawn, header shows **155 nodes, 87 edges**, six-type legend, WebSocket "Connected". Edge processes started for the test were stopped.
- Memory: launcher RSS about 80 MB with the graph loaded (measured once).

## Limits

- Frame check was by headers only; no iframe was loaded from :3000 in a browser. The WebSocket origin check allows `http://localhost:3000`, but the iframe document's own origin is :3008, so this should work; test it once the tab exists.
- Node colours: every node of a type shares the legend colour only roughly; per-node colours (e.g. skills) come from core-api.
- Until core-api on :4000 is restarted with this change, the launcher logs `unexpected payload (is format=force deployed ...)` and shows an empty graph, then fills in on the next poll.
- Pulses from the OpenClaw watcher are sparse (see audit). `access-history.jsonl` and `graph-data.json` are written inside the clone.
- The launcher is not tracked in git (clone is ignored). Consider copying it to `scripts/patches/` if the lead wants it versioned.

## Lead must wire

1. Restart core-api on :4000 to expose `format=force`.
2. `scripts/dev-stack.sh`: add `bash scripts/agent-mirror.sh up|down|status` (and `[3008]=brain-viz` in `scripts/port-matrix.sh`).
3. Dashboard tab: iframe `http://localhost:3008/`, with the 2D `BrainMap.tsx` as fallback when :3008 is down.
4. Add rows to `docs/legal/THIRD_PARTY_NOTICES.md` and `docs/audit/oss-candidates.md` (MIT per README only, connect-only, pin SHA above); ask upstream for a LICENSE.

## 3D visual upgrade (CP-3D)

- Built-in 3D tab (`platform/frontend/app/brain-stack/BrainMap3D.tsx`) now renders with `3d-force-graph@1.73.4` (dynamic import, client only) on `three@0.160.1`. Data: `/api/core/brain-stack/graph?format=force`. Visuals: palette node colours, glow halos, emissive selection, canvas-texture sprite labels (selected, hovered, matched, team/engine), link colour by kind, directional particles on edges of the selected node, tuned d3 forces, camera fly on selection, slow auto-rotate until interaction.
- Dependency note: `3d-force-graph@1.73.4` pulls `three-render-objects@1.46`, which needs `three>=0.179` and installed a second `three@0.187`. The frontend therefore pins `three-render-objects@1.29.5` (peer `three: *`) so only `three@0.160.1` is used. The only other copy is the pre-existing `three@0.170.0` under `stats-gl` (drei).
- Agent Mirror page (launcher only, upstream untouched): Ultra palette (bg `#14161a`, cards `#1c1f26`, accent `#f97316`, text `#e8eaf0`) injected as a `<style>`, Ultra AI logo served from `platform/frontend/public/brand/logo.png` via the new allow-listed route `/ua-logo.png` (override with `UA_LOGO`), node colours from core-api `color`, and link particles on the edges of the hovered node (uses the page's global `Graph`). Route allow-list, origin/host checks and `frame-ancestors` unchanged.

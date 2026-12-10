# Brain-Stack visualisation projects: identification and fit (CP-N0)

> Research only. Nothing was installed, cloned or run. Sources are web pages and repo files.
> Date of research: session of CP-N0. Web content below is paraphrased for licensing compliance.
> Rule applied: nothing is built from an unidentified source.

## 0. Summary

- Identified with good confidence: **Agent Mirror**, **Synaptic**, **Cortex** (viewer is `cortex-viz`).
- Ambiguous (name matches several repos, 3D not confirmed): **Agent Memory**, **Knowledge Compiler**.
- **UNIDENTIFIED: Amnis.** No AI-agent memory tool of that name was found.
- Top pick: **Agent Mirror** (MIT per its README, Node only, 3D, live WebSocket events). One licence gap to close first (section 4).
- Synaptic is rejected for embedding (custom licence limits commercial copying and demands attribution).
- Cortex viz is deferred (needs the Cortex store; its views do not read our data).

## 1. Identification table

Stars were not visible: the GitHub API returned HTTP 403 (rate limit) and the HTML pages carried no star count. "Index date" is the date the search engine gave for the page, not a verified commit date.

| Owner label | Chosen repo | Owner | Licence (file read?) | Stack | Runs as | Input | Embed method | Needs | Confidence |
|---|---|---|---|---|---|---|---|---|---|
| Agent Mirror | [gnufoo/agent-mirror](https://github.com/gnufoo/agent-mirror) | gnufoo | MIT per README. `LICENSE` at `main` returned 404, so **no licence file** ([README](https://raw.githubusercontent.com/gnufoo/agent-mirror/main/README.md), [LICENSE 404](https://raw.githubusercontent.com/gnufoo/agent-mirror/main/LICENSE)) | Node 18+, `ws`, 3d-force-graph, Three.js, D3 (2D `/legacy`) | `node server.js` on :3008 (paths edited in `server.js`) | Markdown files in a memory dir; links and backtick paths become edges. Live: tails OpenClaw session `.jsonl`, `POST /api/event`, `POST /api/scan` | Web page plus WebSocket. No documented iframe or component API. Iframe use is untested | Node only. No DB, no GPU, no key | **High** (name, 3D, live all match). Index date 2026-04-07 |
| Synaptic | [nomadsgalaxy/Synaptic](https://github.com/nomadsgalaxy/Synaptic) (site [synapti.cc](https://synapti.cc/)) | nomadsgalaxy | **Open Community License v1.1 + Software Attribution v1** ([LICENSE](https://raw.githubusercontent.com/nomadsgalaxy/Synaptic/main/LICENSE), [README](https://github.com/nomadsgalaxy/Synaptic)) | Go 1.25 single binary (SD Core), SQLite, Three.js, Ollama containers | Docker compose, or `sd-core` binary, dashboard on :9911 | Events via `/event`, `/events`, `/bank/*`, WebSocket `/ws`; MCP adapter (17 tools); OTel adapter; Python/TS SDK ([site](https://synapti.cc/)) | Web dashboard plus REST/WS API. No component embed documented | Docker (core plus per-tier Ollama). Local LLM for encoding. No GPU stated as required | **High**. v3.1.0 public beta per site. Other "Synaptic" repos exist ([Synaptic-MCP](https://github.com/Synaptic-MCP/Synaptic), [PlateerLab/synaptic-memory](https://github.com/PlateerLab/synaptic-memory)) and do not mention a 3D view in their snippets |
| Cortex | [cdeust/Cortex](https://github.com/cdeust/Cortex) (memory engine) plus [cdeust/cortex-viz](https://github.com/cdeust/cortex-viz) (viewer, now `hypermnesia-mcp-viz`) | Clément Deust | MIT, both ([Cortex LICENSE](https://raw.githubusercontent.com/cdeust/Cortex/main/LICENSE), [viz LICENSE](https://raw.githubusercontent.com/cdeust/cortex-viz/main/LICENSE)) | Python 3.11+, MCP over stdio, PostgreSQL (or SQLite for Cortex), browser UI | `pip install hypermnesia-mcp-viz`, `python3 -m cortex_viz`; UI bound to 127.0.0.1 | Cortex store (PostgreSQL), `~/.claude/projects/*.jsonl`, git, code graph. Live: `POST /api/activity` with a versioned JSON schema ([viz README](https://github.com/cdeust/cortex-viz)) | Web UI served by the MCP server. Activity REST endpoint | PostgreSQL for 5 of 6 views. "No-DB" mode shows only Trace, which reads Claude Code logs | **High** for the viewer. Second candidate: [Vibhor7-7/Cortex-CxC](https://github.com/Vibhor7-7/Cortex-CxC), a 3D map of ChatGPT/Claude exports (licence not checked) |
| Agent Memory | Candidate A: [rohitg00/agentmemory](https://github.com/rohitg00/agentmemory). Candidate B: [Obidel/Agentmemory](https://github.com/Obidel/Agentmemory) | rohitg00 / Obidel | A: Apache-2.0 ([LICENSE](https://raw.githubusercontent.com/rohitg00/agentmemory/main/LICENSE)). B: MIT ([LICENSE](https://raw.githubusercontent.com/Obidel/Agentmemory/main/LICENSE)) | A: server binary plus viewer on :3113 ([docs](https://agentmemory.mintlify.app/docs/viewer)). B: Vite/React, Zustand, D3, optional Supabase ([README](https://github.com/Obidel/Agentmemory)) | A: own runtime (iii engine), REST/MCP :3111, viewer :3113 ([quickstart](https://agentmemory.mintlify.app/docs/quickstart)). B: `npm run dev` on :5173 | Both ingest through their own MCP memory tools, not a graph file | A: REST plus SSE `/agentmemory/viewer/events`. B: web app, MCP | A: own state store (file or Redis). B: none locally | **Low**. Neither is confirmed 3D. B's graph is a D3 force graph (2D) |
| Amnis | none | | | | | | | | **UNIDENTIFIED** |
| Knowledge Compiler | Candidate A: [silentrob/quicky-wiki](https://github.com/silentrob/quicky-wiki). Candidate B: [bradduy/wiki-knowledge-compiler](https://github.com/bradduy/wiki-knowledge-compiler) | silentrob / bradduy | A: MIT ([LICENSE](https://raw.githubusercontent.com/silentrob/quicky-wiki/main/LICENSE)). B: **LICENSE file is Apache-2.0 but README says MIT** ([LICENSE](https://raw.githubusercontent.com/bradduy/wiki-knowledge-compiler/main/LICENSE)) | A: Node 20+, SQLite, `npm i -g quicky-wiki`. B: Claude Code plugin, markdown files | A: `qw serve` on :3737. B: slash commands, no server | A: documents (md, pdf, URL) through an LLM. B: same | A: dashboard with canvas graph, MCP server (stdio/HTTP). B: Obsidian graph, no viewer of its own | A: LLM API key or Ollama. B: Claude Code | **Low**. Neither shows a 3D view. A has an interactive dashboard but no live monitoring, which matches the owner's row apart from 3D |

Searches that found nothing for Amnis: the name returns an unrelated JS state library ([amnis-dev/amnis-state](https://github.com/amnis-dev/amnis-state)) and a Redux-like library ([pshev/amnis](https://github.com/pshev/amnis)). A second search for "Amnis" with agent memory and graph-drawing terms returned no match.

Near matches seen while searching, not part of the owner's list: [zhiwehu/second-brain-graph](https://github.com/zhiwehu/second-brain-graph) (3D/2D graph of a wiki dir, SSE live sync, Hermes chat, Docker; MIT per README, no `LICENSE` found at `main`), [rafreid/keryx](https://github.com/rafreid/keryx) (3D monitor for Hermes). Hermes and OpenClaw are both in our stack, so these may deserve a later look.

## 2. Feature check against the owner's table

| Project | Owner's claim | Confirmed from docs | Not confirmed |
|---|---|---|---|
| Agent Mirror | 3D, dashboard, live | 3D force graph, live events over WebSocket, activity feed sidebar, heat map ([README](https://raw.githubusercontent.com/gnufoo/agent-mirror/main/README.md)) | "Dashboard" is a graph page with a sidebar, not a multi-panel dashboard |
| Synaptic | 3D, dashboard, live | 3D brain view, eight-tab "Atlas" dashboard, live activity, dream journal, audit log ([synapti.cc](https://synapti.cc/)) | None open |
| Cortex (viz) | 3D, dashboard, live | 3D anatomical brain view, six views, live activity stream ([cortex-viz](https://github.com/cdeust/cortex-viz)) | Live view of our own data: live needs hooks or `POST /api/activity` from us |
| Agent Memory | 3D, dashboard, live "depends" | Dashboard with 12 tabs and live SSE for candidate A ([viewer docs](https://agentmemory.mintlify.app/docs/viewer)); graph view D3 2D for candidate B | **3D not confirmed for either** |
| Amnis | graph drawing, dashboard, memory mgmt | nothing | everything |
| Knowledge Compiler | 3D, interactive viewer, no live | Interactive dashboard and graph for quicky-wiki ([README](https://github.com/silentrob/quicky-wiki)) | **3D not confirmed**. "Interactive 3D" exists only in unrelated viewers such as second-brain-graph |

## 3. Integration options

Our contract: `GET /brain-stack/graph` returns `{ nodes: [{id,label,type,group,size,color,icon,meta}], edges: [{from,to,kind}], stats }`. Types: memory, skill, agent, team, component, engine. Source: `platform/backend/core-api/src/services/brain/graph-builder.ts` and `src/routes/brain-graph.routes.ts`. Results are cached 15 s. `GET /brain-stack/memory-file` returns up to 64 KB of text for `.md/.json/.txt/.mmd` under `brain-stack/memory`.

Recommended place for conversion: **core-api**, as one new query option, so every viewer gets the same shape. Proposed `GET /brain-stack/graph?format=force` returning `{ nodes:[{id,name,group,val,color,type}], links:[{source,target,kind}] }` (the shape 3d-force-graph reads). The `from/to` to `source/target` rename and `size` to `val` are the only changes.

| Project | How data would reach it | Who converts | Effort |
|---|---|---|---|
| Agent Mirror | Option 1: point its memory dir at `brain-stack/` and let it scan `.md` files. Loses team, engine, component nodes (they are synthetic, not files). Option 2 (preferred): small patch so `server.js` fetches `/brain-stack/graph?format=force` instead of scanning. Live: core-api or OpenClaw bridge posts `{type, path}` to `POST /api/event` | Core-api (format) plus a ~30 line patch in Agent Mirror | Small |
| Synaptic | Push our nodes as memories through its `/bank/*` or MCP tools; it re-classifies them into anatomical regions, so our six types would not survive | Adapter script on our side | Medium, and licence blocks distribution |
| Cortex viz | Needs a Cortex store. Only Trace and the `/api/activity` endpoint can take our events. Graph, Brain and Knowledge views read Cortex tables, not our graph | Would need a Cortex-schema writer | Large |
| Agent Memory | Import through its MCP tools (candidate A or B). Viewer shows its own store | Adapter script | Medium, and identity unclear |
| Amnis | none | | blocked |
| Knowledge Compiler | `qw ingest` our `brain-stack/memory/*.md`; LLM extraction costs API calls | Its own pipeline | Medium, 2D only |

## 4. Risks

- **Agent Mirror licence gap.** README says MIT, repo has no `LICENSE` file at `main`. A README statement is weak evidence. Action: open an issue asking for a `LICENSE` file, and keep it connect-only (separate process, not vendored) until it exists.
- **Agent Mirror maintenance.** The visible commits are about docs and a demo GIF ([commits](https://github.com/gnufoo/agent-mirror/commits/main)). Paths are hard-coded in `server.js`. README clone steps are inconsistent (`cd memory-graph`). Treat as a small, single-author tool.
- **Agent Mirror offline rule.** R34 says everything runs internally. Check at install time whether Three.js or 3d-force-graph load from a CDN. Not stated in the README.
- **Synaptic licence.** OCL v1.1: business users may use and modify only for internal business use, and must not copy or replicate it for commercial purposes without a separate licence. Derivatives need visible "built on Synaptic" attribution ([LICENSE](https://raw.githubusercontent.com/nomadsgalaxy/Synaptic/main/LICENSE), [README](https://github.com/nomadsgalaxy/Synaptic)). Ultra AI is proprietary, so bundling is not allowed. Also Go 1.25 and several Ollama containers, which is heavy for 12 GB WSL.
- **Cortex viz resources.** Python 3.11+ is fine (we have 3.12). It streams up to a 278k-node graph; Cortex may also download embedding and reranker models on first use ([Cortex README](https://github.com/cdeust/Cortex)). A managed PostgreSQL is only auto-provisioned on macOS and Linux with glibc 2.36+, and it bundles pgvector. Heavy for WSL, and Windows falls back to SQLite.
- **Agent Memory and Knowledge Compiler.** Identity not settled. B in the Knowledge Compiler row has a licence mismatch (Apache-2.0 file, MIT README). The Obidel README mentions Supabase and a hosted Vercel preview, which conflicts with the internal-only rule if used in cloud mode.
- **Open WebUI embedding.** Rich UI embeds exist but have had rendering bugs, for example [issue 28085](https://github.com/open-webui/open-webui/issues/28085) on HTML entities.

## 5. Ranked recommendation

| Rank | Project | Verdict | Why |
|---|---|---|---|
| 1 | Agent Mirror | **ADOPT first (connect-only)** | Identified, MIT per README, Node only, 3D plus live events, built for OpenClaw (we run it on :18789). Close the licence-file gap first |
| 2 | In-house 3D mode on `3d-force-graph` (MIT, [LICENSE](https://raw.githubusercontent.com/vasturiano/3d-force-graph/master/LICENSE)) | **ADOPT as library, second step** | Same renderer Agent Mirror uses. Reads `/brain-stack/graph?format=force` directly inside `BrainMap.tsx` with no extra process. Removes the dependency on a single-author tool if Agent Mirror stalls |
| 3 | Cortex viz | **DEFER** | MIT and well maintained, but it renders the Cortex store. Revisit only if we adopt Cortex as memory engine |
| 4 | Agent Memory | **DEFER** | Identity unclear and 3D unconfirmed. Apache-2.0 candidate A is a memory backend, not a viewer for our data |
| 5 | Knowledge Compiler | **DEFER (treat as unidentified for 3D)** | quicky-wiki is a 2D dashboard that needs an LLM key |
| 6 | Synaptic | **REJECT for embedding** | OCL limits commercial replication, attribution rule, heavy runtime. Allowed at most as a separate, user-run tool |
| 7 | Amnis | **REJECT (UNIDENTIFIED)** | No source found |

## 6. Integration plan for Agent Mirror on this host

Host limits: WSL 12 GB, no GPU, Node 24 via nvm, Docker available. Agent Mirror needs only Node and `ws`, so memory use should be small. Verify after start.

1. **Licence gate.** File an issue on gnufoo/agent-mirror asking for a `LICENSE` file. Add rows to `docs/legal/THIRD_PARTY_NOTICES.md` (MIT, connect-only, pin commit SHA) and `docs/audit/oss-candidates.md` (ADOPT, connect-only).
2. **Install (inside WSL, no git from Windows).** Clone to `external/github-forks/agent-mirror` (gitignored). `source ~/.nvm/nvm.sh && nvm use 24 && npm install`. Pin the commit SHA. Check whether it loads scripts from a CDN.
3. **Patch (small, tracked as a patch file in `scripts/patches/`).** Read `PORT`, `MEMORY_DIR`, `CLAWD_DIR` and `CORE_API_URL` from env. Bind `127.0.0.1`. Replace the file scanner with a fetch of `http://127.0.0.1:4000/brain-stack/graph?format=force`. Color nodes by `color`. Accept `POST /api/event` with `{type, id}` where `id` is our node id.
4. **core-api adapter.** In `brain-graph.routes.ts` add `format=force` (rename `from/to` to `source/target`, `size` to `val`; keep `type`, `group`, `color`, `meta.path`). Add a contract test next to the existing graph tests. No change to the default response, so `BrainMap.tsx` keeps working.
5. **Live events.** Two sources: (a) Agent Mirror's own OpenClaw session watcher (reads `~/.openclaw/agents/main/sessions/`); (b) core-api posts `read` events to `:3008/api/event` when `/brain-stack/memory-file` is called. Path-to-id mapping for (a) needs a check, since our ids look like `memory:project/x.md`.
6. **Run.** Port **3008** (not in `scripts/port-matrix.sh`, so it is free). Add `[3008]=brain-viz` to the matrix and an `agent-mirror` entry to `scripts/dev-stack.sh up|down|status`. Run it detached like Hermes. Do not run it together with heavy builds.
7. **Dashboard.** Add a "3D / Live" tab on `/brain-stack` beside the 2D map. The tab holds an iframe to `http://localhost:3008/` (WebSocket must reach :3008 directly; Next rewrites are not a reliable WebSocket proxy). Keep 2D `BrainMap.tsx` as the fallback when :3008 is down. Test that the page allows framing (Agent Mirror's headers are undocumented).
8. **Open WebUI (:8080).** Add a Tool `brain_view` that returns an HTML response with `Content-Disposition: inline` containing an iframe to `http://localhost:3008/`. Open WebUI shows it in the chat as a Rich UI embed ([docs](https://docs.openwebui.com/features/extensibility/plugin/development/rich-ui/), [release v0.6.31](https://github.com/open-webui/open-webui/releases/tag/v0.6.31)). Iframe sandbox settings are configurable. Watch [issue 28085](https://github.com/open-webui/open-webui/issues/28085) (HTML entities break rendering): keep the embed HTML free of entities.
9. **Acceptance.** `curl :4000/brain-stack/graph?format=force` returns nodes and links with all six types. `http://localhost:3008` renders the same node count as the 2D map. A `POST /api/event` pulses the node. Idle memory below 200 MB (target, measure it). `lint`, `type-check` and `npm run test` pass for the core-api change.
10. **Fallback.** If the licence file is refused or the tool is abandoned, build step 2 of the ranking (in-house 3D tab using `3d-force-graph`). Steps 4 and 7 carry over unchanged.

## 7. Sources

- Repo files read: `platform/backend/core-api/src/services/brain/graph-builder.ts`, `platform/backend/core-api/src/routes/brain-graph.routes.ts`, `platform/frontend/app/brain-stack/BrainMap.tsx`, `docs/audit/oss-candidates.md`, `docs/legal/THIRD_PARTY_NOTICES.md`, root `LICENSE`, `scripts/port-matrix.sh`.
- Agent Mirror: https://github.com/gnufoo/agent-mirror, https://raw.githubusercontent.com/gnufoo/agent-mirror/main/README.md, https://github.com/gnufoo/agent-mirror/commits/main
- Synaptic: https://synapti.cc/, https://github.com/nomadsgalaxy/Synaptic, https://raw.githubusercontent.com/nomadsgalaxy/Synaptic/main/LICENSE
- Cortex: https://github.com/cdeust/Cortex, https://github.com/cdeust/cortex-viz, LICENSE files linked in section 1
- Agent Memory: https://github.com/rohitg00/agentmemory, https://agentmemory.mintlify.app/docs/viewer, https://agentmemory.mintlify.app/docs/quickstart, https://github.com/Obidel/Agentmemory
- Knowledge Compiler: https://github.com/silentrob/quicky-wiki, https://github.com/bradduy/wiki-knowledge-compiler, https://github.com/zhiwehu/second-brain-graph
- Open WebUI embeds: https://docs.openwebui.com/features/extensibility/plugin/development/rich-ui/, https://github.com/open-webui/open-webui/releases/tag/v0.6.31
- 3d-force-graph licence: https://raw.githubusercontent.com/vasturiano/3d-force-graph/master/LICENSE

Content was rephrased for compliance with licensing restrictions.

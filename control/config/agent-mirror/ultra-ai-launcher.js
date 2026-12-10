'use strict';
/*
 * Ultra AI launcher for gnufoo/agent-mirror (connect-only, upstream files untouched).
 *
 * - binds 127.0.0.1:$PORT (default 3008) instead of 0.0.0.0:3008
 * - replaces the file scanner with Ultra AI's graph:
 *     GET $CORE_API_URL/brain-stack/graph?format=force   (default http://127.0.0.1:4000)
 * - polls every $POLL_MS (10 s) and pushes {type:'graph-diff'} over upstream's WebSocket
 * - serves a rewritten index-3d.html: local three / 3d-force-graph (no CDN, no Google
 *   sign-in script, no web fonts), Ultra AI colours/legend, live graph-diff handler
 * - whitelists routes (upstream serves any file under its dir, incl. ../ traversal)
 * - frame-ancestors for the dashboard iframe, Host/Origin checks (no wildcard CORS)
 * - upstream server.js is loaded unchanged for /api/event, /api/history and the
 *   OpenClaw session watcher (tails ~/.openclaw/agents/main/sessions/*.jsonl locally)
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const WS = require('ws');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 3008;
const HOST = process.env.HOST || '127.0.0.1';
const CORE = (process.env.CORE_API_URL || 'http://127.0.0.1:4000').replace(/\/$/, '');
const POLL_MS = Number(process.env.POLL_MS) || 10000;
const FRAME_ANCESTORS =
  process.env.FRAME_ANCESTORS || "'self' http://localhost:3000 http://127.0.0.1:3000";
const ORIGINS = new Set([
  `http://localhost:${PORT}`,
  `http://127.0.0.1:${PORT}`,
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  ...(process.env.EXTRA_ORIGINS ? process.env.EXTRA_ORIGINS.split(',') : []),
]);
const HOSTS = new Set([`localhost:${PORT}`, `127.0.0.1:${PORT}`]);

const VENDOR = {
  '/vendor/three.min.js': path.join(ROOT, 'node_modules/three/build/three.min.js'),
  '/vendor/3d-force-graph.min.js': path.join(
    ROOT,
    'node_modules/3d-force-graph/dist/3d-force-graph.min.js'
  ),
};

const log = (...a) => console.log('[ua-launcher]', ...a);

// ---------- graph state ----------
const KIND_TYPE = {
  contains: 'contains',
  links: 'references',
  depends: 'references',
  member: 'structural',
  runtime: 'structural',
};
let graph = { nodes: [], edges: [], colors: {} };
const status = { source: `${CORE}/brain-stack/graph?format=force`, lastOk: null, lastError: null, polls: 0 };

function linkKey(l) {
  return `${l.source}|${l.target}|${l.type}`;
}

function convert(force) {
  const colors = {};
  const nodes = force.nodes.map((n) => {
    if (!colors[n.type]) colors[n.type] = n.color;
    const m = n.meta || {};
    const ref = typeof m.path === 'string' ? m.path : n.id.includes(':') ? n.id.split(':').slice(1).join(':') : n.id;
    return {
      id: n.id,
      label: n.name,
      category: n.type,
      type: m.synthetic ? 'category' : 'file',
      size: n.val,
      color: n.color,
      group: n.group,
      ref,
    };
  });
  const edges = force.links.map((l) => ({
    source: l.source,
    target: l.target,
    type: KIND_TYPE[l.kind] || 'contains',
    kind: l.kind,
  }));
  return { nodes, edges, colors };
}

function diff(prev, next) {
  const pn = new Map(prev.nodes.map((n) => [n.id, n]));
  const nn = new Map(next.nodes.map((n) => [n.id, n]));
  const pl = new Map(prev.edges.map((l) => [linkKey(l), l]));
  const nl = new Map(next.edges.map((l) => [linkKey(l), l]));
  return {
    addedNodes: next.nodes.filter((n) => !pn.has(n.id)),
    removedNodes: prev.nodes.filter((n) => !nn.has(n.id)).map((n) => n.id),
    addedLinks: next.edges.filter((l) => !pl.has(linkKey(l))),
    removedLinks: prev.edges.filter((l) => !nl.has(linkKey(l))).map(linkKey),
  };
}

let wss = null;
function broadcast(obj) {
  if (!wss) return;
  const msg = JSON.stringify(obj);
  wss.clients.forEach((c) => c.readyState === WS.OPEN && c.send(msg));
}

async function pollOnce() {
  status.polls++;
  try {
    const res = await fetch(status.source, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`core-api HTTP ${res.status}`);
    const force = await res.json();
    if (!Array.isArray(force.nodes) || !Array.isArray(force.links)) {
      throw new Error('unexpected payload (is format=force deployed on core-api?)');
    }
    const next = convert(force);
    const d = diff(graph, next);
    const changed = d.addedNodes.length || d.removedNodes.length || d.addedLinks.length || d.removedLinks.length;
    graph = next;
    if (changed) {
      log(`graph diff +${d.addedNodes.length}/-${d.removedNodes.length} nodes, +${d.addedLinks.length}/-${d.removedLinks.length} links`);
      broadcast({ type: 'graph-diff', data: d });
    }
    if (status.lastError) log('core-api reachable again');
    status.lastOk = new Date().toISOString();
    status.lastError = null;
  } catch (e) {
    if (status.lastError !== e.message) log('poll failed:', e.message);
    status.lastError = e.message;
  }
}

// ---------- page rewrite ----------
function buildHtml() {
  let h = fs.readFileSync(path.join(ROOT, 'index-3d.html'), 'utf8');
  const must = (cond, what) => {
    if (!cond) log(`WARNING: html rewrite step did not match: ${what}`);
  };
  const rep = (from, to, what) => {
    must(h.includes(from), what);
    h = h.split(from).join(to);
  };
  h = h.replace(/<script src="https:\/\/accounts\.google\.com\/gsi\/client"[^>]*><\/script>\s*/, '');
  rep('//cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js', '/vendor/three.min.js', 'three');
  rep('//unpkg.com/3d-force-graph@1.73.4/dist/3d-force-graph.min.js', '/vendor/3d-force-graph.min.js', '3d-force-graph');
  h = h.replace(/@import url\('https:\/\/fonts\.googleapis\.com[^']*'\);\s*/, '');
  rep("Zero's Memory Graph", 'Ultra AI Brain Stack', 'title');
  rep("ZERO'S MEMORY GRAPH", 'ULTRA AI BRAIN STACK', 'h1');
  // /legacy (2D) needs CDN scripts and is not served; drop the link and the upstream promo footer
  h = h.replace(/<a href="\/legacy"[^>]*>2D View<\/a>\s*/, '');
  h = h.replace(/<a href="https:\/\/github\.com\/gnufoo\/agent-mirror"[^>]*>[^<]*<\/a>\s*<span style="color:#333;"> \| <\/span>\s*<span>Built by Zero<\/span>/, 'Agent Mirror (gnufoo) via Ultra AI');
  // node colour: per-node colour from core-api wins over category colour
  h = h.replace(/CATEGORY_COLORS\[node\.category\]\s*\|\|\s*('#\w+')/g, '(node.color||CATEGORY_COLORS[node.category]||$1)');
  // legend: our node types
  const types = Object.keys(graph.colors);
  const cats = (types.length ? types : ['memory', 'skill', 'agent', 'team', 'component', 'engine'])
    .map((t) => `['${t}','${t[0].toUpperCase()}${t.slice(1)}']`)
    .join(',');
  const before = h;
  h = h.replace(/const cats=\[\[.*?\]\];/, () => `const cats=[${cats}];`);
  must(h !== before, 'legend cats');
  h = h.replace(/<script>\s*\/\/ === CONFIG ===/, (m) => `<script>window.__UA_COLORS=${JSON.stringify(graph.colors)};</script>\n${m}`);
  rep('const ACCESS_COLORS =', 'Object.assign(CATEGORY_COLORS, window.__UA_COLORS||{});\nconst ACCESS_COLORS =', 'colors');
  // events: our ids look like "memory:project/x.md" / meta.path
  rep(
    "if(n.id === 'mem/'+clean || n.id === 'core/'+clean) return n.id;",
    "if(n.id === 'mem/'+clean || n.id === 'core/'+clean) return n.id;\n    if(n.id === clean || n.id.endsWith(':'+clean) || (n.ref && (clean === n.ref || clean.endsWith('/'+n.ref)))) return n.id;",
    'resolveNodeId'
  );
  // live graph diff over the existing WebSocket
  rep(
    "if(msg.type === 'event') handleEvent(msg.data);",
    "if(msg.type === 'event') handleEvent(msg.data); else if(msg.type === 'graph-diff') window.__uaDiff(msg.data);",
    'ws onmessage'
  );
  // history panel: Google sign-in gate removed (server is localhost-only)
  rep('if (authedUser === ALLOWED_EMAIL) {', 'if (true) {', 'history gate');
  const diffScript = `<script>
window.__uaDiff = function(d){
  const key = l => (l.source.id||l.source)+'|'+(l.target.id||l.target)+'|'+l.type;
  const cur = Graph.graphData();
  const rm = new Set(d.removedNodes||[]), rl = new Set(d.removedLinks||[]);
  const nodes = cur.nodes.filter(n => !rm.has(n.id));
  const have = new Set(nodes.map(n => n.id));
  for (const n of d.addedNodes||[]) if (!have.has(n.id)) nodes.push(n);
  const links = cur.links.filter(l => !rl.has(key(l)) && !rm.has(l.source.id||l.source) && !rm.has(l.target.id||l.target));
  const hk = new Set(links.map(key));
  for (const l of d.addedLinks||[]) if (!hk.has(key(l))) links.push(Object.assign({}, l));
  graphData = {nodes: nodes, links: links};
  Graph.graphData(graphData);
  document.getElementById('nodeCount').textContent = nodes.length;
  document.getElementById('edgeCount').textContent = links.length;
};
</script>
</body>`;
  must(h.includes('</body>'), 'body end');
  h = h.replace('</body>', () => diffScript);
  const ext = h.match(/(?:src|href)="(?:https?:)?\/\/[^"]+"|@import url\(['"]?https?:[^)]+\)/g) || [];
  const left = ext.filter((u) => !u.includes('github.com/gnufoo'));
  if (left.length) log('WARNING: external URLs still referenced:', left.join(', '));
  return h;
}

// ---------- wrappers around upstream server.js ----------
function sendJson(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(obj));
}

function wrapHandler(upstream) {
  return (req, res) => {
    const origSet = res.setHeader.bind(res);
    res.setHeader = (k, v) => (/^access-control-allow-origin$/i.test(k) ? res : origSet(k, v));
    const host = req.headers.host;
    if (!host || !HOSTS.has(host)) return sendJson(res, 403, { error: 'bad host' });
    const origin = req.headers.origin;
    if (origin && !ORIGINS.has(origin)) return sendJson(res, 403, { error: 'origin not allowed' });
    if (origin) origSet('Access-Control-Allow-Origin', origin);
    origSet('Content-Security-Policy', `frame-ancestors ${FRAME_ANCESTORS}`);
    origSet('X-Content-Type-Options', 'nosniff');
    origSet('Cache-Control', 'no-store');

    const p = new URL(req.url, 'http://x').pathname;
    const m = req.method;
    if (m === 'OPTIONS') return upstream(req, res);
    if (m === 'GET' || m === 'HEAD') {
      if (p === '/' || p === '/3d' || p === '/3d/') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(buildHtml());
      }
      if (VENDOR[p]) {
        res.writeHead(200, { 'Content-Type': 'application/javascript', 'Cache-Control': 'max-age=3600' });
        return res.end(fs.readFileSync(VENDOR[p]));
      }
      if (p === '/api/graph-data') return sendJson(res, 200, graph);
      if (p === '/api/ua-status') {
        return sendJson(res, 200, { ...status, nodes: graph.nodes.length, links: graph.edges.length, clients: wss ? wss.clients.size : 0 });
      }
      if (p === '/api/history') return upstream(req, res);
    } else if (m === 'POST') {
      if (p === '/api/event') return upstream(req, res);
      if (p === '/api/scan') {
        return pollOnce().then(() => sendJson(res, 200, { ok: !status.lastError, nodes: graph.nodes.length, edges: graph.edges.length, error: status.lastError }));
      }
    }
    res.writeHead(404);
    res.end('Not found');
  };
}

const origCreate = http.createServer;
http.createServer = function (handler) {
  const server = origCreate.call(http, wrapHandler(handler));
  const origListen = server.listen.bind(server);
  server.listen = (port, cb) => origListen(PORT, HOST, cb);
  return server;
};

const OrigServer = WS.Server;
WS.Server = class extends OrigServer {
  constructor(opts, cb) {
    super(
      { ...opts, maxPayload: 64 * 1024, verifyClient: (info) => !info.origin || ORIGINS.has(info.origin) },
      cb
    );
    wss = this;
  }
};

pollOnce().finally(() => {
  setInterval(pollOnce, POLL_MS).unref();
  require('./server.js'); // upstream, unchanged
  log(`listening on http://${HOST}:${PORT}  source=${status.source}  poll=${POLL_MS}ms`);
});

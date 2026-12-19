// ╔══════════════════════════════════════════════════════════════════════════╗
// ║                                                                          ║
// ║   ██╗   ██╗ ██╗     ███████╗ ██████╗   █████╗            █████╗  ██╗     ║
// ║   ██║   ██║ ██║    ╚══██╔══╝ ██╔══██╗ ██╔══██╗          ██╔══██╗ ██║     ║
// ║   ██║   ██║ ██║       ██║    ██████╔╝ ███████║          ███████║ ██║     ║
// ║  ╚██╗   ██╔╝██║       ██║    ██╔══██║ ██╔══██║          ██╔══██║ ██║     ║
// ║    ╚████╔╝  ███████╗  ██║    ██║  ██║ ██║  ██║          ██║  ██║ ██║     ║
// ║     ╚═══╝   ╚══════╝  ╚═╝    ╚═╝  ╚═╝ ╚═╝  ╚═╝          ╚═╝  ╚═╝ ╚═╝     ║
// ║                                                                          ║
// ║ Project   : Ultra AI — Proprietary AI Platform                           ║
// ║ Developer : Ultra Cube Tech — ucubetech.com                              ║
// ║ Team      : Ultra Zone Team — ultra-zone.ucubetech.com                   ║
// ║ GitHub Org: github.com/Ultra-Cube                                        ║
// ║ Repository: github.com/Ultra-Cube/Ultra-AI                               ║
// ║ Copyright : (c) Ultra Cube Tech — All rights reserved                    ║
// ║ [UCUBETECH-COPYRIGHT]                                                    ║
// ║                                                                          ║
// ╚══════════════════════════════════════════════════════════════════════════╝

/* Interactive architecture diagram. Nodes are keyboard focusable; hover or
   focus previews a component, click or Enter pins it. "Trace" replays a
   request along the real data path. */
(function () {
  'use strict';
  var UA = window.UA;
  var host = document.getElementById('archSvg');
  if (!host) return;
  var t = UA.t;
  var NS = 'http://www.w3.org/2000/svg';
  var W = 1000;
  var H = 560;
  var NW = 170;
  var NH = 64;

  // id, label, port line, x, y, width, external?
  var NODES = [
    ['owui', 'Open WebUI', ':8080 · v0.13.3', 60, 40],
    ['front', 'Ultra frontend', ':3000 · Next.js', 250, 40],
    ['desk', 'Desktop · VS Code', 'installer + .vsix', 440, 40],
    ['prom', 'Prometheus', ':9090 · Grafana :3001', 780, 40],
    ['bridge', 'desktop-bridge', ':19477 · JSON-RPC', 60, 170],
    ['core', 'core-api', ':4000 · Agent OS · policy', 330, 170, 300],
    ['gw', 'model-gateway', ':4100', 770, 170],
    ['hermes', 'Hermes', ':9119 · 5 teams', 60, 310],
    ['claw', 'OpenClaw', ':18789', 250, 310],
    ['n8n', 'n8n', ':5678 · 7 workflows', 440, 310],
    ['omni', 'OmniRoute', ':20128 · /v1', 630, 310],
    ['cloud', 'Cloud models', 'API keys needed', 820, 310, 140, true],
    ['cortex', 'Cortex viz', ':3010 · pgvector', 60, 450],
    ['ollama', 'Ollama', ':11434 · local models', 630, 450],
  ];
  var LAYERS = [
    ['l0', 'Interfaces', 40],
    ['l1', 'Control plane', 170],
    ['l2', 'Agents, automation, routing', 310],
    ['l3', 'Memory and local models', 450],
  ];
  // from, to, label
  var EDGES = [
    ['owui', 'core'],
    ['front', 'core'],
    ['desk', 'core'],
    ['prom', 'core'],
    ['core', 'bridge'],
    ['core', 'gw'],
    ['core', 'hermes'],
    ['core', 'n8n'],
    ['core', 'omni'],
    ['gw', 'omni'],
    ['bridge', 'hermes'],
    ['hermes', 'claw'],
    ['hermes', 'omni'],
    ['hermes', 'cortex'],
    ['omni', 'ollama'],
    ['omni', 'cloud'],
  ];
  var TRACES = {
    chat: [
      ['owui', 'core'],
      ['core', 'omni'],
      ['omni', 'ollama'],
    ],
    team: [
      ['owui', 'core'],
      ['core', 'bridge'],
      ['bridge', 'hermes'],
      ['hermes', 'omni'],
      ['omni', 'ollama'],
    ],
  };

  var byId = {};
  NODES.forEach(function (n) {
    byId[n[0]] = {
      id: n[0],
      label: n[1],
      port: n[2],
      x: n[3],
      y: n[4],
      w: n[5] || NW,
      ext: n[6],
    };
  });

  function mk(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) {
      e.setAttribute(k, attrs[k]);
    });
    if (parent) parent.appendChild(e);
    return e;
  }
  var svg = mk('svg', {
    viewBox: '0 0 ' + W + ' ' + H,
    class: 'arch__svg',
    role: 'group',
    'aria-label': t('arch_svg_label'),
  });
  host.appendChild(svg);

  var gBands = mk('g', {}, svg);
  var gEdges = mk('g', {}, svg);
  var gNodes = mk('g', {}, svg);
  var gPkt = mk('g', {}, svg);

  var layerEls = [];
  LAYERS.forEach(function (l) {
    mk(
      'rect',
      {
        class: 'band',
        x: 10,
        y: l[2] - 28,
        width: 980,
        height: NH + 40,
        rx: 18,
      },
      gBands
    );
    var tx = mk('text', { class: 'layer', x: 26, y: l[2] - 12 }, gBands);
    tx.setAttribute('data-i18n', 'arch_' + l[0]);
    tx.textContent = t('arch_' + l[0]);
    layerEls.push(tx);
  });

  function anchor(n, side) {
    if (side === 'b') return [n.x + n.w / 2, n.y + NH];
    if (side === 't') return [n.x + n.w / 2, n.y];
    if (side === 'r') return [n.x + n.w, n.y + NH / 2];
    return [n.x, n.y + NH / 2];
  }
  var edgeEls = {};
  var adj = {};
  EDGES.forEach(function (e) {
    var a = byId[e[0]];
    var b = byId[e[1]];
    var p1;
    var p2;
    var d;
    if (Math.abs(a.y - b.y) < 10) {
      var left = a.x < b.x;
      var gap = left ? b.x - (a.x + a.w) : a.x - (b.x + b.w);
      if (gap > 250) {
        // long same-row link: arc beneath the row so it never crosses nodes
        p1 = anchor(a, 'b');
        p2 = anchor(b, 'b');
        d =
          'M' +
          p1[0] +
          ' ' +
          p1[1] +
          'C' +
          p1[0] +
          ' ' +
          (p1[1] + 62) +
          ' ' +
          p2[0] +
          ' ' +
          (p2[1] + 62) +
          ' ' +
          p2[0] +
          ' ' +
          p2[1];
      } else {
        p1 = anchor(a, left ? 'r' : 'l');
        p2 = anchor(b, left ? 'l' : 'r');
        d = 'M' + p1[0] + ' ' + p1[1] + 'L' + p2[0] + ' ' + p2[1];
      }
    } else {
      var down = b.y > a.y;
      p1 = anchor(a, down ? 'b' : 't');
      p2 = anchor(b, down ? 't' : 'b');
      var my = (p1[1] + p2[1]) / 2;
      d =
        'M' +
        p1[0] +
        ' ' +
        p1[1] +
        'C' +
        p1[0] +
        ' ' +
        my +
        ' ' +
        p2[0] +
        ' ' +
        my +
        ' ' +
        p2[0] +
        ' ' +
        p2[1];
    }
    var path = mk('path', { class: 'edge', d: d }, gEdges);
    edgeEls[e[0] + '>' + e[1]] = path;
    (adj[e[0]] = adj[e[0]] || []).push(e[1]);
    (adj[e[1]] = adj[e[1]] || []).push(e[0]);
  });

  var nodeEls = {};
  NODES.forEach(function (n) {
    var o = byId[n[0]];
    var g = mk(
      'g',
      {
        class: 'node' + (o.ext ? ' node--ext' : ''),
        tabindex: 0,
        role: 'button',
        'data-id': o.id,
        'aria-label': o.label + ' ' + o.port,
        transform: 'translate(' + o.x + ' ' + o.y + ')',
      },
      gNodes
    );
    mk('rect', { width: o.w, height: NH, rx: 16 }, g);
    var l = mk('text', { x: 16, y: 27 }, g);
    l.textContent = o.label;
    var p = mk('text', { class: 'port', x: 16, y: 47 }, g);
    p.textContent = o.port;
    nodeEls[o.id] = g;
    g.addEventListener('mouseenter', function () {
      if (!pinned) show(o.id, true);
    });
    g.addEventListener('mouseleave', function () {
      if (!pinned) show(def, true);
    });
    g.addEventListener('focus', function () {
      if (!pinned) show(o.id, true);
    });
    g.addEventListener('click', function () {
      pinned = pinned === o.id ? null : o.id;
      show(pinned || def);
    });
    g.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        g.dispatchEvent(new Event('click'));
      }
    });
  });

  // detail panel
  var panel = {
    name: document.getElementById('archName'),
    port: document.getElementById('archPort'),
    desc: document.getElementById('archDesc'),
    links: document.getElementById('archLinks'),
  };
  var def = 'core';
  var pinned = null;
  var current = def;
  function show(id, soft) {
    current = id;
    var o = byId[id];
    Object.keys(nodeEls).forEach(function (k) {
      nodeEls[k].classList.toggle('is-sel', k === id);
    });
    svg.classList.add('has-sel');
    Object.keys(edgeEls).forEach(function (k) {
      var parts = k.split('>');
      edgeEls[k].classList.toggle('is-hot', parts[0] === id || parts[1] === id);
    });
    if (panel.name) {
      panel.name.textContent = o.label;
      panel.port.textContent = o.port;
      panel.desc.textContent = t('arch_' + id + '_d');
      panel.links.textContent = '';
      (adj[id] || []).forEach(function (n) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip';
        b.textContent = byId[n].label;
        b.addEventListener('click', function () {
          pinned = n;
          show(n);
          if (nodeEls[n]) nodeEls[n].focus({ preventScroll: true });
        });
        panel.links.appendChild(b);
      });
    }
    return soft;
  }

  // request trace
  var tracing = false;
  var capEl = document.getElementById('traceCaption');
  function reset() {
    Object.keys(nodeEls).forEach(function (k) {
      nodeEls[k].classList.remove('is-lit', 'is-dim');
    });
    gPkt.textContent = '';
  }
  function trace(name) {
    if (tracing) return;
    var steps = TRACES[name];
    if (!steps) return;
    tracing = true;
    pinned = null;
    reset();
    svg.classList.add('has-sel');
    Object.keys(edgeEls).forEach(function (k) {
      edgeEls[k].classList.remove('is-hot');
    });
    Object.keys(nodeEls).forEach(function (k) {
      nodeEls[k].classList.remove('is-sel');
      nodeEls[k].classList.add('is-dim');
    });
    var i = 0;
    function lit(id) {
      nodeEls[id].classList.remove('is-dim');
      nodeEls[id].classList.add('is-lit');
    }
    function caption(n) {
      if (capEl) capEl.textContent = t('trace_' + name + '_' + n);
    }
    function done() {
      tracing = false;
      setTimeout(function () {
        if (tracing) return;
        reset();
        Object.keys(nodeEls).forEach(function (k) {
          nodeEls[k].classList.remove('is-dim');
        });
        show(def);
      }, 2200);
    }
    lit(steps[0][0]);
    if (UA.reduce) {
      steps.forEach(function (s, k) {
        lit(s[1]);
        edgeEls[s[0] + '>' + s[1]].classList.add('is-hot');
      });
      if (capEl) capEl.textContent = t('trace_' + name + '_done');
      done();
      return;
    }
    caption(0);
    function next() {
      if (i >= steps.length) {
        if (capEl) capEl.textContent = t('trace_' + name + '_done');
        done();
        return;
      }
      var s = steps[i];
      var path = edgeEls[s[0] + '>' + s[1]];
      path.classList.add('is-hot');
      caption(i);
      var len = path.getTotalLength();
      var dot = mk('circle', { class: 'pkt', r: 6 }, gPkt);
      var t0 = null;
      function tick(ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min(1, (ts - t0) / 900);
        var pt = path.getPointAtLength(len * p);
        dot.setAttribute('cx', pt.x);
        dot.setAttribute('cy', pt.y);
        if (p < 1) requestAnimationFrame(tick);
        else {
          gPkt.removeChild(dot);
          lit(s[1]);
          i++;
          setTimeout(next, 250);
        }
      }
      requestAnimationFrame(tick);
    }
    next();
  }
  UA.$$('[data-trace]').forEach(function (b) {
    b.addEventListener('click', function () {
      trace(b.getAttribute('data-trace'));
    });
  });

  document.addEventListener('ua:lang', function () {
    layerEls.forEach(function (el, i) {
      el.textContent = t('arch_' + LAYERS[i][0]);
    });
    svg.setAttribute('aria-label', t('arch_svg_label'));
    show(current);
  });
  show(def);
})();

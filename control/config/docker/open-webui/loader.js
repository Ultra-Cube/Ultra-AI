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

/*
 * Ultra AI control navigation for Open WebUI (loaded via /static/loader.js).
 *
 * - Adds an "Ultra" button to Open WebUI's left sidebar rail (falls back to a
 *   fixed floating launcher if the sidebar is not found).
 * - Opens an Ultra panel: grouped list of every dashboard section; the selected
 *   section is shown in a full-height in-app view (iframe) with a header bar
 *   (title, reload, open in new tab, close).
 * - Deep link: #ultra=<section id>. Esc closes. Last section is remembered.
 * - No network requests of its own, no eval, no innerHTML: DOM is built with
 *   createElement/textContent only.
 */
(function () {
  'use strict';
  if (window.__ultraLoader) return;
  window.__ultraLoader = true;

  var STORE_KEY = 'ultra.panel.last';
  var LOGO = '/static/favicon-96x96.png';

  // Same host the user reached Open WebUI on (Hermes requires localhost/127.0.0.1).
  var HOST = /^(localhost|127\.0\.0\.1)$/.test(location.hostname)
    ? location.hostname
    : 'localhost';
  var DASH = 'http://' + HOST + ':3000';

  // kind: 'dash' = Next.js page (gets ?embed=1), 'frame' = other framable app,
  // 'tab' = forbids framing (X-Frame-Options/CSP), opens in a new tab.
  var GROUPS = [
    {
      title: 'Control',
      items: [
        [
          'project',
          'Project & Updates',
          'dash',
          DASH + '/project',
          'Repository, releases, commits, CI, packages',
        ],
        [
          'dashboard',
          'Dashboard',
          'dash',
          DASH + '/dashboard',
          'Platform overview',
        ],
        [
          'services',
          'Services & Engines',
          'dash',
          DASH + '/services',
          'Engine matrix, start/stop',
        ],
        [
          'agent-os',
          'Agent OS',
          'dash',
          DASH + '/agent-os',
          'Routing and agent overview',
        ],
        [
          'models',
          'Models',
          'dash',
          DASH + '/models',
          'Model policy and entries',
        ],
        [
          'gateway',
          'Model Gateway',
          'dash',
          DASH + '/gateway',
          'Providers and routing',
        ],
        [
          'control-center',
          'Control Center',
          'dash',
          DASH + '/control-center',
          'Operations console',
        ],
        ['skills', 'Skills', 'dash', DASH + '/skills', 'Skill catalogue'],
        ['zeroai', 'Zero AI', 'dash', DASH + '/zeroai', 'Zero AI edge panel'],
        ['agents', 'Agents', 'dash', DASH + '/agents', 'Agent orb scene'],
      ],
    },
    {
      title: 'Brain-Stack',
      items: [
        [
          'brain-map',
          'Map',
          'dash',
          DASH + '/brain-stack?tab=map',
          'Interactive brain map',
        ],
        [
          'brain-3d',
          '3D',
          'dash',
          DASH + '/brain-stack?tab=3d',
          '3D brain graph',
        ],
        [
          'brain-live',
          'Live',
          'dash',
          DASH + '/brain-stack?tab=live',
          'Live agent mirror',
        ],
        [
          'brain-components',
          'Components',
          'dash',
          DASH + '/brain-stack?tab=components',
          'Brain-stack components',
        ],
        [
          'brain-skills',
          'Skills (brain)',
          'dash',
          DASH + '/brain-stack?tab=skills',
          'Brain-stack skills',
        ],
        [
          'brain-prompts',
          'Prompts',
          'dash',
          DASH + '/brain-stack?tab=prompts',
          'Prompt library',
        ],
      ],
    },
    {
      title: 'Agents',
      items: [
        [
          'hermes-teams',
          'Hermes Teams',
          'dash',
          DASH + '/hermes',
          'Teams panel',
        ],
        [
          'hermes-agent',
          'Hermes Agent',
          'dash',
          DASH + '/hermes/agent',
          'Hermes agent chat page (paid model)',
        ],
        [
          'hermes-dashboard',
          'Hermes Dashboard',
          'frame',
          'http://' + HOST + ':9120/',
          'Hermes web dashboard (chat costs money)',
        ],
        [
          'agent-mirror',
          'Agent Mirror',
          'frame',
          'http://' + HOST + ':3008/',
          'Live agent mirror',
        ],
      ],
    },
    {
      title: 'Automation',
      items: [
        [
          'n8n',
          'n8n Workflows',
          'tab',
          'http://' + HOST + ':5678/',
          'Workflow editor (sends X-Frame-Options: sameorigin, opens in a new tab)',
        ],
        [
          'automation',
          'Automation',
          'dash',
          DASH + '/automation',
          'Automation page',
        ],
      ],
    },
    {
      title: 'Ops',
      items: [
        [
          'grafana',
          'Grafana',
          'tab',
          'http://' + HOST + ':3001/',
          'Metrics (forbids framing: opens in a new tab)',
        ],
        [
          'omniroute',
          'OmniRoute Dashboard',
          'tab',
          'http://' + HOST + ':20128/dashboard',
          'Router dashboard (forbids framing: opens in a new tab)',
        ],
        [
          'prometheus',
          'Prometheus',
          'tab',
          'http://' + HOST + ':9090/',
          'Metrics and targets (opens in a new tab)',
        ],
        [
          'alertmanager',
          'Alertmanager',
          'tab',
          'http://' + HOST + ':9093/',
          'Alerts and silences (opens in a new tab)',
        ],
        [
          'cortex-viz',
          'Cortex Viz',
          'tab',
          'http://' + HOST + ':3010/',
          'Brain-Stack memory graph; start with scripts/cortex-viz.sh up (opens in a new tab)',
        ],
      ],
    },
    {
      title: 'System',
      items: [
        [
          'github-repo',
          'GitHub Repository',
          'tab',
          'https://github.com/Ultra-Cube/Ultra-AI',
          'Source, issues and releases (opens in a new tab)',
        ],
        [
          'settings',
          'Settings',
          'dash',
          DASH + '/settings',
          'Platform settings',
        ],
        ['about', 'About', 'dash', DASH + '/about', 'About Ultra AI'],
        ['rights', 'Rights', 'dash', DASH + '/rights', 'Rights and licences'],
        ['customers', 'Customers', 'dash', DASH + '/customers', 'Customers'],
        [
          'integrations',
          'Integrations',
          'dash',
          DASH + '/integrations',
          'Integrations',
        ],
        ['studio', 'Studio', 'dash', DASH + '/studio', 'Studio'],
        [
          'workspace',
          'Workspace',
          'dash',
          DASH + '/workspace',
          'Dashboard workspace',
        ],
        [
          'ultra-zone',
          'Ultra Zone',
          'dash',
          DASH + '/ultra-zone',
          'Ultra Zone team',
        ],
      ],
    },
  ];

  var SECTIONS = {};
  GROUPS.forEach(function (g) {
    g.items.forEach(function (it) {
      SECTIONS[it[0]] = {
        id: it[0],
        title: it[1],
        kind: it[2],
        url: it[3],
        hint: it[4],
        group: g.title,
      };
    });
  });

  function frameUrl(s) {
    if (s.kind !== 'dash') return s.url;
    var u = new URL(s.url);
    u.searchParams.set('embed', '1');
    return u.toString();
  }

  // ---------- styles ----------
  var CSS = [
    ':root{--u-bg:#14161a;--u-card:#1c1f26;--u-card2:#22252d;--u-ink:#e8eaf0;--u-muted:#9aa3b2;--u-acc:#f97316;--u-acc2:#fbbf24;--u-bd:rgba(255,255,255,.08)}',
    '.u-wrap{display:flex;justify-content:center;padding:1px 0}',
    '#ultra-rail-btn{display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;border:0;background:transparent;color:inherit;border-radius:10px;padding:0;width:34px;height:34px;transition:background .15s}',
    '#ultra-rail-btn:hover{background:rgba(249,115,22,.14)}',
    '#ultra-rail-btn img{width:20px;height:20px;object-fit:contain;display:block}',
    '#ultra-rail-btn.active{background:rgba(249,115,22,.22);box-shadow:inset 0 0 0 1px rgba(249,115,22,.55)}',
    '#ultra-rail-btn .u-lbl{display:none;font-size:.875rem}',
    '#ultra-rail-btn.labeled{width:100%;justify-content:flex-start;padding:6px 8px;height:auto}',
    '#ultra-rail-btn.labeled .u-lbl{display:inline}',
    '#ultra-rail-btn.floating{position:fixed;left:10px;bottom:10px;z-index:9998;width:44px;height:44px;background:var(--u-card);border:1px solid var(--u-bd);box-shadow:0 4px 18px rgba(0,0,0,.5)}',
    '#ultra-root{position:fixed;top:0;right:0;bottom:0;left:var(--u-left,0px);z-index:9999;display:none;background:var(--u-bg);color:var(--u-ink);font-family:inherit;font-size:14px;line-height:1.4}',
    '#ultra-root.open{display:flex}',
    '#ultra-root *{box-sizing:border-box}',
    '#ultra-root .u-nav{width:244px;flex-shrink:0;display:flex;flex-direction:column;background:var(--u-card);border-right:1px solid var(--u-bd);min-height:0}',
    '#ultra-root .u-brand{display:flex;align-items:center;gap:10px;padding:14px 14px 10px;font-weight:600;font-size:15px}',
    '#ultra-root .u-brand img{width:26px;height:26px;object-fit:contain}',
    '#ultra-root .u-brand small{display:block;font-weight:400;font-size:11px;color:var(--u-muted)}',
    '#ultra-root .u-scroll{flex:1;overflow-y:auto;padding:0 8px 10px;min-height:0}',
    '#ultra-root .u-grp{padding:12px 8px 4px;font-size:10.5px;letter-spacing:.09em;text-transform:uppercase;color:var(--u-muted)}',
    '#ultra-root .u-item{display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%;text-align:left;border:0;background:transparent;color:var(--u-ink);padding:6px 10px;border-radius:8px;cursor:pointer;font:inherit}',
    '#ultra-root .u-item:hover{background:var(--u-card2)}',
    '#ultra-root .u-item.sel{background:rgba(249,115,22,.16);color:var(--u-acc2);box-shadow:inset 2px 0 0 var(--u-acc)}',
    '#ultra-root .u-ext{font-size:11px;color:var(--u-muted)}',
    '#ultra-root .u-foot{padding:8px 14px;border-top:1px solid var(--u-bd);font-size:11px;color:var(--u-muted)}',
    '#ultra-root .u-main{flex:1;min-width:0;display:flex;flex-direction:column}',
    '#ultra-root .u-bar{display:flex;align-items:center;gap:8px;height:46px;padding:0 12px 0 16px;background:var(--u-card);border-bottom:1px solid var(--u-bd);flex-shrink:0}',
    '#ultra-root .u-title{font-weight:600;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#ultra-root .u-crumb{color:var(--u-muted);font-size:12px;white-space:nowrap}',
    '#ultra-root .u-sp{flex:1}',
    '#ultra-root .u-btn{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--u-bd);background:var(--u-card2);color:var(--u-ink);border-radius:8px;padding:5px 10px;cursor:pointer;font:inherit;font-size:13px}',
    '#ultra-root .u-btn:hover{border-color:rgba(249,115,22,.6);color:var(--u-acc2)}',
    '#ultra-root .u-btn.primary{background:var(--u-acc);border-color:var(--u-acc);color:#14161a;font-weight:600}',
    '#ultra-root .u-btn.primary:hover{background:var(--u-acc2);border-color:var(--u-acc2);color:#14161a}',
    '#ultra-root .u-body{position:relative;flex:1;min-height:0;background:var(--u-bg)}',
    '#ultra-root iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:var(--u-bg);color-scheme:dark}',
    '#ultra-root .u-loading{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:var(--u-muted);background:var(--u-bg);pointer-events:none;transition:opacity .2s}',
    '#ultra-root .u-loading.done{opacity:0}',
    '#ultra-root .u-pad{position:absolute;inset:0;overflow:auto;padding:26px 30px}',
    '#ultra-root h2{margin:0 0 4px;font-size:20px;font-weight:600}',
    '#ultra-root .u-sub{color:var(--u-muted);margin:0 0 18px}',
    '#ultra-root .u-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px;margin-bottom:6px}',
    '#ultra-root .u-card{display:block;text-align:left;border:1px solid var(--u-bd);background:var(--u-card);color:var(--u-ink);border-radius:12px;padding:12px 14px;cursor:pointer;font:inherit}',
    '#ultra-root .u-card:hover{border-color:rgba(249,115,22,.6);background:var(--u-card2)}',
    '#ultra-root .u-card b{display:block;font-weight:600}',
    '#ultra-root .u-card span{display:block;margin-top:2px;font-size:12px;color:var(--u-muted)}',
    '#ultra-root .u-gt{margin:20px 0 8px;font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:var(--u-acc2)}',
    '#ultra-root .u-note{max-width:520px;margin:12vh auto 0;text-align:center}',
    '#ultra-root .u-note p{color:var(--u-muted);margin:8px 0 18px}',
    '@media (max-width:760px){#ultra-root{left:0}#ultra-root .u-nav{width:176px}#ultra-root .u-crumb{display:none}}',
  ].join('\n');

  function injectStyle() {
    if (document.getElementById('ultra-style')) return;
    var st = document.createElement('style');
    st.id = 'ultra-style';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  // ---------- panel ----------
  var root,
    titleEl,
    crumbEl,
    bodyEl,
    navItems = {},
    current = null,
    frameEl = null;

  function readLast() {
    try {
      return localStorage.getItem(STORE_KEY);
    } catch (e) {
      return null;
    }
  }
  function saveLast(id) {
    try {
      localStorage.setItem(STORE_KEY, id);
    } catch (e) {
      /* ignore */
    }
  }

  function buildPanel() {
    if (root) return;
    root = el('div');
    root.id = 'ultra-root';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-label', 'Ultra control panel');

    var nav = el('div', 'u-nav');
    var brand = el('div', 'u-brand');
    var logo = document.createElement('img');
    logo.src = LOGO;
    logo.alt = '';
    var bt = el('div', null, 'Ultra AI');
    bt.appendChild(el('small', null, 'Control panel'));
    brand.appendChild(logo);
    brand.appendChild(bt);
    nav.appendChild(brand);

    var scroll = el('div', 'u-scroll');
    var home = el('button', 'u-item', 'Launchpad');
    home.type = 'button';
    home.addEventListener('click', function () {
      showHome();
    });
    navItems.__home = home;
    scroll.appendChild(home);
    GROUPS.forEach(function (g) {
      scroll.appendChild(el('div', 'u-grp', g.title));
      g.items.forEach(function (it) {
        var s = SECTIONS[it[0]];
        var b = el('button', 'u-item');
        b.type = 'button';
        b.appendChild(el('span', null, s.title));
        if (s.kind === 'tab') b.appendChild(el('span', 'u-ext', '\u2197'));
        b.title = s.hint;
        b.addEventListener('click', function () {
          openSection(s.id);
        });
        navItems[s.id] = b;
        scroll.appendChild(b);
      });
    });
    nav.appendChild(scroll);
    nav.appendChild(
      el('div', 'u-foot', 'Shell: Open WebUI \u00b7 Ultra Cube Tech')
    );

    var main = el('div', 'u-main');
    var bar = el('div', 'u-bar');
    titleEl = el('div', 'u-title', 'Ultra AI');
    crumbEl = el('div', 'u-crumb', '');
    var sp = el('div', 'u-sp');
    var reload = el('button', 'u-btn', 'Reload');
    reload.type = 'button';
    reload.title = 'Reload this view';
    reload.addEventListener('click', reloadView);
    var ext = el('button', 'u-btn', 'New tab \u2197');
    ext.type = 'button';
    ext.title = 'Open in a new tab';
    ext.addEventListener('click', function () {
      if (current) window.open(SECTIONS[current].url, '_blank', 'noopener');
    });
    var close = el('button', 'u-btn primary', 'Back to chat');
    close.type = 'button';
    close.title = 'Close (Esc)';
    close.addEventListener('click', closePanel);
    [titleEl, crumbEl, sp, reload, ext, close].forEach(function (n) {
      bar.appendChild(n);
    });
    bodyEl = el('div', 'u-body');
    main.appendChild(bar);
    main.appendChild(bodyEl);

    root.appendChild(nav);
    root.appendChild(main);
    document.body.appendChild(root);
  }

  function clearBody() {
    frameEl = null;
    while (bodyEl.firstChild) bodyEl.removeChild(bodyEl.firstChild);
  }

  function markSelected(id) {
    Object.keys(navItems).forEach(function (k) {
      navItems[k].classList.toggle('sel', k === id);
    });
  }

  function showHome() {
    current = null;
    markSelected('__home');
    titleEl.textContent = 'Launchpad';
    crumbEl.textContent = 'Every Ultra dashboard section';
    clearBody();
    setHash('');
    var pad = el('div', 'u-pad');
    pad.appendChild(el('h2', null, 'Ultra AI control panel'));
    pad.appendChild(
      el(
        'p',
        'u-sub',
        'Open WebUI is the shell. Pick a section to open it in this view.'
      )
    );
    GROUPS.forEach(function (g) {
      pad.appendChild(el('div', 'u-gt', g.title));
      var grid = el('div', 'u-grid');
      g.items.forEach(function (it) {
        var s = SECTIONS[it[0]];
        var c = el('button', 'u-card');
        c.type = 'button';
        c.appendChild(
          el('b', null, s.title + (s.kind === 'tab' ? ' \u2197' : ''))
        );
        c.appendChild(el('span', null, s.hint));
        c.addEventListener('click', function () {
          openSection(s.id);
        });
        grid.appendChild(c);
      });
      pad.appendChild(grid);
    });
    bodyEl.appendChild(pad);
  }

  function showTabNotice(s) {
    var pad = el('div', 'u-pad');
    var box = el('div', 'u-note');
    box.appendChild(el('h2', null, s.title));
    box.appendChild(
      el(
        'p',
        null,
        'This application forbids being shown inside another page (X-Frame-Options / frame-ancestors), so it opens in its own browser tab.'
      )
    );
    var b = el('button', 'u-btn primary', 'Open ' + s.title + ' \u2197');
    b.type = 'button';
    b.addEventListener('click', function () {
      window.open(s.url, '_blank', 'noopener');
    });
    box.appendChild(b);
    pad.appendChild(box);
    bodyEl.appendChild(pad);
  }

  function showFrame(s) {
    var f = document.createElement('iframe');
    f.title = s.title;
    f.src = frameUrl(s);
    f.setAttribute('allow', 'clipboard-read; clipboard-write; fullscreen');
    var ld = el('div', 'u-loading', 'Loading ' + s.title + '\u2026');
    f.addEventListener('load', function () {
      ld.classList.add('done');
    });
    bodyEl.appendChild(f);
    bodyEl.appendChild(ld);
    frameEl = f;
  }

  function openSection(id) {
    var s = SECTIONS[id];
    if (!s) return showHome();
    buildPanel();
    positionPanel();
    root.classList.add('open');
    syncButton();
    current = id;
    saveLast(id);
    markSelected(id);
    titleEl.textContent = s.title;
    crumbEl.textContent = s.group;
    clearBody();
    if (s.kind === 'tab') showTabNotice(s);
    else showFrame(s);
    setHash(id);
  }

  function reloadView() {
    if (!current) return;
    var s = SECTIONS[current];
    if (s.kind === 'tab') return;
    clearBody();
    showFrame(s);
  }

  function openPanel() {
    buildPanel();
    positionPanel();
    var last = readLast();
    if (last && SECTIONS[last]) openSection(last);
    else {
      root.classList.add('open');
      syncButton();
      showHome();
    }
  }

  function closePanel() {
    if (!root || !root.classList.contains('open')) return;
    root.classList.remove('open');
    clearBody(); // stop background iframes (3D scenes, live feeds)
    syncButton();
    setHash('');
  }

  function isOpen() {
    return !!root && root.classList.contains('open');
  }

  function setHash(id) {
    var want = id ? '#ultra=' + id : '';
    if (
      location.hash === want ||
      (!want && location.hash.indexOf('#ultra=') !== 0)
    )
      return;
    if (want) {
      location.hash = want;
    } else {
      try {
        history.replaceState(
          history.state,
          '',
          location.pathname + location.search
        );
      } catch (e) {
        /* ignore */
      }
    }
  }

  function hashSection() {
    var m = /^#ultra=([\w-]+)$/.exec(location.hash);
    return m ? m[1] : null;
  }

  function onHash() {
    var id = hashSection();
    if (id && SECTIONS[id]) {
      if (!isOpen() || current !== id) openSection(id);
    } else if (isOpen() && location.hash.indexOf('#ultra=') !== 0) {
      root.classList.remove('open');
      clearBody();
      syncButton();
    }
  }

  // ---------- sidebar button ----------
  var btn = null;

  function buildButton() {
    var b = document.createElement('button');
    b.id = 'ultra-rail-btn';
    b.type = 'button';
    b.title = 'Ultra control panel';
    b.setAttribute('aria-label', 'Ultra control panel');
    var img = document.createElement('img');
    img.src = LOGO;
    img.alt = '';
    b.appendChild(img);
    b.appendChild(el('span', 'u-lbl', 'Ultra'));
    b.addEventListener('click', function () {
      if (isOpen()) closePanel();
      else openPanel();
    });
    return b;
  }

  function syncButton() {
    if (btn) btn.classList.toggle('active', isOpen());
  }

  function findAnchor() {
    var sb = document.getElementById('sidebar');
    if (!sb) return null;
    return (
      sb.querySelector('#sidebar-workspace-button') ||
      sb.querySelector('a[href="/workspace"]') ||
      sb.querySelector('#sidebar-notes-button') ||
      sb.querySelector('a[href="/notes"]') ||
      sb.querySelector('#sidebar-search-button') ||
      null
    );
  }

  function placeButton() {
    if (!btn) btn = buildButton();
    var a = findAnchor();
    if (a) {
      var node = a;
      while (
        node.parentElement &&
        node.parentElement.id !== 'sidebar' &&
        node.parentElement.children.length === 1
      )
        node = node.parentElement;
      var parent = node.parentElement;
      var labeled = (a.textContent || '').trim().length > 0;
      var wrap = btn.parentElement;
      if (!wrap || !wrap.classList.contains('u-wrap')) {
        wrap = el('div', 'u-wrap');
        wrap.appendChild(btn);
      }
      if (
        wrap.parentElement !== parent ||
        wrap.previousElementSibling !== node
      ) {
        parent.insertBefore(wrap, node.nextSibling);
      }
      btn.classList.toggle('labeled', labeled);
      btn.classList.remove('floating');
    } else if (!btn.classList.contains('floating') || !btn.isConnected) {
      var w = btn.parentElement;
      if (w && w.classList.contains('u-wrap') && w.parentElement)
        w.parentElement.removeChild(w);
      btn.classList.remove('labeled');
      btn.classList.add('floating');
      document.body.appendChild(btn);
    }
    syncButton();
  }

  function positionPanel() {
    if (!root) return;
    var left = 0;
    var sb = document.getElementById('sidebar');
    if (sb && window.innerWidth > 760) {
      var r = sb.getBoundingClientRect();
      if (r.width > 0) left = Math.round(r.right);
    }
    root.style.setProperty('--u-left', left + 'px');
  }

  // ---------- lifecycle ----------
  var scheduled = false;
  function tick() {
    scheduled = false;
    injectStyle();
    placeButton();
    if (isOpen()) positionPanel();
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    (window.requestAnimationFrame || window.setTimeout)(tick, 50);
  }

  function init() {
    injectStyle();
    placeButton();
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var t = muts[i].target;
        if (
          t &&
          t.nodeType === 1 &&
          (t.id === 'ultra-root' || (t.closest && t.closest('#ultra-root')))
        )
          continue;
        schedule();
        return;
      }
    }).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('hashchange', onHash);
    window.addEventListener('popstate', onHash);
    document.addEventListener(
      'keydown',
      function (e) {
        if (e.key === 'Escape' && isOpen()) {
          e.preventDefault();
          closePanel();
        }
      },
      true
    );
    var id = hashSection();
    if (id && SECTIONS[id]) openSection(id);
  }

  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init);
})();

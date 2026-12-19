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

/* Live GitHub data: latest release, release list, CI status.
   Cached in sessionStorage (10 min) to stay inside the anonymous API limit.
   All text from the API is inserted with textContent, never innerHTML. */
(function () {
  'use strict';
  var UA = window.UA;
  var t = UA.t;
  var $ = UA.$;
  var REPO = 'Ultra-Cube/Ultra-AI';
  var API = 'https://api.github.com/repos/' + REPO;
  var TTL = 10 * 60 * 1000;

  function cached(key, url) {
    try {
      var raw = sessionStorage.getItem(key);
      if (raw) {
        var o = JSON.parse(raw);
        if (Date.now() - o.t < TTL) return Promise.resolve(o.d);
      }
    } catch (e) {}
    return fetch(url, { headers: { Accept: 'application/vnd.github+json' } })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (d) {
        try {
          sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d: d }));
        } catch (e) {}
        return d;
      });
  }
  var relP = null;
  function releases() {
    if (!relP) {
      relP = cached('ua-gh-rel', API + '/releases?per_page=30').then(
        function (l) {
          return l.filter(function (r) {
            return !r.draft;
          });
        }
      );
    }
    return relP;
  }
  function latestOf(list) {
    for (var i = 0; i < list.length; i++)
      if (!list[i].prerelease) return list[i];
    return list[0];
  }
  UA.gh = { releases: releases, latestOf: latestOf };

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function fmtDate(s) {
    try {
      return new Date(s).toLocaleDateString(UA.lang === 'ar' ? 'ar' : 'en-GB', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch (e) {
      return s || '';
    }
  }
  function fmtSize(n) {
    if (n >= 1048576) return (n / 1048576).toFixed(1) + ' MB';
    if (n >= 1024) return Math.round(n / 1024) + ' KB';
    return n + ' B';
  }
  function platform() {
    var p =
      (navigator.userAgentData && navigator.userAgentData.platform) ||
      navigator.platform ||
      '';
    var ua = navigator.userAgent || '';
    if (/win/i.test(p) || /Windows/.test(ua)) return 'windows';
    if (/mac|iphone|ipad/i.test(p) || /Mac OS/.test(ua)) return 'mac';
    if (/linux|x11|android/i.test(p) || /Linux|Android/.test(ua))
      return 'linux';
    return 'other';
  }
  var PLAT = platform();

  /* ---------- shared bits: footer + version holders ---------- */
  var state = { list: null, failed: false };

  function paintVersion() {
    var foot = $('#footRelease');
    var r = state.list && latestOf(state.list);
    if (foot) {
      var span = foot.querySelector('span:last-child');
      if (r) {
        span.removeAttribute('data-i18n');
        span.textContent = t('foot_release', { v: r.tag_name });
      } else if (state.failed) {
        span.removeAttribute('data-i18n');
        span.textContent = t('foot_release_fail');
      }
    }
    UA.$$('[data-live="version"]').forEach(function (n) {
      if (r) n.textContent = r.tag_name;
    });
    UA.$$('[data-live="date"]').forEach(function (n) {
      if (r) n.textContent = fmtDate(r.published_at || r.created_at);
    });
    UA.$$('[data-live="assets"]').forEach(function (n) {
      if (r) n.textContent = String((r.assets || []).length);
    });
    UA.$$('[data-live="count"]').forEach(function (n) {
      if (state.list) n.textContent = String(state.list.length);
    });
  }

  /* ---------- CI badge ---------- */
  function ci() {
    var box = $('#ciBadge');
    if (!box) return;
    var url = 'https://github.com/' + REPO + '/actions/workflows/ci.yml';
    function paint(cls, key, vars) {
      box.className = 'badge ' + cls;
      box.href = url;
      box.textContent = '';
      box.appendChild(el('i'));
      box.appendChild(el('span', null, t(key, vars)));
      box.setAttribute('data-ci', key);
    }
    cached(
      'ua-gh-ci',
      API + '/actions/workflows/ci.yml/runs?branch=Release%2FDev&per_page=1'
    )
      .then(function (d) {
        var run = d.workflow_runs && d.workflow_runs[0];
        if (!run) return paint('', 'ci_unknown');
        if (run.status !== 'completed')
          return paint('badge--prog', 'ci_running');
        if (run.conclusion === 'success') return paint('badge--ok', 'ci_pass');
        paint('badge--blk', 'ci_fail');
      })
      .catch(function () {
        paint('', 'ci_unknown');
      });
  }

  /* ---------- download page ---------- */
  var TYPES = [
    'skills',
    'devin-skills',
    'openwebui-bundle',
    'openwebui-import',
    'docker-stack',
    'compose-bundle',
    'automation',
    'n8n-bundle',
    'openapi-bundle',
    'desktop-bridge',
    'control-plane',
    'docs',
    'source-core',
  ];
  function kind(name) {
    var n = name.toLowerCase();
    if (/\.exe$|\.msi$/.test(n) || /^ultraai-desktop.*\.zip$/.test(n))
      return 'g_desktop';
    if (/\.vsix$/.test(n)) return 'g_vsix';
    if (
      /sha256sums|sbom|manifest\.json|release_notes|\.sha256$|\.sig$|\.asc$/.test(
        n
      )
    )
      return 'g_sums';
    return 'g_pkgs';
  }
  function describe(name) {
    var n = name.toLowerCase();
    if (/setup.*\.exe$/.test(n)) return t('as_setup');
    if (/^ultraai-desktop.*\.zip$/.test(n)) return t('as_desktopzip');
    if (/\.vsix$/.test(n)) return t('as_vsix');
    if (/sha256sums/.test(n)) return t('as_sums');
    if (/sbom/.test(n)) return t('as_sbom');
    if (/manifest\.json/.test(n)) return t('as_manifest');
    if (/release_notes/.test(n)) return t('as_notes');
    var m = n.match(/^ultra-ai-(.+?)-v?\d/);
    if (m && TYPES.indexOf(m[1]) > -1) return t('pk_' + m[1]);
    return '';
  }
  function pickRecommended(assets) {
    function find(re) {
      for (var i = 0; i < assets.length; i++)
        if (re.test(assets[i].name)) return assets[i];
      return null;
    }
    if (PLAT === 'windows')
      return find(/setup.*\.exe$/i) || find(/^ultraai-desktop.*\.zip$/i);
    return find(/ultra-ai-docker-stack/i) || find(/ultra-ai-source-core/i);
  }
  var sums = null;
  function parseSums(text) {
    var map = {};
    text.split(/\r?\n/).forEach(function (l) {
      var m = l.match(/^([a-f0-9]{64})\s+\*?(.+)$/i);
      if (m) map[m[2].trim()] = m[1].toLowerCase();
    });
    return map;
  }
  function hashOf(a) {
    if (a.digest && /^sha256:/.test(a.digest)) return a.digest.slice(7);
    return (sums && sums[a.name]) || '';
  }

  function renderDownload() {
    var root = $('#dlRoot');
    if (!root) return;
    var meta = $('#dlMeta');
    var rec = $('#recRoot');
    var fb = $('#dlFallback');
    var r = state.list && latestOf(state.list);
    root.textContent = '';
    if (!r || !r.assets || !r.assets.length) {
      if (fb) fb.hidden = false;
      if (meta)
        meta.textContent = state.failed ? t('dl_failed') : t('dl_loading');
      return;
    }
    if (fb) fb.hidden = true;
    if (meta)
      meta.textContent =
        t('dl_latest') +
        ': ' +
        (r.name || r.tag_name) +
        ' · ' +
        fmtDate(r.published_at);
    var recommended = pickRecommended(r.assets);

    // recommended panel
    if (rec) {
      rec.textContent = '';
      var h = el('p', 'eyebrow');
      h.appendChild(el('span', 'eyebrow__dot'));
      h.appendChild(el('span', null, t('rec_for_' + PLAT)));
      rec.appendChild(h);
      if (recommended) {
        rec.appendChild(el('p', 'rec__big', recommended.name));
        rec.appendChild(
          el(
            'p',
            'muted',
            describe(recommended.name) + ' · ' + fmtSize(recommended.size)
          )
        );
        var a = el('a', 'btn btn--primary');
        a.href = recommended.browser_download_url;
        a.rel = 'noopener';
        a.appendChild(el('span', null, t('dl_button', { v: r.tag_name })));
        var ico = el('span', 'btn__ico');
        ico.innerHTML =
          '<svg class="ic" aria-hidden="true"><use href="#i-download"/></svg>';
        a.appendChild(ico);
        rec.appendChild(a);
      } else {
        rec.appendChild(el('p', 'rec__big', t('dl_no_win_h')));
        rec.appendChild(el('p', 'muted', t('dl_no_win')));
        var b = el('a', 'btn btn--primary');
        b.href = r.html_url;
        b.rel = 'noopener';
        b.appendChild(el('span', null, t('dl_all')));
        var ico2 = el('span', 'btn__ico');
        ico2.innerHTML =
          '<svg class="ic" aria-hidden="true"><use href="#i-arrow-ne"/></svg>';
        b.appendChild(ico2);
        rec.appendChild(b);
      }
    }

    var order = ['g_desktop', 'g_vsix', 'g_pkgs', 'g_sums'];
    var icons = {
      g_desktop: 'monitor',
      g_vsix: 'code',
      g_pkgs: 'layers',
      g_sums: 'shield',
    };
    var groups = {};
    r.assets.forEach(function (a) {
      var g = kind(a.name);
      (groups[g] = groups[g] || []).push(a);
    });
    order.forEach(function (g) {
      if (!groups[g]) return;
      var wrap = el('div', 'asset-group');
      var h3 = el('h3');
      h3.innerHTML =
        '<svg class="ic" aria-hidden="true"><use href="#i-' +
        icons[g] +
        '"/></svg>';
      h3.appendChild(el('span', null, t(g)));
      wrap.appendChild(h3);
      var ul = el('ul', 'assets');
      groups[g].forEach(function (a) {
        var li = el(
          'li',
          'asset' + (recommended && a.id === recommended.id ? ' is-rec' : '')
        );
        var link = el('a', 'asset__name', a.name);
        link.href = a.browser_download_url;
        link.rel = 'noopener';
        li.appendChild(link);
        var m = el('div', 'asset__meta');
        if (recommended && a.id === recommended.id)
          m.appendChild(el('span', 'badge badge--ok', t('badge_rec')));
        var d = describe(a.name);
        if (d) m.appendChild(el('span', null, d));
        m.appendChild(el('span', null, fmtSize(a.size)));
        li.appendChild(m);
        var h = hashOf(a);
        if (h) {
          var row = el('div', 'asset__sum');
          row.appendChild(el('span', null, 'sha256'));
          row.appendChild(el('code', null, h));
          var cb = el('button', 'copy copy--sm');
          cb.type = 'button';
          cb.setAttribute('data-copy', h);
          cb.setAttribute('aria-label', t('copy_sha') + ' ' + a.name);
          cb.innerHTML =
            '<svg class="ic ic-copy" aria-hidden="true"><use href="#i-copy"/></svg><svg class="ic ic-ok" aria-hidden="true"><use href="#i-check"/></svg>';
          cb.appendChild(el('span', null, t('copy')));
          row.appendChild(cb);
          li.appendChild(row);
        }
        ul.appendChild(li);
      });
      wrap.appendChild(ul);
      root.appendChild(wrap);
    });

    // all-releases list
    var all = $('#allReleases');
    if (all) {
      all.textContent = '';
      state.list.forEach(function (x) {
        var li = el('li');
        var a = el('a', null, x.name || x.tag_name);
        a.href = x.html_url;
        a.rel = 'noopener';
        li.appendChild(a);
        var info = el('span', 'asset__meta');
        if (x.prerelease)
          info.appendChild(el('span', 'badge badge--warn', t('badge_pre')));
        info.appendChild(
          el('span', null, fmtDate(x.published_at || x.created_at))
        );
        info.appendChild(
          el('span', null, t('n_assets', { n: (x.assets || []).length }))
        );
        li.appendChild(info);
        all.appendChild(li);
      });
    }
  }

  function loadSums(list) {
    var r = latestOf(list);
    if (!r || !$('#dlRoot')) return;
    var needs = r.assets.some(function (a) {
      return !(a.digest && /^sha256:/.test(a.digest));
    });
    if (!needs) return;
    var s = r.assets.filter(function (a) {
      return /^sha256sums$/i.test(a.name);
    })[0];
    if (!s) return;
    fetch(s.browser_download_url)
      .then(function (x) {
        return x.ok ? x.text() : '';
      })
      .then(function (txt) {
        if (txt) {
          sums = parseSums(txt);
          renderDownload();
        }
      })
      .catch(function () {});
  }

  /* ---------- changelog ---------- */
  function inline(text) {
    var frag = document.createDocumentFragment();
    var re =
      /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\((https?:\/\/[^)\s]+)\)|https?:\/\/[^\s)]+)/g;
    var last = 0;
    var m;
    while ((m = re.exec(text))) {
      if (m.index > last)
        frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      var tok = m[0];
      if (tok.charAt(0) === '*') {
        frag.appendChild(el('strong', null, tok.slice(2, -2)));
      } else if (tok.charAt(0) === '`') {
        frag.appendChild(el('code', null, tok.slice(1, -1)));
      } else if (tok.charAt(0) === '[') {
        var a = el('a', null, tok.slice(1, tok.indexOf(']')));
        a.href = m[2];
        a.rel = 'noopener';
        frag.appendChild(a);
      } else {
        var u = el(
          'a',
          null,
          tok.replace(/^https?:\/\/(www\.)?github\.com\//, '')
        );
        u.href = tok;
        u.rel = 'noopener';
        frag.appendChild(u);
      }
      last = m.index + tok.length;
    }
    if (last < text.length)
      frag.appendChild(document.createTextNode(text.slice(last)));
    return frag;
  }
  function notes(md) {
    var box = el('div', 'notes');
    var ul = null;
    String(md || '')
      .split(/\r?\n/)
      .forEach(function (line) {
        var l = line.replace(/\s+$/, '');
        if (!l.trim()) {
          ul = null;
          return;
        }
        var hm = l.match(/^#{1,6}\s+(.*)$/);
        var lm = l.match(/^\s*[-*+]\s+(.*)$/);
        if (hm) {
          ul = null;
          var h = el('h4');
          h.appendChild(inline(hm[1]));
          box.appendChild(h);
        } else if (lm) {
          if (!ul) {
            ul = el('ul');
            box.appendChild(ul);
          }
          var li = el('li');
          li.appendChild(inline(lm[1]));
          ul.appendChild(li);
        } else {
          ul = null;
          var p = el('p');
          p.appendChild(inline(l));
          box.appendChild(p);
        }
      });
    if (!box.childNodes.length)
      box.appendChild(el('p', null, t('log_nonotes')));
    return box;
  }
  function renderLog() {
    var root = $('#logRoot');
    if (!root) return;
    var fb = $('#logFallback');
    var meta = $('#logMeta');
    if (!state.list || !state.list.length) {
      if (fb) fb.hidden = false;
      if (meta)
        meta.textContent = state.failed ? t('log_failed') : t('log_loading');
      return;
    }
    if (fb) fb.hidden = true;
    if (meta) meta.textContent = t('log_count', { n: state.list.length });
    root.textContent = '';
    state.list.forEach(function (r, idx) {
      var li = el('li', 'tl__item');
      var head = el('div', 'tl__head');
      head.appendChild(el('h2', 'tl__ver', r.tag_name));
      if (idx === 0)
        head.appendChild(el('span', 'badge badge--ok', t('badge_latest')));
      if (r.prerelease)
        head.appendChild(el('span', 'badge badge--warn', t('badge_pre')));
      head.appendChild(
        el('span', 'tl__date', fmtDate(r.published_at || r.created_at))
      );
      li.appendChild(head);
      var n = notes(r.body);
      var long = (r.body || '').split(/\r?\n/).length > 14;
      if (long) n.classList.add('is-clamped');
      li.appendChild(n);
      var row = el('div', 'btn-row tl__more');
      if (long) {
        var more = el('button', 'tool', t('log_more'));
        more.type = 'button';
        more.setAttribute('aria-expanded', 'false');
        more.addEventListener('click', function () {
          var c = n.classList.toggle('is-clamped');
          more.setAttribute('aria-expanded', c ? 'false' : 'true');
          more.textContent = t(c ? 'log_more' : 'log_less');
        });
        row.appendChild(more);
      }
      var gh = el('a', 'tool', t('log_on_gh'));
      gh.href = r.html_url;
      gh.rel = 'noopener';
      row.appendChild(gh);
      var cnt = (r.assets || []).length;
      if (cnt)
        row.appendChild(el('span', 'asset__meta', t('n_assets', { n: cnt })));
      li.appendChild(row);
      root.appendChild(li);
    });
  }

  function paintAll() {
    paintVersion();
    renderDownload();
    renderLog();
  }

  releases()
    .then(function (l) {
      state.list = l;
      paintAll();
      loadSums(l);
    })
    .catch(function () {
      state.failed = true;
      paintAll();
    });
  ci();
  document.addEventListener('ua:lang', function () {
    paintAll();
    var b = $('#ciBadge');
    if (b && b.getAttribute('data-ci')) {
      var k = b.getAttribute('data-ci');
      var s = b.querySelector('span');
      if (s) s.textContent = t(k);
    }
  });
})();

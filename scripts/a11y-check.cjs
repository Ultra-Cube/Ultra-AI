#!/usr/bin/env node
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

/**
 * a11y-check.cjs - P5.2 / P5.4 / G5 dependency-free accessibility sweep.
 * Opens every dashboard page in a headless Chromium-family browser
 * (playwright-core + Edge) and checks, without axe:
 *   html-lang, html-dir, document-title, single-h1, heading-order,
 *   img-alt, button-name, link-name, form-label, duplicate-id, contrast (>=4.5:1,
 *   computed-style approximation: text colour vs nearest opaque ancestor
 *   background; gradients/images are skipped).
 * Usage (Windows node, playwright-core installed in PW_DIR):
 *   PW_DIR=%LOCALAPPDATA%\ua-pw node scripts/a11y-check.cjs [--base=http://localhost:3000]
 *       [--pages=/a,/b] [--json=out.json] [--no-contrast] [--no-embed]
 *       [--lang=en|ar]   (ar = RTL pass; also asserts <html lang dir>)
 * Exit 1 when any violation (not warning) is found.
 */
const path = require('path');
const fs = require('fs');
const arg = (n, d) => {
  const h = process.argv.find((a) => a.startsWith(`--${n}=`));
  return h ? h.slice(n.length + 3) : d;
};
const PW_DIR =
  process.env.PW_DIR || path.join(process.env.LOCALAPPDATA || '', 'ua-pw');
const { chromium } = require(
  path.join(PW_DIR, 'node_modules', 'playwright-core')
);
const EXE =
  process.env.BROWSER_EXE ||
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const BASE = arg('base', 'http://localhost:3000');
const DEFAULT_PAGES = [
  '/',
  '/dashboard',
  '/agent-os',
  '/agents',
  '/about',
  '/rights',
  '/automation',
  '/brain-stack',
  '/chat',
  '/control-center',
  '/customers',
  '/gateway',
  '/hermes',
  '/hermes/agent',
  '/integrations',
  '/login',
  '/models',
  '/project',
  '/services',
  '/settings',
  '/skills',
  '/studio',
  '/ultra-zone',
  '/workspace',
  '/zeroai',
];
const PAGES = arg('pages', '') ? arg('pages', '').split(',') : DEFAULT_PAGES;
const CONTRAST = !process.argv.includes('--no-contrast');
// --lang=ar runs the sweep in Arabic/RTL (sets localStorage ultra-lang=ar).
const LANG_CODE = arg('lang', 'en');
// embed=1 makes backgrounds transparent (host shell paints them), so contrast is
// only meaningful with --no-embed; structural checks work in both modes.
const EMBED = !process.argv.includes('--no-embed');

/** Runs inside the page. Returns {violations:[{rule,sel,msg}], warnings:[...]}. */
function inPage(withContrast) {
  const out = { violations: [], warnings: [] };
  const sel = (el) => {
    if (el.id) return `#${el.id}`;
    let s = el.tagName.toLowerCase();
    if (el.classList.length) s += '.' + [...el.classList].slice(0, 2).join('.');
    const txt = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30);
    return txt ? `${s} "${txt}"` : s;
  };
  const v = (rule, el, msg) => out.violations.push({ rule, sel: sel(el), msg });
  const w = (rule, el, msg) => out.warnings.push({ rule, sel: sel(el), msg });
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return (
      cs.visibility !== 'hidden' &&
      cs.display !== 'none' &&
      (r.width > 0 || r.height > 0)
    );
  };
  const textOf = (el) => (el.textContent || '').trim();
  const labelledBy = (el) =>
    (el.getAttribute('aria-labelledby') || '')
      .split(/\s+/)
      .map((id) => document.getElementById(id))
      .filter(Boolean)
      .map(textOf)
      .join(' ')
      .trim();
  const accName = (el) => {
    const al = (el.getAttribute('aria-label') || '').trim();
    if (al) return al;
    const lb = labelledBy(el);
    if (lb) return lb;
    const t = textOf(el);
    if (t) return t;
    const img = el.querySelector(
      'img[alt]:not([alt=""]), svg[aria-label], svg title'
    );
    if (img) return 'img';
    if (el.title && el.title.trim()) return el.title.trim();
    if (
      el.tagName === 'INPUT' &&
      el.value &&
      /^(button|submit|reset)$/.test(el.type)
    )
      return el.value;
    return '';
  };

  const html = document.documentElement;
  if (!html.getAttribute('lang'))
    v('html-lang', html, 'missing lang attribute');
  if (!document.title.trim()) v('document-title', html, 'empty <title>');
  const dir = html.getAttribute('dir');
  if (!dir) w('html-dir', html, 'no dir attribute (ltr assumed)');

  const hs = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(
    visible
  );
  const h1s = hs.filter((h) => h.tagName === 'H1');
  if (h1s.length === 0) w('single-h1', html, 'no visible <h1>');
  if (h1s.length > 1) v('single-h1', h1s[1], `${h1s.length} <h1> elements`);
  let prev = 0;
  for (const h of hs) {
    const lvl = Number(h.getAttribute('aria-level')) || Number(h.tagName[1]);
    if (prev && lvl > prev + 1)
      v('heading-order', h, `h${prev} followed by h${lvl}`);
    prev = lvl;
  }

  document.querySelectorAll('img').forEach((i) => {
    if (!i.hasAttribute('alt') && i.getAttribute('role') !== 'presentation')
      v('img-alt', i, 'img without alt');
  });
  document
    .querySelectorAll(
      'button,[role=button],input[type=button],input[type=submit]'
    )
    .forEach((b) => {
      if (visible(b) && !accName(b))
        v('button-name', b, 'button without accessible name');
    });
  document.querySelectorAll('a[href]').forEach((a) => {
    if (visible(a) && !accName(a))
      v('link-name', a, 'link without accessible name');
  });
  document
    .querySelectorAll(
      'input:not([type=hidden]):not([type=button]):not([type=submit]),select,textarea'
    )
    .forEach((f) => {
      if (!visible(f)) return;
      const has =
        f.getAttribute('aria-label') ||
        labelledBy(f) ||
        (f.id && document.querySelector(`label[for="${CSS.escape(f.id)}"]`)) ||
        f.closest('label') ||
        f.title;
      if (!has) v('form-label', f, 'form control without label');
    });
  const seen = new Map();
  document.querySelectorAll('[id]').forEach((e) => {
    if (seen.has(e.id)) v('duplicate-id', e, `duplicate id "${e.id}"`);
    seen.set(e.id, e);
  });

  if (withContrast) {
    const parse = (c) => {
      const m = c.match(/rgba?\(([^)]+)\)/);
      if (!m) return null;
      const p = m[1]
        .split(/[ ,/]+/)
        .filter(Boolean)
        .map(Number);
      return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
    };
    const blend = (fg, bg) => ({
      r: fg.r * fg.a + bg.r * (1 - fg.a),
      g: fg.g * fg.a + bg.g * (1 - fg.a),
      b: fg.b * fg.a + bg.b * (1 - fg.a),
      a: 1,
    });
    const lum = ({ r, g, b }) => {
      const f = (x) => {
        x /= 255;
        return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
      };
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    // Returns candidate backgrounds under an element: every ancestor layer (colour,
    // then gradients bottom to top) is composited; a gradient fans out into one
    // candidate per colour stop. Returns null when a url() image is involved.
    const GRAD = /(?:radial|linear|conic)-gradient\((?:[^()]|\([^()]*\))*\)/g;
    const bgOf = (el) => {
      const chain = [];
      for (let e = el; e; e = e.parentElement) {
        const cs = getComputedStyle(e);
        chain.push(e);
        const c = parse(cs.backgroundColor);
        if (c && c.a >= 1) break;
      }
      const dark = getComputedStyle(
        document.documentElement
      ).colorScheme.includes('dark');
      let cands = [
        dark ? { r: 18, g: 18, b: 18, a: 1 } : { r: 255, g: 255, b: 255, a: 1 },
      ];
      const uniq = (list) => {
        const m = new Map();
        for (const c of list) m.set(`${c.r | 0},${c.g | 0},${c.b | 0}`, c);
        let arr = [...m.values()];
        if (arr.length > 60) {
          arr.sort((a, b) => lum(a) - lum(b));
          arr = [...arr.slice(0, 30), ...arr.slice(-30)];
        }
        return arr;
      };
      for (const e of chain.reverse()) {
        const cs = getComputedStyle(e);
        const c = parse(cs.backgroundColor);
        if (c && c.a > 0) cands = cands.map((b) => blend(c, b));
        const img = cs.backgroundImage;
        if (img && img !== 'none') {
          if (/url\(/.test(img)) return null;
          const layers = (img.match(GRAD) || []).reverse(); // bottom first
          // translucent layers of one element are blended over the base on their own
          // (their glows rarely overlap); an opaque layer replaces the base
          let acc = cands;
          const extra = [];
          for (const l of layers) {
            const stops = (l.match(/rgba?\([^)]+\)/g) || [])
              .map(parse)
              .filter(Boolean);
            if (!stops.length) continue;
            if (stops.every((s) => s.a >= 1))
              acc = uniq(acc.flatMap((b) => stops.map((s) => blend(s, b))));
            else
              for (const b of acc)
                for (const s of stops) if (s.a > 0) extra.push(blend(s, b));
          }
          cands = uniq([...acc, ...extra]);
        }
      }
      return cands;
    };
    const bad = new Map();
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT
    );
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!/[\p{L}\p{N}]/u.test(n.nodeValue)) continue; // icons/emoji only
      const el = n.parentElement;
      if (
        !el ||
        !visible(el) ||
        el.closest('script,style,noscript,[aria-hidden=true]')
      )
        continue;
      if (el.closest('[disabled],[aria-disabled=true]')) continue;
      const cs = getComputedStyle(el);
      const fg = parse(cs.color);
      // gradient-clipped heading text (color: transparent) cannot be sampled here
      if (fg && fg.a === 0) continue;
      const bgs = bgOf(el);
      if (!fg || !bgs) continue;
      let ratio = Infinity;
      let bg = bgs[0];
      for (const b of bgs) {
        const fgc = blend({ ...fg, a: fg.a * (Number(cs.opacity) || 1) }, b);
        const L1 = lum(fgc);
        const L2 = lum(b);
        const r = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
        if (r < ratio) {
          ratio = r;
          bg = b;
        }
      }
      const size = parseFloat(cs.fontSize);
      const bold = Number(cs.fontWeight) >= 700;
      const large = size >= 24 || (size >= 18.66 && bold);
      const need = large ? 3 : 4.5;
      if (ratio < need) {
        const key = `${cs.color}|${bg.r | 0},${bg.g | 0},${bg.b | 0}`;
        if (!bad.has(key))
          bad.set(key, {
            el,
            ratio,
            count: 0,
            need,
            fg: cs.color,
            bg: `rgb(${bg.r | 0},${bg.g | 0},${bg.b | 0})`,
          });
        bad.get(key).count++;
      }
    }
    for (const { el, ratio, count, need, fg, bg } of bad.values())
      v(
        'contrast',
        el,
        `ratio ${ratio.toFixed(2)} < ${need} for ${fg} on ${bg} (${count} text nodes)`
      );
  }
  return out;
}

(async () => {
  const browser = await chromium.launch({
    executablePath: EXE,
    headless: true,
  });
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  if (LANG_CODE !== 'en') {
    // Persist the dashboard language the same way the LanguageProvider does.
    await ctx.addInitScript((code) => {
      try {
        localStorage.setItem('ultra-lang', code);
      } catch {
        // storage unavailable
      }
    }, LANG_CODE);
  }
  const page = await ctx.newPage();
  const report = [];
  for (const p of PAGES) {
    const url = EMBED
      ? `${BASE}${p}${p.includes('?') ? '&' : '?'}embed=1`
      : `${BASE}${p}`;
    let res;
    try {
      const r = await page.goto(url, { waitUntil: 'load', timeout: 45000 });
      await page.waitForTimeout(2500);
      res = await page.evaluate(inPage, CONTRAST);
      res.status = r ? r.status() : 0;
      const wantDir = LANG_CODE === 'ar' ? 'rtl' : 'ltr';
      const got = await page.evaluate(() => ({
        lang: document.documentElement.lang,
        dir: document.documentElement.dir,
      }));
      if (got.lang !== LANG_CODE || got.dir !== wantDir)
        res.violations.push({
          rule: 'lang-dir',
          sel: 'html',
          msg: `expected lang=${LANG_CODE} dir=${wantDir}, got lang=${got.lang} dir=${got.dir}`,
        });
    } catch (e) {
      res = {
        status: 0,
        violations: [
          { rule: 'load', sel: p, msg: String(e.message).slice(0, 120) },
        ],
        warnings: [],
      };
    }
    report.push({ page: p, ...res });
    console.log(
      `${p}: HTTP ${res.status} violations=${res.violations.length} warnings=${res.warnings.length}`
    );
    for (const x of res.violations)
      console.log(`   VIOLATION ${x.rule} ${x.sel} - ${x.msg}`);
  }
  await browser.close();
  const json = arg('json', '');
  if (json) fs.writeFileSync(json, JSON.stringify(report, null, 2));
  const total = report.reduce((a, r) => a + r.violations.length, 0);
  const warns = report.reduce((a, r) => a + r.warnings.length, 0);
  console.log(
    `TOTAL pages=${report.length} violations=${total} warnings=${warns}`
  );
  process.exit(total ? 1 : 0);
})();

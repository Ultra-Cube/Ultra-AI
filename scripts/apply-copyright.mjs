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
 * apply-copyright.mjs — Ultra AI / Ultra Cube Tech
 *
 * Stamps the boxed copyright banner from `copy.txt` (single source of truth,
 * read through scripts/lib/copyright.mjs) onto every git-tracked (and
 * not-ignored untracked) text file, in the comment syntax of that file type.
 * Idempotent. Binary, lockfile, no-comment formats (JSON, CSV, ...) and
 * third-party trees are skipped; see docs/legal/copyright-policy.md.
 *
 * Usage:
 *   node scripts/apply-copyright.mjs            # stamp files that have no banner
 *   node scripts/apply-copyright.mjs --check    # report only; exit 1 if any file
 *                                               #   is missing the banner or has a stale one
 *   node scripts/apply-copyright.mjs --migrate  # strip older banner variants, then stamp
 */
import { execSync } from 'node:child_process';
import {
  lstatSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';

import { MARKER, ROOT as LIB_ROOT, renderBannerLines } from './lib/copyright.mjs';

const ROOT = execSync('git rev-parse --show-toplevel', { encoding: 'utf8' }).trim() || LIB_ROOT;
const CHECK_ONLY = process.argv.includes('--check');
const MIGRATE = process.argv.includes('--migrate');
const AUTHOR = 'Ultra Cube Tech (https://ucubetech.com)';

// ---------------------------------------------------------------- exclusions
// Third-party / vendored trees (anchored at the repo root).
const EXCLUDE_ROOT_DIRS = ['external/', 'external-integrations/', '.devin/skills/'];
// Build output / dependency directories (any depth, whole path segment).
const EXCLUDE_ANY_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'coverage', '.turbo']);
// Reference file that holds the banner itself.
const EXCLUDE_FILES = new Set(['copy.txt']);
// Prisma stores a checksum per applied migration; editing one breaks `migrate`.
const EXCLUDE_PATTERNS = [/(^|\/)prisma\/migrations\/[^/]+\/migration\.sql$/];

const BINARY_EXT = new Set([
  'png', 'jpg', 'jpeg', 'gif', 'webp', 'ico', 'icns', 'svgz', 'webm', 'mp4', 'mov', 'avi',
  'mp3', 'wav', 'ogg', 'pptx', 'ppt', 'docx', 'doc', 'xlsx', 'xls', 'pdf', 'zip', 'tar',
  'gz', '7z', 'rar', 'woff', 'woff2', 'ttf', 'otf', 'eot', 'exe', 'dll', 'so', 'dylib',
  'bin', 'wasm', 'pyc', 'class', 'jar', 'db', 'sqlite', 'parquet', 'onnx', 'safetensors',
  'gguf', 'ckpt', 'vsix',
]);

const LOCKFILE =
  /(^|\/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|bun\.lockb|npm-shrinkwrap\.json|tsconfig\.tsbuildinfo)$|\.snap$|\.min\.(js|css)$|(^|\/)next-env\.d\.ts$/; // next-env.d.ts is rewritten by `next dev`

// Formats that cannot carry comments.
const NO_COMMENT_EXT = new Set([
  'json', 'jsonl', 'ndjson', 'csv', 'tsv', 'sha256', 'sha1', 'md5', 'map', 'lock', 'webmanifest',
]);
const NO_COMMENT_NAMES = new Set(['.prettierrc', '.babelrc', '.eslintrc', '.nojekyll']);

// ------------------------------------------------------------- comment styles
const SLASH = '//';
const HASH = '#';
const LINE_PREFIX = {
  ts: SLASH, tsx: SLASH, js: SLASH, jsx: SLASH, mjs: SLASH, cjs: SLASH, mts: SLASH, cts: SLASH,
  java: SLASH, cs: SLASH, c: SLASH, h: SLASH, cpp: SLASH, hpp: SLASH, go: SLASH, rs: SLASH,
  swift: SLASH, kt: SLASH, kts: SLASH, scala: SLASH, php: SLASH, groovy: SLASH, dart: SLASH,
  prisma: SLASH, jsonc: SLASH,
  sh: HASH, bash: HASH, zsh: HASH, fish: HASH, py: HASH, rb: HASH, pl: HASH, pm: HASH, r: HASH,
  jl: HASH, ex: HASH, exs: HASH, yaml: HASH, yml: HASH, toml: HASH, ini: HASH, cfg: HASH,
  conf: HASH, env: HASH, example: HASH, properties: HASH, ps1: HASH, psm1: HASH, psd1: HASH,
  tf: HASH, hcl: HASH, nix: HASH, mk: HASH, cmake: HASH, editorconfig: HASH,
  gitignore: HASH, gitattributes: HASH, gitmodules: HASH, gitmessage: HASH, mailmap: HASH,
  dockerignore: HASH, prettierignore: HASH, vscodeignore: HASH, npmignore: HASH, eslintignore: HASH,
  bat: 'REM ', cmd: 'REM ', sql: '--', lua: '--', hs: '--', mmd: '%%', tex: '%', erl: '%',
  clj: ';', lisp: ';', scm: ';',
  gql: HASH, graphql: HASH,
};
const BLOCK_OPEN_CLOSE = {
  css: ['/*', '*/'], scss: ['/*', '*/'], sass: ['/*', '*/'], less: ['/*', '*/'],
  html: ['<!--', '-->'], htm: ['<!--', '-->'], xml: ['<!--', '-->'], svg: ['<!--', '-->'],
  md: ['<!--', '-->'], markdown: ['<!--', '-->'], mdc: ['<!--', '-->'], mdx: ['{/*', '*/}'],
  vue: ['<!--', '-->'], svelte: ['<!--', '-->'],
};
const RAW_EXT = new Set(['txt', 'text']);
const RAW_NAMES = new Set(['license', 'licence', 'notice', 'authors', 'contributors', 'copying']);

/** Returns a style, or { skip: reason }. */
function styleFor(rel, firstLine) {
  const base = path.basename(rel);
  const lower = base.toLowerCase();
  let ext = path.extname(lower).slice(1);
  if (!ext && lower.startsWith('.') && lower.indexOf('.', 1) === -1) ext = lower.slice(1); // .gitignore
  if (NO_COMMENT_NAMES.has(lower) || NO_COMMENT_EXT.has(ext)) return { skip: 'no-comment-syntax' };
  if (lower === 'robots.txt') return { kind: 'line', prefix: HASH };
  if (lower === 'dockerfile' || lower.startsWith('dockerfile.')) return { kind: 'line', prefix: HASH };
  if (lower === 'makefile' || lower === 'gnumakefile' || lower === 'codeowners') return { kind: 'line', prefix: HASH };
  if (lower.startsWith('.env')) return { kind: 'line', prefix: HASH };
  if (RAW_NAMES.has(lower) || RAW_EXT.has(ext)) return { kind: 'raw' };
  if (LINE_PREFIX[ext]) return { kind: 'line', prefix: LINE_PREFIX[ext] };
  if (BLOCK_OPEN_CLOSE[ext]) {
    const [open, close] = BLOCK_OPEN_CLOSE[ext];
    return { kind: 'block', open, close };
  }
  if (!ext && /^#!/.test(firstLine)) {
    return { kind: 'line', prefix: /\b(node|deno|bun)\b/.test(firstLine) ? SLASH : HASH };
  }
  return { skip: 'unknown-type' };
}

// ----------------------------------------------------- directives kept on top
/** Number of leading lines that must stay above the banner. */
function headLength(lines, rel) {
  const base = path.basename(rel).toLowerCase();
  const ext = path.extname(base).slice(1);
  let i = 0;
  const at = (re) => i < lines.length && re.test(lines[i]);
  if (at(/^#!/)) i++;
  if (ext === 'py') {
    // PEP 263: the coding cookie must sit on line 1 or 2.
    for (let k = i; k < Math.min(2, lines.length); k++) {
      if (/^[ \t\f]*#.*?coding[:=][ \t]*[-\w.]+/.test(lines[k])) { i = k + 1; break; }
    }
  }
  if (base === 'dockerfile' || base.startsWith('dockerfile.')) {
    while (at(/^#\s*(syntax|escape|check)\s*=/i)) i++;
  }
  if (ext === 'yaml' || ext === 'yml') {
    if (at(/^#cloud-config\b/)) i++;
    while (at(/^%(YAML|TAG)\b/)) i++;
  }
  if (ext === 'ps1' || ext === 'psm1') {
    while (at(/^\s*#requires\b/i)) i++;
  }
  if (ext === 'css' || ext === 'scss') {
    if (at(/^@charset\b/)) i++;
  }
  if (ext === 'xml' || ext === 'svg' || ext === 'html' || ext === 'htm') {
    if (at(/^\s*<\?xml\b/)) {
      while (i < lines.length && !lines[i].includes('?>')) i++;
      i++;
    }
    if (at(/^\s*<!doctype\b/i)) {
      while (i < lines.length && !lines[i].includes('>')) i++;
      i++;
    }
  }
  if (ext === 'md' || ext === 'mdx' || ext === 'mdc' || ext === 'markdown') {
    if (lines[0] !== undefined && lines[0].trimEnd() === '---' && lines.length > 2 &&
        /^\s*([\w.-]+\s*:|#|---\s*$)/.test(lines[1])) {
      for (let j = 1; j < lines.length; j++) {
        if (/^(---|\.\.\.)\s*$/.test(lines[j])) {
          i = j + 1;
          // prettier keeps one blank line between front matter and the banner
          if (i < lines.length && lines[i].trim() === '') i++;
          break;
        }
      }
    }
  }
  return Math.min(i, lines.length);
}

// ------------------------------------------------------- old-banner stripping
const MARKER_LINE_RE = /\[UCUBETECH(?:-COPYRIGHT)?\]/;
const COMMENT_START_RE = /^\s*(\/\/|#|--|%%?|REM\b|;|\(\*|<!--|\/\*|\{\/\*|\*)/;
const BOX_CHARS_RE = /[╔╗╚╝║═█]/;
const INFO_LINE_RE = /copyright|ultra cube|ultra zone|ucubetech|github\.com\/Ultra|all rights reserved/i;
const OPENERS = { '<!--': '-->', '/*': '*/', '{/*': '*/}' };
const SCAN_LIMIT = 120; // banners live at the top of a file

function isBannerMarker(line) {
  return MARKER_LINE_RE.test(line) && (BOX_CHARS_RE.test(line) || COMMENT_START_RE.test(line));
}

/**
 * Remove the first older banner variant found near the top of the file:
 * boxed (any art), legacy 4-line, `[UCUBETECH]` one-liners, inline `<!--...-->`.
 * Returns the new line array, or null when nothing matched.
 */
function stripOneBanner(lines) {
  const limit = Math.min(lines.length, SCAN_LIMIT);
  let idx = -1;
  for (let k = 0; k < limit; k++) if (isBannerMarker(lines[k])) { idx = k; break; }
  if (idx === -1) return stripUnmarkedArtBox(lines, limit);

  let start = idx;
  let end = idx;

  if (lines[idx].includes('║')) {
    // Boxed variant: expand to the ╔ / ╚ edges.
    let s = idx;
    // The art rows also contain ╔ / ╚, so match the full border lines only.
    const TOP = /╔═{20,}╗/;
    const BOTTOM = /╚═{20,}╝/;
    while (s > 0 && idx - s < 40 && !TOP.test(lines[s])) s--;
    let e = idx;
    while (e < lines.length - 1 && e - idx < 40 && !BOTTOM.test(lines[e])) e++;
    if (TOP.test(lines[s]) && BOTTOM.test(lines[e])) { start = s; end = e; }
  } else {
    // Single-line / legacy multi-line variants: absorb sibling comment lines.
    if (lines[idx].includes('<!--') && !lines[idx].includes('-->')) {
      let j = idx + 1;
      while (j < lines.length && !lines[j].includes('-->')) j++;
      if (j < lines.length) end = j;
    }
    const pm = lines[idx].match(/^\s*(\/\/|#|--|%%|REM |;|\(\*|%|<!--|\/\*|\{\/\*)/);
    const p = pm ? pm[1] : '';
    const sibling = (l) => {
      if (MARKER_LINE_RE.test(l) || BOX_CHARS_RE.test(l)) return true;
      return Boolean(p) && l.trimStart().startsWith(p) && INFO_LINE_RE.test(l);
    };
    while (start > 0 && sibling(lines[start - 1])) start--;
    while (end + 1 < lines.length && sibling(lines[end + 1])) end++;
  }

  // Absorb a block-comment wrapper that hugs the banner (opener before, matching closer after).
  if (start > 0 && end + 1 < lines.length) {
    const open = lines[start - 1].trim();
    const close = lines[end + 1].trim();
    if (OPENERS[open] && OPENERS[open] === close) { start--; end++; }
  }

  // Trailing blank lines belong to the banner.
  while (end + 1 < lines.length && lines[end + 1].trim() === '' && end + 1 < lines.length - 1) end++;

  const out = lines.slice(0, start).concat(lines.slice(end + 1));
  return out;
}

/**
 * Older banner variant without a marker line: a bordered box near the top that
 * holds the "ULTRA" block-letter art and an Ultra info line. Plain descriptive
 * header boxes (no block-letter art) are left alone.
 */
function stripUnmarkedArtBox(lines, limit) {
  const TOP = /╔═{20,}╗/;
  const BOTTOM = /╚═{20,}╝/;
  for (let s = 0; s < limit; s++) {
    if (!TOP.test(lines[s])) continue;
    let e = s + 1;
    while (e < lines.length && e - s < 30 && !BOTTOM.test(lines[e])) e++;
    if (e >= lines.length || !BOTTOM.test(lines[e])) return null;
    const body = lines.slice(s, e + 1);
    if (!body.some((l) => l.includes('██╗')) || !body.some((l) => INFO_LINE_RE.test(l))) {
      s = e;
      continue;
    }
    let start = s;
    let end = e;
    if (start > 0 && end + 1 < lines.length) {
      const open = lines[start - 1].trim();
      const close = lines[end + 1].trim();
      if (OPENERS[open] && OPENERS[open] === close) { start--; end++; }
    }
    while (end + 1 < lines.length - 1 && lines[end + 1].trim() === '') end++;
    return lines.slice(0, start).concat(lines.slice(end + 1));
  }
  return null;
}

/** True when an older banner variant starts right after the current banner. */
function oldBannerFollows(tail) {
  let k = 0;
  while (k < tail.length && tail[k].trim() === '') k++;
  if (k >= tail.length) return false;
  const win = tail.slice(k, k + 40);
  const res = stripOneBanner(win);
  return res !== null && res[0] !== win[0];
}

function stripAllBanners(lines) {
  let cur = lines;
  let n = 0;
  for (let g = 0; g < 8; g++) {
    const next = stripOneBanner(cur);
    if (next === null) break;
    cur = next;
    n++;
  }
  return { lines: cur, count: n };
}

// --------------------------------------------------------------- file helpers
function listFiles() {
  const out = execSync('git ls-files --cached --others --exclude-standard -z', {
    cwd: ROOT, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024,
  });
  return [...new Set(out.split('\0').filter(Boolean))].sort();
}

function excludedReason(rel) {
  if (EXCLUDE_ROOT_DIRS.some((d) => rel.startsWith(d))) return 'third-party-tree';
  const segs = rel.split('/');
  if (segs.slice(0, -1).some((s) => EXCLUDE_ANY_DIRS.has(s))) return 'build-or-deps-dir';
  if (EXCLUDE_FILES.has(rel)) return 'banner-source';
  if (EXCLUDE_PATTERNS.some((re) => re.test(rel))) return 'checksummed-migration';
  return null;
}

function sameLines(a, b) {
  return a.length === b.length && a.every((l, i) => l === b[i]);
}

/** Make sure the package.json author field is the canonical string. */
function ensurePackageAuthor(content) {
  const re = /^([ \t]*)"author"[ \t]*:[ \t]*"[^"\n]*"(,?)[ \t]*$/m;
  if (re.test(content)) return content.replace(re, `$1"author": "${AUTHOR}"$2`);
  if (/^[ \t]*"author"[ \t]*:/m.test(content)) return null; // object form: leave for a human
  const anchor = content.match(/^([ \t]*)"(?:name)"[ \t]*:[ \t]*"[^"\n]*",[ \t]*\r?$/m);
  if (!anchor) return null;
  const nl = anchor[0].endsWith('\r') ? '\r\n' : '\n';
  const line = anchor[0].replace(/\r$/, '');
  return content.replace(anchor[0], `${line}${nl}${anchor[1]}"author": "${AUTHOR}",${anchor[0].endsWith('\r') ? '\r' : ''}`);
}

// ------------------------------------------------------------------ main run
const stats = {
  applied: 0, migrated: 0, current: 0, stale: 0, missing: 0, errors: 0,
  authorFixed: 0, authorManual: [],
};
const stampedByExt = {};
const skippedByReason = {};
const staleFiles = [];
const missingFiles = [];
const changed = [];
const skip = (reason) => { skippedByReason[reason] = (skippedByReason[reason] || 0) + 1; };

for (const rel of listFiles()) {
  const abs = path.join(ROOT, rel);
  let st;
  try { st = lstatSync(abs); } catch { skip('deleted-in-worktree'); continue; }
  if (st.isSymbolicLink()) { skip('symlink'); continue; }
  if (!st.isFile()) { skip('not-a-file'); continue; }

  const ex = excludedReason(rel);
  if (ex) { skip(ex); continue; }

  const base = path.basename(rel).toLowerCase();
  const ext = path.extname(base).slice(1);
  if (BINARY_EXT.has(ext)) { skip('binary'); continue; }
  if (LOCKFILE.test(rel)) { skip('lockfile/generated'); continue; }

  // package.json: JSON cannot hold a banner; keep the author field canonical instead.
  if (base === 'package.json') {
    const text = readFileSync(abs, 'utf8');
    const next = ensurePackageAuthor(text);
    if (next === null) stats.authorManual.push(rel);
    else if (next !== text) {
      if (CHECK_ONLY) missingFiles.push(`${rel} (author)`);
      else { writeFileSync(abs, next); stats.authorFixed++; }
    }
    skip('no-comment-syntax');
    continue;
  }

  let buf;
  try { buf = readFileSync(abs); } catch { stats.errors++; continue; }
  if (buf.length === 0) { skip('empty'); continue; }
  if (buf.subarray(0, 8000).includes(0)) { skip('binary'); continue; }
  let content = buf.toString('utf8');
  if (!Buffer.from(content, 'utf8').equals(buf)) { skip('not-utf8'); continue; }

  const hadBom = content.charCodeAt(0) === 0xfeff;
  if (hadBom) content = content.slice(1);

  const nlTotal = (content.match(/\n/g) || []).length;
  const crlf = (content.match(/\r\n/g) || []).length;
  let eol = crlf > 0 && crlf * 2 >= nlTotal ? '\r\n' : '\n';
  if (ext === 'ps1' || ext === 'psm1') eol = '\r\n'; // Windows scripts keep CRLF

  let lines = content.split(/\r?\n/);
  const style = styleFor(rel, lines[0] || '');
  if (style.skip) { skip(style.skip); continue; }

  const expected = renderBannerLines(style);
  const probe = (arr) => {
    const h = headLength(arr, rel);
    const fm = arr[0] === '---' && h > 0 && (ext === 'md' || ext === 'mdc' || ext === 'mdx');
    const gapOk = !fm || arr[h - 1].trim() === '';
    if (!gapOk || !sameLines(arr.slice(h, h + expected.length), expected)) return { h, ok: false };
    // Current banner in place, but an older variant may still follow it.
    return { h, ok: !oldBannerFollows(arr.slice(h + expected.length)) };
  };

  const cur = probe(lines);
  const eolOk = !(ext === 'ps1' || ext === 'psm1') || !/[^\r]\n/.test(content);
  if (cur.ok && eolOk) { stats.current++; continue; }
  if (cur.ok && !eolOk) {
    // Banner is right; only the line endings of a .ps1 need to become CRLF.
    if (CHECK_ONLY) { missingFiles.push(`${rel} (CRLF)`); continue; }
    writeFileSync(abs, (hadBom ? '\ufeff' : '') + lines.join(eol));
    stats.applied++;
    stampedByExt[ext] = (stampedByExt[ext] || 0) + 1;
    changed.push(rel);
    continue;
  }

  // Is there an older / misplaced banner?
  const stripped = stripAllBanners(lines);
  const hasOld = stripped.count > 0;

  if (CHECK_ONLY) {
    if (hasOld) { stats.stale++; staleFiles.push(rel); } else { stats.missing++; missingFiles.push(rel); }
    continue;
  }
  if (hasOld && !MIGRATE && !cur.ok) {
    stats.stale++; staleFiles.push(rel); // needs --migrate
    continue;
  }

  if (MIGRATE && hasOld) { lines = stripped.lines; stats.migrated++; }
  const h = headLength(lines, rel);
  const head = lines.slice(0, h);
  if (lines[0] === '---' && h > 0 && head[head.length - 1].trim() !== '' &&
      (ext === 'md' || ext === 'mdc' || ext === 'mdx')) head.push('');
  let rest = lines.slice(h);
  while (rest.length > 1 && rest[0].trim() === '') rest.shift(); // collapse blank gap
  if (rest.length === 0 || (rest.length === 1 && rest[0] === '')) rest = [''];
  const merged = [...head, ...expected, ...rest];
  const text = (hadBom ? '\ufeff' : '') + merged.join(eol);

  try {
    writeFileSync(abs, text);
    stats.applied++;
    stampedByExt[ext || base] = (stampedByExt[ext || base] || 0) + 1;
    changed.push(rel);
  } catch (e) { stats.errors++; console.error(`ERR ${rel}: ${e.message}`); }
}

if (CHECK_ONLY) {
  for (const f of missingFiles) console.log(`MISSING banner: ${f}`);
  for (const f of staleFiles) console.log(`STALE banner:   ${f}`);
} else {
  for (const f of staleFiles) console.log(`STALE banner (run with --migrate): ${f}`);
}
for (const f of stats.authorManual) console.log(`MANUAL author field: ${f}`);

const skipTotal = Object.values(skippedByReason).reduce((a, b) => a + b, 0);
console.log(
  `\napply-copyright: applied=${stats.applied} migrated=${stats.migrated} already-current=${stats.current} ` +
    `missing=${stats.missing} stale=${stats.stale} skipped=${skipTotal} author-fixed=${stats.authorFixed} errors=${stats.errors}`
);
console.log(`  stamped by extension: ${JSON.stringify(stampedByExt)}`);
console.log(`  skipped by reason:    ${JSON.stringify(skippedByReason)}`);

if (!CHECK_ONLY && changed.length) {
  mkdirSync(path.join(ROOT, 'security'), { recursive: true });
  writeFileSync(
    path.join(ROOT, 'security', '.copyright-applied.json'),
    JSON.stringify({ marker: MARKER, count: changed.length, files: changed }, null, 2) + '\n'
  );
}

if (CHECK_ONLY && (stats.missing || stats.stale || missingFiles.length)) process.exit(1);
if (stats.errors) process.exit(1);

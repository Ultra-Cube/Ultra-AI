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
 * check-skills.mjs — P4.3 / G4 skills verification.
 * Walks brain-stack/skills (or the dirs given) and validates every SKILL.md:
 *   - YAML frontmatter present and closed
 *   - `name` and `description` present and non-empty
 *   - `name` is a valid slug (letters, digits, dash, underscore, dot, colon)
 *   - relative markdown links and `references/`-style paths resolve on disk
 *   - body is not empty
 * Warnings (do not fail): duplicate names across folders, description > 1024
 * chars, name differs from folder name.
 * Also checks that every relative link in brain-stack/skills/CATALOG.md resolves.
 * Usage: node scripts/check-skills.mjs [dir...]   Exit 1 on any error.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dirs = process.argv.slice(2).length
  ? process.argv.slice(2).map((d) => resolve(d))
  : [join(ROOT, 'brain-stack', 'skills')];

const files = [];
const walk = (d) => {
  for (const e of readdirSync(d)) {
    const p = join(d, e);
    const s = statSync(p);
    if (s.isDirectory()) walk(p);
    else if (e === 'SKILL.md') files.push(p);
  }
};
dirs.forEach(walk);

const errors = [];
const warnings = [];
const names = new Map();
const rel = (p) => relative(ROOT, p).replace(/\\/g, '/');

function parseFrontmatter(src) {
  // apply-copyright.mjs prepends an HTML comment banner before the frontmatter
  src = src.replace(/^\uFEFF?\s*<!--[\s\S]*?-->\s*/, '');
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return null;
  const fm = {};
  let key = null;
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_.-]+):\s*(.*)$/);
    if (kv) {
      key = kv[1];
      fm[key] = kv[2].replace(/^["']|["']$/g, '').trim();
      if (/^[>|][+-]?$/.test(fm[key])) fm[key] = '';
    } else if (key && /^\s+\S/.test(line)) {
      fm[key] = `${fm[key]} ${line.trim()}`.trim();
    }
  }
  return { fm, body: m[2] };
}

function checkLinks(file, text, label) {
  const stripped = text
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`\n]*`/g, '');
  const re = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  let m;
  while ((m = re.exec(stripped))) {
    const target = m[1];
    if (/^(https?:|mailto:|#|data:|tel:)/i.test(target)) continue;
    const clean = decodeURIComponent(target.split('#')[0].split('?')[0]);
    if (!clean) continue;
    const abs = resolve(dirname(file), clean);
    if (!existsSync(abs)) errors.push(`${label}: broken link "${target}"`);
  }
}

for (const f of files) {
  const label = rel(f);
  const src = readFileSync(f, 'utf8');
  const parsed = parseFrontmatter(src);
  if (!parsed) {
    errors.push(`${label}: missing or unclosed frontmatter`);
    continue;
  }
  const { fm, body } = parsed;
  if (!fm.name) errors.push(`${label}: frontmatter "name" missing/empty`);
  else if (!/^[A-Za-z0-9][A-Za-z0-9_.:-]*$/.test(fm.name))
    errors.push(`${label}: invalid name "${fm.name}"`);
  if (!fm.description)
    errors.push(`${label}: frontmatter "description" missing/empty`);
  else if (fm.description.length > 1024)
    warnings.push(
      `${label}: description is ${fm.description.length} chars (>1024)`
    );
  if (!body.trim()) errors.push(`${label}: empty body`);
  if (fm.name) {
    const folder = f.split(/[\\/]/).slice(-2, -1)[0];
    if (fm.name !== folder && !fm.name.endsWith(`-${folder}`))
      warnings.push(
        `${label}: name "${fm.name}" differs from folder "${folder}"`
      );
    names.set(fm.name, [...(names.get(fm.name) ?? []), label]);
  }
  checkLinks(f, body, label);
}

for (const [n, where] of names)
  if (where.length > 1)
    warnings.push(`duplicate name "${n}": ${where.join(', ')}`);

const catalog = join(ROOT, 'brain-stack', 'skills', 'CATALOG.md');
if (existsSync(catalog))
  checkLinks(catalog, readFileSync(catalog, 'utf8'), rel(catalog));

console.log(`checked ${files.length} SKILL.md files`);
for (const w of warnings) console.log(`WARN  ${w}`);
for (const e of errors) console.log(`ERROR ${e}`);
console.log(`${errors.length} error(s), ${warnings.length} warning(s)`);
process.exit(errors.length ? 1 : 0);

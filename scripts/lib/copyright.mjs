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
 * scripts/lib/copyright.mjs — Ultra AI / Ultra Cube Tech
 *
 * Shared banner helper. `copy.txt` (repo root) is the single source of truth
 * for the copyright banner; this module reads it, normalises it (trailing
 * whitespace trimmed per line, all lines must share one display width) and
 * renders it in any comment syntax.
 *
 * Used by scripts/apply-copyright.mjs and by the generators
 * (scripts/gen-team-artifacts.mjs) so generated files carry the same banner.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const MARKER = 'UCUBETECH-COPYRIGHT';
export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const SOURCE_FILE = join(ROOT, 'copy.txt');

const displayWidth = (s) => [...s].length;

/** Parse and validate banner text. Throws when the box is malformed. */
export function parseBanner(text) {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+$/, ''));
  while (lines.length && lines[0] === '') lines.shift();
  while (lines.length && lines[lines.length - 1] === '') lines.pop();
  if (!lines.length) throw new Error('copy.txt is empty');
  if (lines.some((l) => l === '')) {
    throw new Error('copy.txt contains an empty line inside the banner');
  }
  const width = displayWidth(lines[0]);
  const bad = lines
    .map((l, i) => [i + 1, displayWidth(l)])
    .filter(([, w]) => w !== width);
  if (bad.length) {
    throw new Error(
      `copy.txt: lines have inconsistent width (expected ${width}): ` +
        bad.map(([n, w]) => `line ${n}=${w}`).join(', ')
    );
  }
  if (!lines.some((l) => l.includes(`[${MARKER}]`))) {
    throw new Error(`copy.txt: marker [${MARKER}] not found`);
  }
  return lines;
}

export const BANNER_LINES = parseBanner(readFileSync(SOURCE_FILE, 'utf8'));

/**
 * Rendered banner as an array of lines (no EOL). The last element is an empty
 * string: the blank separator line that follows the banner.
 * style: { kind: 'raw' } | { kind: 'line', prefix } | { kind: 'block', open, close }
 */
export function renderBannerLines(style) {
  if (style.kind === 'raw') return [...BANNER_LINES, ''];
  if (style.kind === 'line') {
    const p = style.prefix.endsWith(' ') ? style.prefix : `${style.prefix} `;
    return [...BANNER_LINES.map((l) => p + l), ''];
  }
  if (style.kind === 'block') {
    return [style.open, ...BANNER_LINES, style.close, ''];
  }
  throw new Error(`unknown banner style: ${JSON.stringify(style)}`);
}

/** Rendered banner as text, every line terminated by `eol`, plus a blank line. */
export function renderBanner(style, eol = '\n') {
  return renderBannerLines(style).join(eol) + eol;
}

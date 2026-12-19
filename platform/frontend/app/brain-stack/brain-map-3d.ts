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

// Small helpers for the 3D Brain-Stack view (renderer: 3d-force-graph).
import type { NodeType } from './brain-map-layout';
import { BRAIN_TYPE_COLORS } from './brain-palette';

/** Shared Brain-Stack palette (brain-palette.ts). */
export const TYPE_COLORS_3D: Record<NodeType, string> = BRAIN_TYPE_COLORS;

export const ACCENT_3D = '#f97316';

/** Link colour per edge kind (core-api: contains, links, depends, member, runtime). */
export const LINK_COLORS_3D: Record<string, string> = {
  contains: '#4b5563',
  links: '#58a6ff',
  depends: '#a371f7',
  member: '#fbbf24',
  runtime: '#3fb950',
};
export const LINK_COLOR_FALLBACK = '#6b7280';

export function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

/** World-space sphere radius for a graph `val` (6..17). */
export function nodeRadius3D(val: number): number {
  const v = Number.isFinite(val) ? clamp(val, 4, 24) : 8;
  return 3 + v * 0.45;
}

export function formatClock(d: Date): string {
  const p = (v: number) => String(v).padStart(2, '0');
  return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

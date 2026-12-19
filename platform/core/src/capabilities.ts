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
 * capabilities.ts — serves the brain-stack capability map (design doc §5).
 *
 * `getCapabilities()` returns the parsed capability-map.yaml; the same data
 * is exposed via `GET /capabilities` in core-api. `lookupCapability()` finds
 * entries by id or by tag overlap (skill/agent/environment names).
 */

import {
  loadCapabilityMap,
  type CapabilityEntry,
  type CapabilityMap,
} from './registry';

export interface CapabilityLookupResult {
  entry: CapabilityEntry;
  match: 'id' | 'tag';
}

export function getCapabilities(repoRoot: string): CapabilityMap | null {
  return loadCapabilityMap(repoRoot);
}

function tagsOf(e: CapabilityEntry): string[] {
  return [
    ...(e.skills ?? []),
    ...(e.agents ?? []),
    ...(e.environments ?? []),
    ...(e.models ?? []),
    ...(e.tools ?? []),
    ...(e.routes ?? []),
  ];
}

/**
 * Find capability entries relevant to a request. Exact id match wins;
 * otherwise returns entries whose tags intersect the supplied terms.
 */
export function lookupCapability(
  repoRoot: string,
  terms: string[]
): CapabilityLookupResult[] {
  const map = loadCapabilityMap(repoRoot);
  if (!map) return [];
  const wanted = new Set(terms.map((t) => t.toLowerCase()));
  const results: CapabilityLookupResult[] = [];
  for (const entry of map.entries) {
    if (wanted.has(entry.id.toLowerCase())) {
      results.push({ entry, match: 'id' });
      continue;
    }
    const hit = tagsOf(entry).some((t) => wanted.has(t.toLowerCase()));
    if (hit) results.push({ entry, match: 'tag' });
  }
  // id matches first, then tag matches; stable order otherwise
  return results.sort((a, b) =>
    a.match === b.match ? 0 : a.match === 'id' ? -1 : 1
  );
}

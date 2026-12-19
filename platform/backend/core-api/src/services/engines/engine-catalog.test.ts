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

import { ENGINE_PRESETS } from '../../../../../services/engine-supervisor/src/manifests';

import { ENGINE_CATALOG } from './engine-catalog';
import { ENGINE_CAPABILITIES } from './engine-matrix';

describe('ENGINE_CATALOG', () => {
  const catalogIds = ENGINE_CATALOG.map((e) => e.id);

  it('has unique ids', () => {
    expect(new Set(catalogIds).size).toBe(catalogIds.length);
  });

  it('matches ENGINE_CAPABILITIES ids in both directions', () => {
    const capIds = Object.keys(ENGINE_CAPABILITIES);
    const missingFromCatalog = capIds.filter((id) => !catalogIds.includes(id));
    const missingFromCaps = catalogIds.filter((id) => !capIds.includes(id));
    expect({ missingFromCatalog, missingFromCaps }).toEqual({
      missingFromCatalog: [],
      missingFromCaps: [],
    });
  });

  it('uses unique positive integer ports', () => {
    const ports = ENGINE_CATALOG.map((e) => e.port);
    for (const e of ENGINE_CATALOG) {
      expect(Number.isInteger(e.port) && e.port > 0).toBe(true);
    }
    expect(new Set(ports).size).toBe(ports.length);
  });

  describe('drift guard against engine-supervisor ENGINE_PRESETS', () => {
    const presetIds = ENGINE_PRESETS.map((p) => p.id);

    it('has the same ids', () => {
      const missingFromCatalog = presetIds.filter(
        (id) => !catalogIds.includes(id)
      );
      const missingFromPresets = catalogIds.filter(
        (id) => !presetIds.includes(id)
      );
      expect({ missingFromCatalog, missingFromPresets }).toEqual({
        missingFromCatalog: [],
        missingFromPresets: [],
      });
    });

    it('has the same ports and health paths', () => {
      const mismatches: string[] = [];
      for (const entry of ENGINE_CATALOG) {
        const preset = ENGINE_PRESETS.find((p) => p.id === entry.id);
        if (!preset) continue;
        if (preset.port !== entry.port) {
          mismatches.push(
            `${entry.id}: port catalog=${entry.port} preset=${preset.port}`
          );
        }
        if (preset.healthPath !== entry.healthPath) {
          mismatches.push(
            `${entry.id}: healthPath catalog=${entry.healthPath} preset=${preset.healthPath}`
          );
        }
      }
      expect(mismatches).toEqual([]);
    });
  });
});

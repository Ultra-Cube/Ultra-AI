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

import * as fs from 'fs';
import * as path from 'path';
import { parse } from 'yaml';
import type {
  ModelZoo,
  ModelFamily,
  ModelFamilyEntry,
  ModelCandidate,
  RouteDecision,
} from './types';

const DEFAULT_ZOO_PATH = path.resolve(
  __dirname,
  '../../../../brain-stack/models/model-zoo.yaml'
);

export class ModelZooRegistry {
  private zoo: ModelZoo;
  constructor(zooPath: string = DEFAULT_ZOO_PATH) {
    this.zoo = parse(fs.readFileSync(zooPath, 'utf8')) as ModelZoo;
  }
  families(): ModelFamily[] {
    return Object.keys(this.zoo.families) as ModelFamily[];
  }
  family(key: ModelFamily): ModelFamilyEntry | undefined {
    return this.zoo.families[key];
  }
  candidates(family: ModelFamily): ModelCandidate[] {
    return this.zoo.families[family]?.candidates ?? [];
  }
  /** Permissive-only routing per Q14=A: skip gated/research-only/disabled. */
  route(
    family: ModelFamily,
    opts: { preferOffline?: boolean } = {}
  ): RouteDecision {
    const cands = this.candidates(family);
    const usable = cands.filter(
      (c) =>
        (c.status === 'registered' &&
          !this.zoo.policy.research_only_families.includes(family)) ||
        (c.status === 'registered' && c.license !== 'research-only')
    );
    const pick =
      (opts.preferOffline
        ? usable.find((c) => c.harness === 'offline')
        : undefined) ?? usable[0];
    if (!pick) {
      return {
        family,
        model_id: '',
        reason: 'no eligible model for family',
        gated: true,
      };
    }
    return {
      family,
      model_id: pick.id,
      reason: `policy:${this.zoo.policy.default_license_class}`,
      gated: false,
    };
  }
  list(): ModelZoo {
    return this.zoo;
  }
}

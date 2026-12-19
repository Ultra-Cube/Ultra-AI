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

// n8n custom node: route a task to a Model Zoo family through core-api (T-18, CP-F).
// Reads GET /models/entries (registry merged with editable overrides) and applies the
// same selection as platform/services/n8n-workflows/model-router.json.
import type {
  IExecuteFunctions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
} from 'n8n-workflow';

export interface ZooEntry {
  id: string;
  family: string;
  tier: 'local' | 'cloud';
  enabled: boolean;
  available: boolean;
  priority: number;
}

export interface Pick {
  family: string;
  model: string | null;
  tier: string | null;
  reason: string;
}

/** Enabled and available entries of one family; local first when preferOffline. */
export function pickModel(
  entries: ZooEntry[],
  family: string,
  preferOffline: boolean
): Pick {
  const ok = entries
    .filter((e) => e.family === family && e.enabled && e.available)
    .sort((a, b) =>
      preferOffline && a.tier !== b.tier
        ? a.tier === 'local'
          ? -1
          : 1
        : a.priority - b.priority
    );
  const chosen = ok[0];
  return {
    family,
    model: chosen?.id ?? null,
    tier: chosen?.tier ?? null,
    reason: chosen ? 'priority' : 'no-eligible-model',
  };
}

export class UltraAiModelZoo implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Ultra AI Model Zoo',
    name: 'ultraAiModelZoo',
    group: ['transform'],
    version: 1,
    description:
      'Route task to Ultra-AI model family (llm/lcm/lam/moe/vlm/slm/mlm/sam)',
    defaults: { name: 'Ultra AI Model Zoo' },
    inputs: ['main'],
    outputs: ['main'],
    properties: [
      {
        displayName: 'Family',
        name: 'family',
        type: 'options',
        required: true,
        default: 'llm',
        options: ['llm', 'lcm', 'lam', 'moe', 'vlm', 'slm', 'mlm', 'sam'].map(
          (v) => ({
            name: v,
            value: v,
          })
        ),
      },
      {
        displayName: 'Prefer Offline',
        name: 'preferOffline',
        type: 'boolean',
        default: true,
      },
      {
        displayName: 'API URL',
        name: 'apiUrl',
        type: 'string',
        default: 'http://localhost:4000',
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const out: INodeExecutionData[] = [];
    for (let i = 0; i < items.length; i++) {
      const family = this.getNodeParameter('family', i) as string;
      const preferOffline = this.getNodeParameter(
        'preferOffline',
        i
      ) as boolean;
      const apiUrl = (this.getNodeParameter('apiUrl', i) as string).replace(
        /\/$/,
        ''
      );
      const res = (await this.helpers.httpRequest({
        method: 'GET',
        url: `${apiUrl}/models/entries`,
        qs: { family },
        json: true,
      })) as { entries: ZooEntry[] };
      out.push({
        json: { ...pickModel(res.entries ?? [], family, preferOffline) },
      });
    }
    return [out];
  }
}

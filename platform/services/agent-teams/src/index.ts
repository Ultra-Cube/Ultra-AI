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

import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { parse } from 'yaml';

export interface AgentTeamTrigger {
  type: string;
  cadence?: string;
  channel?: string;
  events?: string[];
  also?: string[];
  n8n_workflow?: string;
}

export interface AgentTeam {
  id: string;
  name: string;
  role: string;
  status: 'declared' | 'activated' | 'active' | 'paused' | 'retired';
  runtime: string;
  target_port?: number;
  trigger: AgentTeamTrigger;
  members: string[];
  capabilities: string[];
  outputs: string[];
  policies: Record<string, unknown>;
  notes?: string;
}

const DEFAULT_TEAMS_DIR = resolve(
  __dirname,
  '../../../../brain-stack/agents/teams'
);

export function loadTeamFile(filePath: string): AgentTeam {
  const doc = parse(readFileSync(filePath, 'utf8')) as AgentTeam;
  if (!doc || typeof doc.id !== 'string' || !doc.id) {
    throw new Error(`Invalid team definition: ${filePath}`);
  }
  return doc;
}

export function loadTeams(teamsDir: string = DEFAULT_TEAMS_DIR): AgentTeam[] {
  return readdirSync(teamsDir)
    .filter((f) => f.endsWith('.yaml') || f.endsWith('.yml'))
    .sort()
    .map((f) => loadTeamFile(join(teamsDir, f)));
}

export function getTeam(id: string, teamsDir?: string): AgentTeam | undefined {
  return loadTeams(teamsDir).find((t) => t.id === id);
}

// Guardrails + dry-run (CP-C2 / AT-08, AT-09)
export * from './guardrails';

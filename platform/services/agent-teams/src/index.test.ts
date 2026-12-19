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

import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { getTeam, loadTeamFile, loadTeams } from './index';

describe('agent-teams registry', () => {
  it('loads all five active teams from brain-stack/agents/teams', () => {
    const teams = loadTeams();
    expect(teams.map((t) => t.id).sort()).toEqual([
      'anymodelbot',
      'dot',
      'grok-bot',
      'muse',
      'skilltree',
    ]);
    for (const t of teams) {
      expect(t.status).toBe('active');
      expect(t.runtime).toBe('hermes');
      expect(t.members.length).toBeGreaterThan(0);
      expect(t.trigger.n8n_workflow).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it('getTeam returns a known team and undefined for unknown', () => {
    expect(getTeam('dot')?.name).toBe('Dot');
    expect(getTeam('nope')).toBeUndefined();
  });

  it('loadTeamFile rejects invalid definitions', () => {
    const dir = mkdtempSync(join(tmpdir(), 'teams-'));
    const bad = join(dir, 'bad.yaml');
    writeFileSync(bad, 'name: NoId\n');
    expect(() => loadTeamFile(bad)).toThrow('Invalid team definition');
  });
});

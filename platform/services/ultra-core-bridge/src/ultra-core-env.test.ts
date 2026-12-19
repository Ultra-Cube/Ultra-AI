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

import { loadUltraCoreEnv, parseEnvFile } from './ultra-core-env';

function envFile(body: string): string {
  const f = join(mkdtempSync(join(tmpdir(), 'uc-env-')), '.env');
  writeFileSync(f, body);
  return f;
}

describe('ultra-core env file', () => {
  it('parses quotes, comments and blanks', () => {
    expect(parseEnvFile('# c\nA=1\nB="two"\n\nC=\'3\'\n')).toEqual({
      A: '1',
      B: 'two',
      C: '3',
    });
  });

  it('maps ULTRA_CORE_* to the bridge variables', () => {
    const f = envFile(
      'ULTRA_CORE_URL=http://core.example:4400\nULTRA_CORE_USER=svc\nULTRA_CORE_TOKEN=tok-123\n'
    );
    const env: NodeJS.ProcessEnv = { ULTRA_CORE_ENV_FILE: f };
    const set = loadUltraCoreEnv(env, tmpdir());
    expect(env.ULTRA_CORE_INGEST_URL).toBe('http://core.example:4400');
    expect(env.UCI_INGEST_TOKEN).toBe('tok-123');
    expect(env.ULTRA_CORE_USER).toBe('svc');
    expect(set).toContain('UCI_INGEST_TOKEN');
  });

  it('does not override values already in the environment', () => {
    const f = envFile('ULTRA_CORE_TOKEN=from-file\n');
    const env: NodeJS.ProcessEnv = {
      ULTRA_CORE_ENV_FILE: f,
      UCI_INGEST_TOKEN: 'from-env',
    };
    loadUltraCoreEnv(env, tmpdir());
    expect(env.UCI_INGEST_TOKEN).toBe('from-env');
  });

  it('is a no-op when no file exists', () => {
    const env: NodeJS.ProcessEnv = {
      ULTRA_CORE_ENV_FILE: join(tmpdir(), 'missing-uc-env'),
    };
    expect(loadUltraCoreEnv(env, tmpdir())).toEqual([]);
  });
});

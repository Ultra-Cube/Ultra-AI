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

import {
  assertTokenFeaturesEnabled,
  getTokenGateState,
  TokenFeaturesDisabledError,
  tokenFeatureGate,
} from './token-gate';

const GOOD =
  'Approved-By: Jane Counsel <jane@example.com>; Date: 2026-02-03; Opinion-Ref: OP-7; Signature: sha256:' +
  'b'.repeat(64) +
  '\n';

function approval(content: string): string {
  const dir = mkdtempSync(join(tmpdir(), 'gate-'));
  const f = join(dir, 'token-features.approved');
  writeFileSync(f, content);
  return f;
}

describe('token feature gate', () => {
  it('is off by default', () => {
    const s = getTokenGateState({}, tmpdir());
    expect(s).toMatchObject({ enabled: false, reason: 'env_off' });
  });

  it('stays off when env is true but approval file is missing', () => {
    const s = getTokenGateState(
      {
        ULTRA_ENABLE_TOKEN_FEATURES: 'true',
        ULTRA_TOKEN_APPROVAL_FILE: join(tmpdir(), 'nope-does-not-exist'),
      },
      tmpdir()
    );
    expect(s.reason).toBe('approval_missing');
  });

  it('stays off when the approver line is malformed or unsigned', () => {
    const f = approval('Approved-By: someone\n');
    const s = getTokenGateState(
      { ULTRA_ENABLE_TOKEN_FEATURES: 'true', ULTRA_TOKEN_APPROVAL_FILE: f },
      tmpdir()
    );
    expect(s.reason).toBe('approval_invalid');
  });

  it('stays off when file is valid but env is not exactly "true"', () => {
    const f = approval(GOOD);
    const s = getTokenGateState(
      { ULTRA_ENABLE_TOKEN_FEATURES: '1', ULTRA_TOKEN_APPROVAL_FILE: f },
      tmpdir()
    );
    expect(s.enabled).toBe(false);
  });

  it('opens only with env=true and a valid signed approver line', () => {
    const f = approval(GOOD);
    const s = getTokenGateState(
      { ULTRA_ENABLE_TOKEN_FEATURES: 'true', ULTRA_TOKEN_APPROVAL_FILE: f },
      tmpdir()
    );
    expect(s).toMatchObject({ enabled: true, reason: 'enabled' });
  });

  it('assert throws a 451 error when closed', () => {
    const saved = { ...process.env };
    delete process.env.ULTRA_ENABLE_TOKEN_FEATURES;
    try {
      expect(() => assertTokenFeaturesEnabled()).toThrow(
        TokenFeaturesDisabledError
      );
    } finally {
      process.env = saved;
    }
  });

  it('middleware answers 451 with a clear message when closed', () => {
    const saved = { ...process.env };
    delete process.env.ULTRA_ENABLE_TOKEN_FEATURES;
    try {
      let code = 0;
      let body: any;
      const res: any = {
        status(c: number) {
          code = c;
          return res;
        },
        json(b: unknown) {
          body = b;
          return res;
        },
      };
      const next = jest.fn();
      tokenFeatureGate()({}, res, next);
      expect(code).toBe(451);
      expect(body.error).toBe('token_features_disabled');
      expect(body.message).toMatch(/legal opinion/);
      expect(next).not.toHaveBeenCalled();
    } finally {
      process.env = saved;
    }
  });
});

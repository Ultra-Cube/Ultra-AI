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
 * Token/crypto feature gate (G-4.2 / PA-05, LP-13 "crypto freeze").
 *
 * Token features stay OFF unless BOTH conditions hold:
 *   1. env ULTRA_ENABLE_TOKEN_FEATURES is exactly "true"
 *   2. an approval file exists (default docs/legal/approvals/token-features.approved,
 *      override with ULTRA_TOKEN_APPROVAL_FILE) containing a well-formed
 *      approver line:
 *        Approved-By: <Name> <email>; Date: YYYY-MM-DD; Opinion-Ref: <ref>; Signature: <gpg-fingerprint|sha256:hex>
 *
 * This is a deliberate-friction control. It checks the line format only; it does
 * not verify the signature cryptographically and is not legal advice.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

export const TOKEN_GATE_ENV = 'ULTRA_ENABLE_TOKEN_FEATURES';
export const TOKEN_GATE_APPROVAL_ENV = 'ULTRA_TOKEN_APPROVAL_FILE';
export const TOKEN_GATE_APPROVAL_REL =
  'docs/legal/approvals/token-features.approved';
export const TOKEN_GATE_STATUS = 451;

const APPROVER_LINE =
  /^Approved-By:\s*[^<;\n]+<[^<>\s;]+@[^<>\s;]+>;\s*Date:\s*\d{4}-\d{2}-\d{2};\s*Opinion-Ref:\s*[^;\n]+;\s*Signature:\s*(?:sha256:[0-9a-fA-F]{64}|[0-9A-Fa-f]{40}|[0-9A-Fa-f]{16})\s*$/m;

export type TokenGateReason =
  | 'env_off'
  | 'approval_missing'
  | 'approval_invalid'
  | 'enabled';

export interface TokenGateState {
  enabled: boolean;
  reason: TokenGateReason;
  message: string;
}

function findApprovalFile(env: NodeJS.ProcessEnv, cwd: string): string {
  if (env[TOKEN_GATE_APPROVAL_ENV])
    return resolve(env[TOKEN_GATE_APPROVAL_ENV]!);
  let dir = resolve(cwd);
  for (let i = 0; i < 8; i++) {
    const candidate = join(dir, TOKEN_GATE_APPROVAL_REL);
    if (existsSync(candidate)) return candidate;
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return join(resolve(cwd), TOKEN_GATE_APPROVAL_REL);
}

export function getTokenGateState(
  env: NodeJS.ProcessEnv = process.env,
  cwd: string = process.cwd()
): TokenGateState {
  if (env[TOKEN_GATE_ENV] !== 'true') {
    return {
      enabled: false,
      reason: 'env_off',
      message: `Token/crypto features are disabled pending a written legal opinion (G-4.2). Set ${TOKEN_GATE_ENV}=true only after approval.`,
    };
  }
  const file = findApprovalFile(env, cwd);
  if (!existsSync(file)) {
    return {
      enabled: false,
      reason: 'approval_missing',
      message: `Token/crypto features are disabled: approval file ${TOKEN_GATE_APPROVAL_REL} not found (G-4.2).`,
    };
  }
  let body = '';
  try {
    body = readFileSync(file, 'utf8');
  } catch {
    body = '';
  }
  if (!APPROVER_LINE.test(body)) {
    return {
      enabled: false,
      reason: 'approval_invalid',
      message: `Token/crypto features are disabled: ${TOKEN_GATE_APPROVAL_REL} has no valid signed approver line (G-4.2).`,
    };
  }
  return {
    enabled: true,
    reason: 'enabled',
    message: 'Token features enabled.',
  };
}

export function isTokenFeaturesEnabled(
  env: NodeJS.ProcessEnv = process.env,
  cwd: string = process.cwd()
): boolean {
  return getTokenGateState(env, cwd).enabled;
}

export class TokenFeaturesDisabledError extends Error {
  readonly status = TOKEN_GATE_STATUS;
  readonly reason: TokenGateReason;
  constructor(state: TokenGateState) {
    super(state.message);
    this.name = 'TokenFeaturesDisabledError';
    this.reason = state.reason;
  }
}

/** Throws TokenFeaturesDisabledError unless the gate is open. */
export function assertTokenFeaturesEnabled(
  env: NodeJS.ProcessEnv = process.env,
  cwd: string = process.cwd()
): void {
  const state = getTokenGateState(env, cwd);
  if (!state.enabled) throw new TokenFeaturesDisabledError(state);
}

interface ResLike {
  status(code: number): ResLike;
  json(body: unknown): unknown;
}

/** Express-compatible middleware: responds 451 while the gate is closed. */
export function tokenFeatureGate() {
  return (_req: unknown, res: ResLike, next: () => void): void => {
    const state = getTokenGateState();
    if (state.enabled) return next();
    res.status(TOKEN_GATE_STATUS).json({
      error: 'token_features_disabled',
      reason: state.reason,
      message: state.message,
    });
  };
}

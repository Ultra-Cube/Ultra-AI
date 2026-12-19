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
 * GET /api/token-features/status
 * UI uses this to hide token/crypto surfaces. Mirrors the gate in
 * platform/backend/distributed/src/blockchain/token-gate.ts (G-4.2).
 * Default: disabled. Never exposes file contents.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

export const dynamic = 'force-dynamic';

const REL = 'docs/legal/approvals/token-features.approved';
const LINE =
  /^Approved-By:\s*[^<;\n]+<[^<>\s;]+@[^<>\s;]+>;\s*Date:\s*\d{4}-\d{2}-\d{2};\s*Opinion-Ref:\s*[^;\n]+;\s*Signature:\s*(?:sha256:[0-9a-fA-F]{64}|[0-9A-Fa-f]{40}|[0-9A-Fa-f]{16})\s*$/m;

function tokenFeaturesEnabled(
  env: NodeJS.ProcessEnv = process.env,
  cwd: string = process.cwd()
): boolean {
  if (env.ULTRA_ENABLE_TOKEN_FEATURES !== 'true') return false;
  let file = env.ULTRA_TOKEN_APPROVAL_FILE
    ? resolve(env.ULTRA_TOKEN_APPROVAL_FILE)
    : '';
  if (!file) {
    let dir = resolve(cwd);
    for (let i = 0; i < 8 && !file; i++) {
      const c = join(dir, REL);
      if (existsSync(c)) file = c;
      const p = dirname(dir);
      if (p === dir) break;
      dir = p;
    }
  }
  if (!file || !existsSync(file)) return false;
  try {
    return LINE.test(readFileSync(file, 'utf8'));
  } catch {
    return false;
  }
}

export async function GET() {
  const enabled = tokenFeaturesEnabled();
  return Response.json(
    enabled
      ? { enabled: true }
      : {
          enabled: false,
          message:
            'Token/crypto features are disabled pending a written legal opinion (G-4.2).',
        }
  );
}

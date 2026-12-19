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
 * Loads Ultra-Core credentials from a gitignored env file
 * (control/config/ultra-core/.env, written by scripts/secrets/set-provider-key.sh).
 *
 *   ULTRA_CORE_URL    -> ULTRA_CORE_INGEST_URL
 *   ULTRA_CORE_TOKEN  -> UCI_INGEST_TOKEN
 *   ULTRA_CORE_USER   -> (kept as ULTRA_CORE_USER, identity label only)
 *
 * Values already present in the environment win. Secrets are never logged.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

export const ULTRA_CORE_ENV_REL = 'control/config/ultra-core/.env';

export function parseEnvFile(raw: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of raw.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (!m || line.trimStart().startsWith('#')) continue;
    let v = m[2];
    if (
      v.length >= 2 &&
      ((v.startsWith('"') && v.endsWith('"')) ||
        (v.startsWith("'") && v.endsWith("'")))
    ) {
      v = v.slice(1, -1);
    }
    out[m[1]] = v;
  }
  return out;
}

export function findUltraCoreEnvFile(
  env: NodeJS.ProcessEnv = process.env,
  cwd: string = process.cwd()
): string | null {
  if (env.ULTRA_CORE_ENV_FILE) {
    return existsSync(env.ULTRA_CORE_ENV_FILE)
      ? resolve(env.ULTRA_CORE_ENV_FILE)
      : null;
  }
  let dir = resolve(cwd);
  for (let i = 0; i < 8; i++) {
    const c = join(dir, ULTRA_CORE_ENV_REL);
    if (existsSync(c)) return c;
    const p = dirname(dir);
    if (p === dir) break;
    dir = p;
  }
  return null;
}

/** Applies the file into `env` without overriding existing values. Returns the keys it set. */
export function loadUltraCoreEnv(
  env: NodeJS.ProcessEnv = process.env,
  cwd: string = process.cwd()
): string[] {
  const file = findUltraCoreEnvFile(env, cwd);
  if (!file) return [];
  const v = parseEnvFile(readFileSync(file, 'utf8'));
  const set: string[] = [];
  const put = (key: string, val: string | undefined) => {
    if (val && !env[key]) {
      env[key] = val;
      set.push(key);
    }
  };
  put('ULTRA_CORE_INGEST_URL', v.ULTRA_CORE_URL);
  put('UCI_INGEST_TOKEN', v.ULTRA_CORE_TOKEN);
  put('ULTRA_CORE_USER', v.ULTRA_CORE_USER);
  return set;
}

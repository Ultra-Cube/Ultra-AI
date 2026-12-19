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
 * Customers store: clients + agent teams, persisted as one JSON document.
 * Written atomically (temp file + rename) so a crash never leaves a torn file.
 */
import fs from 'node:fs';
import path from 'node:path';

export const CUSTOMERS_VERSION = 2;
const MAX_CLIENTS = 500;
const MAX_TEAMS = 2000;
const DATA_CLASSES = ['public', 'internal', 'confidential', 'restricted'];
const CLIENT_STATUS = ['active', 'paused'];

export interface CustomerClient {
  id: string;
  name: string;
  plan: string;
  teams: number;
  contact: string;
  locale: string;
  defaultModel: string;
  status: string;
  notes: string;
}

export interface CustomerTeam {
  id: string;
  name: string;
  client: string;
  model: string;
  tasks: string[];
  schedule: string;
  notes: string;
  enabled: boolean;
  dataClass: string;
  monthlyTokenBudget: number;
}

export interface CustomersDoc {
  version: number;
  clients: CustomerClient[];
  teams: CustomerTeam[];
  updatedAt: string | null;
}

type Result<T> =
  | { value: T; error?: undefined }
  | { value?: undefined; error: string };

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function str(
  o: Record<string, unknown>,
  key: string,
  max: number,
  opts: { required?: boolean } = {}
): Result<string> {
  const v = o[key];
  if (v === undefined && !opts.required) return { value: '' };
  if (typeof v !== 'string') return { error: `${key} must be a string` };
  if (v.length > max) return { error: `${key} exceeds ${max} characters` };
  if (opts.required && v.trim() === '') return { error: `${key} is required` };
  return { value: v };
}

export function isValidSchedule(value: string): boolean {
  const v = value.trim();
  if (v === 'manual') return true;
  const parts = v.split(/\s+/);
  return parts.length === 5 && parts.every((p) => /^[0-9*/,-]+$/.test(p));
}

function validateClient(raw: unknown, i: number): Result<CustomerClient> {
  const at = (m: string) => ({ error: `clients[${i}]: ${m}` });
  if (!isObj(raw)) return at('must be an object');
  const fields: Record<string, Result<string>> = {
    id: str(raw, 'id', 80, { required: true }),
    name: str(raw, 'name', 200, { required: true }),
    plan: str(raw, 'plan', 80),
    contact: str(raw, 'contact', 320),
    locale: str(raw, 'locale', 16),
    defaultModel: str(raw, 'defaultModel', 120),
    status: str(raw, 'status', 16),
    notes: str(raw, 'notes', 5000),
  };
  for (const r of Object.values(fields)) if (r.error) return at(r.error);
  const status = fields.status.value || 'active';
  if (!CLIENT_STATUS.includes(status))
    return at('status must be active or paused');
  const teams = raw.teams ?? 0;
  if (typeof teams !== 'number' || !Number.isFinite(teams) || teams < 0) {
    return at('teams must be a non-negative number');
  }
  return {
    value: {
      id: fields.id.value!,
      name: fields.name.value!,
      plan: fields.plan.value || 'standard',
      teams,
      contact: fields.contact.value!,
      locale: fields.locale.value || 'en',
      defaultModel: fields.defaultModel.value || 'auto',
      status,
      notes: fields.notes.value!,
    },
  };
}

function validateTeam(raw: unknown, i: number): Result<CustomerTeam> {
  const at = (m: string) => ({ error: `teams[${i}]: ${m}` });
  if (!isObj(raw)) return at('must be an object');
  const fields: Record<string, Result<string>> = {
    id: str(raw, 'id', 80, { required: true }),
    name: str(raw, 'name', 200, { required: true }),
    client: str(raw, 'client', 80),
    model: str(raw, 'model', 120),
    schedule: str(raw, 'schedule', 120),
    notes: str(raw, 'notes', 5000),
    dataClass: str(raw, 'dataClass', 32),
  };
  for (const r of Object.values(fields)) if (r.error) return at(r.error);
  const schedule = fields.schedule.value || 'manual';
  if (!isValidSchedule(schedule))
    return at('schedule must be "manual" or a 5-field cron');
  const dataClass = fields.dataClass.value || 'internal';
  if (!DATA_CLASSES.includes(dataClass)) return at('invalid dataClass');
  const tasks = raw.tasks ?? [];
  if (
    !Array.isArray(tasks) ||
    tasks.length > 50 ||
    !tasks.every((t) => typeof t === 'string' && t.length <= 60)
  ) {
    return at('tasks must be an array of up to 50 short strings');
  }
  const enabled = raw.enabled ?? true;
  if (typeof enabled !== 'boolean') return at('enabled must be a boolean');
  const budget = raw.monthlyTokenBudget ?? 0;
  if (typeof budget !== 'number' || !Number.isFinite(budget) || budget < 0) {
    return at('monthlyTokenBudget must be a non-negative number');
  }
  return {
    value: {
      id: fields.id.value!,
      name: fields.name.value!,
      client: fields.client.value!,
      model: fields.model.value || 'auto',
      tasks: tasks as string[],
      schedule,
      notes: fields.notes.value!,
      enabled,
      dataClass,
      monthlyTokenBudget: budget,
    },
  };
}

/** Validate a PUT body. Requires the current schema version. */
export function validateCustomers(input: unknown): {
  doc?: Pick<CustomersDoc, 'clients' | 'teams'>;
  error?: string;
} {
  if (!isObj(input)) return { error: 'body must be an object' };
  if (input.version !== CUSTOMERS_VERSION) {
    return { error: `version must be ${CUSTOMERS_VERSION}` };
  }
  if (!Array.isArray(input.clients) || !Array.isArray(input.teams)) {
    return { error: 'clients and teams must be arrays' };
  }
  if (input.clients.length > MAX_CLIENTS)
    return { error: `at most ${MAX_CLIENTS} clients` };
  if (input.teams.length > MAX_TEAMS)
    return { error: `at most ${MAX_TEAMS} teams` };
  const clients: CustomerClient[] = [];
  const teams: CustomerTeam[] = [];
  const seenC = new Set<string>();
  const seenT = new Set<string>();
  for (const [i, c] of input.clients.entries()) {
    const r = validateClient(c, i);
    if (!r.value) return { error: r.error };
    if (seenC.has(r.value.id))
      return { error: `clients[${i}]: duplicate id ${r.value.id}` };
    seenC.add(r.value.id);
    clients.push(r.value);
  }
  for (const [i, t] of input.teams.entries()) {
    const r = validateTeam(t, i);
    if (!r.value) return { error: r.error };
    if (seenT.has(r.value.id))
      return { error: `teams[${i}]: duplicate id ${r.value.id}` };
    seenT.add(r.value.id);
    teams.push(r.value);
  }
  return { doc: { clients, teams } };
}

export class CustomersStore {
  constructor(private readonly file: string) {}

  /** Returns null when nothing has been saved yet (or the file is unreadable). */
  read(): CustomersDoc | null {
    try {
      const raw = JSON.parse(fs.readFileSync(this.file, 'utf8')) as unknown;
      const v = validateCustomers(raw);
      if (!v.doc) return null;
      const updatedAt =
        isObj(raw) && typeof raw.updatedAt === 'string' ? raw.updatedAt : null;
      return { version: CUSTOMERS_VERSION, ...v.doc, updatedAt };
    } catch {
      return null;
    }
  }

  write(input: unknown): { doc?: CustomersDoc; error?: string } {
    const v = validateCustomers(input);
    if (!v.doc) return { error: v.error };
    const doc: CustomersDoc = {
      version: CUSTOMERS_VERSION,
      ...v.doc,
      updatedAt: new Date().toISOString(),
    };
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    const tmp = `${this.file}.${process.pid}.${Date.now()}.tmp`;
    try {
      fs.writeFileSync(tmp, JSON.stringify(doc, null, 2));
      fs.renameSync(tmp, this.file);
    } catch (err) {
      fs.rmSync(tmp, { force: true });
      throw err;
    }
    return { doc };
  }
}

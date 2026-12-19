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
 * Skills aggregation service (CP-B1 / Workstream B.2).
 *
 * Aggregates three on-disk sources into one searchable list:
 *   - brain-stack/agents/*.md            (source "agent")
 *   - brain-stack/skills/**\/SKILL.md     (source "brain-stack")
 *   - .devin/skills/*\/SKILL.md           (source "devin")
 * Editable metadata (description, status, tags, icon, color) lives in a JSON
 * overrides file; the SKILL.md files themselves are never rewritten.
 */
import fs from 'node:fs';
import path from 'node:path';

export type SkillSource = 'agent' | 'brain-stack' | 'devin';
export type SkillStatus = 'active' | 'disabled' | 'deprecated';

export interface SkillRecord {
  id: string;
  name: string;
  source: SkillSource;
  description: string;
  path: string;
  status: SkillStatus;
  tags: string[];
  icon?: string;
  color?: string;
  overridden: boolean;
}

export interface SkillOverride {
  description?: string;
  status?: SkillStatus;
  tags?: string[];
  icon?: string;
  color?: string;
}

const STATUSES: SkillStatus[] = ['active', 'disabled', 'deprecated'];

export function parseFrontmatter(text: string): Record<string, string> {
  // Some files start with an HTML copyright banner before the frontmatter.
  const normalized = text
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .replace(/^\s*<!--[\s\S]*?-->\s*/, '');
  if (!normalized.startsWith('---\n')) return {};
  const end = normalized.indexOf('\n---', 4);
  if (end === -1) return {};
  const out: Record<string, string> = {};
  for (const line of normalized.slice(4, end).split('\n')) {
    const m = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (!m) continue;
    out[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
  }
  return out;
}

/** First markdown paragraph after any HTML comment banner or heading. */
function firstParagraph(text: string): string {
  const body = text
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^---\n[\s\S]*?\n---\n?/, '');
  for (const block of body.split(/\n\s*\n/)) {
    const t = block.trim();
    if (t && !t.startsWith('#') && !t.startsWith('//'))
      return t.split('\n')[0].slice(0, 240);
  }
  return '';
}

function safeRead(file: string): string {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch {
    return '';
  }
}

function listDirs(dir: string): string[] {
  try {
    return fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);
  } catch {
    return [];
  }
}

function walkSkillFiles(dir: string, depth = 0): string[] {
  if (depth > 4) return [];
  const found: string[] = [];
  let entries: fs.Dirent[] = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return found;
  }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) found.push(...walkSkillFiles(full, depth + 1));
    else if (e.name === 'SKILL.md') found.push(full);
  }
  return found;
}

export class SkillsService {
  private cache: SkillRecord[] | null = null;
  private overrides: Record<string, SkillOverride> = {};

  constructor(
    private readonly repoRoot: string,
    private readonly overridesFile: string
  ) {
    this.loadOverrides();
  }

  private loadOverrides(): void {
    try {
      this.overrides = JSON.parse(fs.readFileSync(this.overridesFile, 'utf8'));
    } catch {
      this.overrides = {};
    }
  }

  private saveOverrides(): void {
    fs.mkdirSync(path.dirname(this.overridesFile), { recursive: true });
    fs.writeFileSync(
      this.overridesFile,
      JSON.stringify(this.overrides, null, 2)
    );
  }

  private scan(): SkillRecord[] {
    const records: SkillRecord[] = [];
    const rel = (p: string) =>
      path.relative(this.repoRoot, p).split(path.sep).join('/');

    const agentsDir = path.join(this.repoRoot, 'brain-stack', 'agents');
    try {
      for (const f of fs.readdirSync(agentsDir)) {
        if (!f.endsWith('.md') || f === 'teams.md') continue;
        const file = path.join(agentsDir, f);
        const text = safeRead(file);
        const fm = parseFrontmatter(text);
        const slug = f.replace(/\.md$/, '');
        records.push(
          this.make(
            `agent:${slug}`,
            fm.name || slug,
            'agent',
            fm.description || firstParagraph(text),
            rel(file),
            fm
          )
        );
      }
    } catch {
      /* agents dir optional */
    }

    for (const file of walkSkillFiles(
      path.join(this.repoRoot, 'brain-stack', 'skills')
    )) {
      const text = safeRead(file);
      const fm = parseFrontmatter(text);
      const slug = rel(path.dirname(file)).replace(
        /^brain-stack\/skills\//,
        ''
      );
      records.push(
        this.make(
          `brain-stack:${slug}`,
          fm.name || slug,
          'brain-stack',
          fm.description || firstParagraph(text),
          rel(file),
          fm
        )
      );
    }

    const devinDir = path.join(this.repoRoot, '.devin', 'skills');
    for (const name of listDirs(devinDir)) {
      const file = path.join(devinDir, name, 'SKILL.md');
      if (!fs.existsSync(file)) continue;
      const text = safeRead(file);
      const fm = parseFrontmatter(text);
      records.push(
        this.make(
          `devin:${name}`,
          fm.name || name,
          'devin',
          fm.description || firstParagraph(text),
          rel(file),
          fm
        )
      );
    }
    return records;
  }

  private make(
    id: string,
    name: string,
    source: SkillSource,
    description: string,
    p: string,
    fm: Record<string, string> = {}
  ): SkillRecord {
    const o = this.overrides[id];
    return {
      id,
      name,
      source,
      description: (o?.description ?? description).slice(0, 400),
      path: p,
      status: o?.status ?? 'active',
      tags: o?.tags ?? [],
      icon: o?.icon ?? fm.icon,
      color: o?.color ?? fm.color,
      overridden: Boolean(o),
    };
  }

  reload(): { count: number } {
    this.loadOverrides();
    this.cache = this.scan();
    return { count: this.cache.length };
  }

  list(
    filter: { q?: string; source?: string; status?: string } = {}
  ): SkillRecord[] {
    if (!this.cache) this.reload();
    const q = filter.q?.trim().toLowerCase();
    return (this.cache ?? []).filter(
      (s) =>
        (!filter.source || s.source === filter.source) &&
        (!filter.status || s.status === filter.status) &&
        (!q ||
          `${s.name} ${s.id} ${s.description} ${s.tags.join(' ')}`
            .toLowerCase()
            .includes(q))
    );
  }

  get(id: string): SkillRecord | undefined {
    return this.list().find((s) => s.id === id);
  }

  counts(): Record<string, number> {
    const all = this.list();
    return {
      total: all.length,
      agent: all.filter((s) => s.source === 'agent').length,
      'brain-stack': all.filter((s) => s.source === 'brain-stack').length,
      devin: all.filter((s) => s.source === 'devin').length,
    };
  }

  /** Validates and stores an override. Returns the updated record or an error. */
  update(id: string, patch: unknown): { record?: SkillRecord; error?: string } {
    if (!this.get(id)) return { error: 'unknown skill' };
    if (!patch || typeof patch !== 'object')
      return { error: 'body must be an object' };
    const p = patch as Record<string, unknown>;
    const next: SkillOverride = { ...(this.overrides[id] ?? {}) };
    if (p.description !== undefined) {
      if (typeof p.description !== 'string' || p.description.length > 400)
        return { error: 'description must be a string up to 400 chars' };
      next.description = p.description;
    }
    if (p.status !== undefined) {
      if (!STATUSES.includes(p.status as SkillStatus))
        return { error: `status must be one of ${STATUSES.join(', ')}` };
      next.status = p.status as SkillStatus;
    }
    if (p.tags !== undefined) {
      if (
        !Array.isArray(p.tags) ||
        p.tags.length > 12 ||
        p.tags.some((t) => typeof t !== 'string' || t.length > 40)
      ) {
        return { error: 'tags must be up to 12 strings of up to 40 chars' };
      }
      next.tags = p.tags as string[];
    }
    for (const key of ['icon', 'color'] as const) {
      if (p[key] !== undefined) {
        if (typeof p[key] !== 'string' || (p[key] as string).length > 40)
          return { error: `${key} must be a short string` };
        next[key] = p[key] as string;
      }
    }
    this.overrides[id] = next;
    this.saveOverrides();
    this.reload();
    return { record: this.get(id) };
  }
}

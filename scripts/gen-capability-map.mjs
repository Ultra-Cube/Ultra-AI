#!/usr/bin/env node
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

// gen-capability-map.mjs — regenerate the DERIVED parts of the brain-stack
// capability map from the real sources. Hand-written fields are preserved.
//
// Sources : brain-stack/skills (+ CATALOG.md), brain-stack/agents (+ teams/),
//           brain-stack/environments, model-zoo.yaml
//           (platform/backend/model-zoo/model-zoo.yaml if present, else
//           brain-stack/models/model-zoo.yaml).
// Outputs : brain-stack/capabilities/capability-map.yaml  (derived lines patched in place)
//           brain-stack/capabilities/CAPABILITIES.md      (blocks between
//             <!-- BEGIN GENERATED:name --> / <!-- END GENERATED:name --> replaced)
// Usage   : node scripts/gen-capability-map.mjs [--check]
//   --check  write nothing; exit 1 if generated output differs from disk.
// Reference problems (capability references a skill/agent/environment that
// does not exist) are printed as warnings; they never change the output.
// No build step, no network, no dependencies.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const BS = join(ROOT, "brain-stack");
const CAP_DIR = join(BS, "capabilities");
const MAP_FILE = join(CAP_DIR, "capability-map.yaml");
const MD_FILE = join(CAP_DIR, "CAPABILITIES.md");
const CATALOG = join(BS, "skills", "CATALOG.md");
const ZOO_CANDIDATES = [
  "platform/backend/model-zoo/model-zoo.yaml",
  "brain-stack/models/model-zoo.yaml",
];
const CHECK = process.argv.includes("--check");

const read = (p) => readFileSync(p, "utf8").replace(/\r\n/g, "\n");
const dirs = (p) =>
  existsSync(p)
    ? readdirSync(p, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()
    : [];
const files = (p, ext) =>
  existsSync(p) ? readdirSync(p).filter((f) => f.endsWith(ext)).sort() : [];

// ---------- tiny parsers ----------
const inlineList = (v) =>
  v.trim().replace(/^\[/, "").replace(/\]\s*(#.*)?$/, "").split(",").map((s) => s.trim()).filter(Boolean);

/** First `---` frontmatter block (skips a leading HTML comment banner). */
function frontmatter(text) {
  const lines = text.split("\n");
  const start = lines.indexOf("---");
  if (start < 0) return {};
  const fm = {};
  let key = null;
  for (let i = start + 1; i < lines.length && lines[i] !== "---"; i++) {
    const l = lines[i];
    let m;
    if ((m = l.match(/^([A-Za-z_][\w-]*):\s*(.*)$/))) {
      key = m[1];
      const v = m[2].trim();
      fm[key] = v === "" ? [] : v.startsWith("[") ? inlineList(v) : v.replace(/^["']|["']$/g, "");
    } else if ((m = l.match(/^\s+-\s+(.*)$/)) && Array.isArray(fm[key])) {
      fm[key].push(m[1].trim().replace(/^["']|["']$/g, ""));
    }
  }
  return fm;
}

function parseZoo(text) {
  const zoo = { policy: {}, families: [] };
  let section = null;
  let fam = null;
  let cand = null;
  for (const l of text.split("\n")) {
    if (/^\s*#/.test(l) || l.trim() === "") continue;
    let m;
    if ((m = l.match(/^(\w+):\s*(.*)$/))) {
      section = m[1];
      continue;
    }
    if (section === "policy" && (m = l.match(/^  (\w+):\s*(.*)$/))) {
      const v = m[2].trim();
      zoo.policy[m[1]] = v.startsWith("[") ? inlineList(v) : v;
    } else if (section === "families") {
      if ((m = l.match(/^  ([\w-]+):\s*$/))) {
        fam = { key: m[1], candidates: [] };
        zoo.families.push(fam);
        cand = null;
      } else if ((m = l.match(/^      - id:\s*(\S+)/))) {
        cand = { id: m[1] };
        fam.candidates.push(cand);
      } else if (cand && (m = l.match(/^        (\w+):\s*(.*)$/))) {
        cand[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
      }
    }
  }
  return zoo;
}

/** Capabilities from the YAML map: id + inline-list/scalar keys at 4-space indent. */
function parseCaps(text) {
  const caps = [];
  let cur = null;
  for (const l of text.split("\n")) {
    let m;
    if ((m = l.match(/^  - id:\s*(\S+)/))) {
      cur = { id: m[1] };
      caps.push(cur);
    } else if (/^\S/.test(l) && !l.startsWith("#")) {
      cur = null;
    } else if (cur && (m = l.match(/^    (\w+):\s*(\[.*\])\s*(#.*)?$/))) {
      cur[m[1]] = inlineList(m[2]);
    }
  }
  return caps;
}

// ---------- gather sources ----------
const zooRel = ZOO_CANDIDATES.find((p) => existsSync(join(ROOT, p)));
if (!zooRel) {
  console.error("gen-capability-map: model-zoo.yaml not found in " + ZOO_CANDIDATES.join(" or "));
  process.exit(2);
}
const zoo = parseZoo(read(join(ROOT, zooRel)));

const skillDirs = {
  "ultra-ai-v2": dirs(join(BS, "skills", "ultra-ai-v2")).filter((d) => existsSync(join(BS, "skills", "ultra-ai-v2", d, "SKILL.md"))),
  "ai-engineering": dirs(join(BS, "skills", "ai-engineering")).filter((d) => existsSync(join(BS, "skills", "ai-engineering", d, "SKILL.md"))),
};
const legacyCount = (() => {
  let n = 0;
  const walk = (p) => {
    for (const d of dirs(p)) {
      if (existsSync(join(p, d, "SKILL.md"))) n++;
      walk(join(p, d));
    }
  };
  walk(join(BS, "skills", "legacy"));
  return n;
})();
const catalogSkills = [...new Set([...read(CATALOG).matchAll(/^\| `([^`]+)` \|/gm)].map((m) => m[1]))].sort();
const allSkills = new Set([...skillDirs["ultra-ai-v2"], ...skillDirs["ai-engineering"], ...catalogSkills]);

const agents = files(join(BS, "agents"), ".md")
  .filter((f) => /^a\d\d-/.test(f))
  .map((f) => {
    const fm = frontmatter(read(join(BS, "agents", f)));
    const id = f.replace(/\.md$/, "");
    return { id, name: fm.name || id, description: (fm.description || "").replace(/^[^:]+:\s*/, "") };
  });
const teams = files(join(BS, "agents", "teams"), ".yaml").map((f) => f.replace(/\.yaml$/, ""));
const envs = files(join(BS, "environments"), ".md").map((f) => {
  const fm = frontmatter(read(join(BS, "environments", f)));
  return { id: f.replace(/\.md$/, ""), skills: Array.isArray(fm.skills_whitelist) ? fm.skills_whitelist : [] };
});

// ---------- derived values ----------
const familyKeys = zoo.families.map((f) => f.key);
const researchOnly = zoo.policy.research_only_families || [];
const gatedOff = zoo.policy.gated_models_disabled === "true";
const license = zoo.policy.default_license_class || "permissive";
const cands = zoo.families.flatMap((f) => f.candidates.map((c) => ({ ...c, family: f.key })));
const label = (c) => {
  const parts = [];
  if (c.status === "registered") parts.push(c.runtime || "registered");
  else if (c.status !== "needs-key") parts.push(c.status);
  if (c.requires_env) parts.push("needs " + c.requires_env);
  return `${c.id} (${parts.join(", ")})`;
};
const localC = cands.filter((c) => c.tier === "local");
const cloudC = cands.filter((c) => c.tier === "cloud");

// ---------- capability-map.yaml (patch derived lines) ----------
function patchYaml(text) {
  const lines = text.split("\n");
  const range = (id) => {
    const s = lines.findIndex((l) => l === `  - id: ${id}`);
    if (s < 0) throw new Error(`capability ${id} not found in capability-map.yaml`);
    let e = lines.findIndex((l, i) => i > s && (/^  - id:/.test(l) || /^\S/.test(l)));
    if (e < 0) e = lines.length;
    return [s, e];
  };
  const set = (id, key, value) => {
    const [s, e] = range(id);
    const re = new RegExp(`^(\\s+)${key}:(\\s*)(.*?)(\\s+#.*)?$`);
    for (let i = s; i < e; i++) {
      const m = lines[i].match(re);
      if (m) {
        lines[i] = `${m[1]}${key}:${m[2]}${value}${m[4] || ""}`;
        return;
      }
    }
    throw new Error(`key ${key} not found in capability ${id}`);
  };
  set("ai.agents", "teams", `[${teams.join(", ")}]`);
  set("models.zoo", "description", `${familyKeys.length} model families — ${familyKeys.join(", ")}`);
  set("models.zoo", "source", zooRel === ZOO_CANDIDATES[1] ? "brain-stack/models/model-zoo.yaml" : zooRel);
  set("models.zoo", "default_license_class", license);
  set("models.zoo", "research_only", `[${researchOnly.join(", ")}]`);
  set("models.zoo", "gated_models_disabled", String(gatedOff));
  set("models.zoo", "local", `[${localC.map(label).join(", ")}]`);
  set("models.zoo", "cloud", `[${cloudC.map(label).join(", ")}]`);
  return lines.join("\n");
}

// ---------- CAPABILITIES.md generated blocks ----------
const caps = parseCaps(read(MAP_FILE));
const GROUPS = [
  ["Meta/routing", ["meta"]],
  ["Development", ["dev"]],
  ["AI engineering", ["ai"]],
  ["Design/media", ["design", "media"]],
  ["Quality/security/ops", ["qa", "security", "ops"]],
  ["Business", ["business"]],
  ["Runtimes", ["runtime"]],
  ["Models", ["models"]],
  ["Tools", ["tools"]],
];
const pre = (id) => id.split(".")[0];
const uniq = (a) => [...new Set(a)];
const tick = (a) => a.map((s) => "`" + s + "`").join(", ");

function blockGroups() {
  const rows = ["| Group | Ids | Environments |", "| --- | --- | --- |"];
  const seen = new Set();
  for (const [name, prefixes] of GROUPS) {
    const gc = caps.filter((c) => prefixes.includes(pre(c.id)));
    if (!gc.length) continue;
    gc.forEach((c) => seen.add(c.id));
    const e = uniq(gc.flatMap((c) => c.environments || []));
    rows.push(`| ${name} | ${tick(gc.map((c) => c.id))} | ${e.length ? e.join(", ") : "all"} |`);
  }
  for (const c of caps.filter((c) => !seen.has(c.id))) rows.push(`| Other | \`${c.id}\` | ${(c.environments || []).join(", ") || "all"} |`);
  return rows.join("\n");
}

function blockRoster() {
  const first = agents[0]?.id.split("-")[0], last = agents.at(-1)?.id.split("-")[0];
  const rows = [
    `\`brain-stack/agents/\` defines ${agents.length} agents (${first}–${last}). Capability ids come from the \`agents:\` lists in \`capability-map.yaml\`.`,
    "",
    "| Agent | Role | Capabilities |",
    "| --- | --- | --- |",
  ];
  for (const a of agents) {
    const ids = caps.filter((c) => (c.agents || []).includes(a.id)).map((c) => c.id);
    rows.push(`| ${a.id} | ${a.description.replace(/\|/g, "/")} | ${ids.length ? tick(ids) : "—"} |`);
  }
  return rows.join("\n");
}

function blockTeams() {
  return [
    `\`brain-stack/agents/teams/\`: ${teams.join(", ")}`,
    "(YAML definitions; runtime profiles under `agents/profiles/{hermes,openclaw}`).",
  ].join("\n");
}

function blockZoo() {
  const pol = [`${license} licenses only`];
  if (researchOnly.length) pol.push(researchOnly.map((f) => "`" + f + "`").join("+") + " research-only");
  if (gatedOff) pol.push("gated models disabled");
  const env = uniq(cands.map((c) => c.requires_env).filter(Boolean));
  return [
    `${familyKeys.length} families: \`${familyKeys.join(", ")}\` (source: \`${zooRel}\`).`,
    `Policy: ${pol.join("; ")}.`,
    `Local candidates: ${localC.map((c) => `\`${c.ollama_tag || c.id}\` (${c.status})`).join(", ")}.`,
    `Cloud candidates: ${cloudC.map((c) => `\`${c.id}\` (${c.status})`).join(", ")}; env keys: ${tick(env)}.`,
  ].join("\n");
}

function blockInventory() {
  const v2 = skillDirs["ultra-ai-v2"];
  const inCatalog = new Set(catalogSkills);
  const noCatalog = v2.filter((s) => !inCatalog.has(s));
  const noDir = catalogSkills.filter((s) => !allSkills.has(s) || !(v2.includes(s) || skillDirs["ai-engineering"].includes(s)));
  const rows = [
    "| Source | Count |",
    "| --- | --- |",
    `| Skills, \`skills/ultra-ai-v2\` | ${v2.length} |`,
    `| Skills, \`skills/ai-engineering\` | ${skillDirs["ai-engineering"].length} |`,
    `| Skills, \`skills/legacy\` | ${legacyCount} |`,
    `| \`CATALOG.md\` entries | ${catalogSkills.length} |`,
    `| Agents | ${agents.length} |`,
    `| Teams | ${teams.length} |`,
    `| Environments | ${envs.length} (${envs.map((e) => e.id).join(", ")}) |`,
    `| Model families / candidates | ${familyKeys.length} / ${cands.length} |`,
    `| Capabilities | ${caps.length} |`,
    "",
    `Skills in \`ultra-ai-v2\` missing from \`CATALOG.md\`: ${noCatalog.length ? tick(noCatalog) : "none"}.`,
    `\`CATALOG.md\` entries without a skill directory: ${noDir.length ? tick(noDir) : "none"}.`,
  ];
  return rows.join("\n");
}

function replaceBlock(text, name, body) {
  const b = `<!-- BEGIN GENERATED:${name} -->`;
  const e = `<!-- END GENERATED:${name} -->`;
  const s = text.indexOf(b);
  const t = text.indexOf(e);
  if (s < 0 || t < s) throw new Error(`markers for ${name} missing in CAPABILITIES.md`);
  return text.slice(0, s + b.length) + "\n" + body + "\n" + text.slice(t);
}

function patchMd(text) {
  let out = text;
  for (const [n, f] of [["groups", blockGroups], ["roster", blockRoster], ["teams", blockTeams], ["zoo", blockZoo], ["inventory", blockInventory]]) {
    out = replaceBlock(out, n, f());
  }
  return out;
}

// ---------- reference validation (warnings only) ----------
function validate() {
  const warn = [];
  const agentIds = new Set(agents.map((a) => a.id));
  const envIds = new Set(envs.map((e) => e.id));
  for (const c of caps) {
    for (const s of c.skills || []) if (!allSkills.has(s)) warn.push(`${c.id}: unknown skill ${s}`);
    for (const a of c.agents || []) if (a !== "all" && !agentIds.has(a)) warn.push(`${c.id}: unknown agent ${a}`);
    for (const e of c.environments || []) if (!envIds.has(e)) warn.push(`${c.id}: unknown environment ${e}`);
    for (const t of c.teams || []) if (!teams.includes(t)) warn.push(`${c.id}: unknown team ${t}`);
  }
  const capIds = caps.map((c) => c.id);
  for (const e of envs) {
    // environments_index whitelist patterns are validated in the YAML, not env files
    void e;
  }
  const idx = read(MAP_FILE).split("environments_index:")[1] || "";
  for (const m of idx.matchAll(/^\s+skills_whitelist:\s*\[(.*)\]/gm)) {
    for (const p of m[1].split(",").map((s) => s.trim()).filter(Boolean)) {
      const re = new RegExp("^" + p.replace(/\./g, "\\.").replace(/\*/g, ".*") + "$");
      if (!capIds.some((id) => re.test(id))) warn.push(`environments_index: pattern ${p} matches no capability`);
    }
  }
  return warn;
}

// ---------- run ----------
const files_ = [
  [MAP_FILE, patchYaml],
  [MD_FILE, patchMd],
];
let drift = 0;
const today = new Date().toISOString().slice(0, 10);
const pending = [];
for (const [file, fn] of files_) {
  const cur = read(file);
  let next = fn(cur); // may throw: nothing is written unless every file generated
  const rel = file.slice(ROOT.length + 1);
  if (next === cur) {
    console.log(`ok       ${rel}`);
    continue;
  }
  if (file === MAP_FILE && !CHECK) next = next.replace(/^updated: ".*"$/m, `updated: "${today}"`);
  drift++;
  pending.push([file, rel, next]);
}
for (const [file, rel, next] of pending) {
  if (CHECK) console.log(`DRIFT    ${rel}`);
  else {
    writeFileSync(file, next);
    console.log(`written  ${rel}`);
  }
}
for (const w of validate()) console.warn("warn: " + w);
if (CHECK && drift) {
  console.error(`gen-capability-map --check: ${drift} file(s) differ from generated output; run: node scripts/gen-capability-map.mjs`);
  process.exit(1);
}
console.log(CHECK ? "gen-capability-map --check: up to date" : `gen-capability-map: ${drift} file(s) updated`);

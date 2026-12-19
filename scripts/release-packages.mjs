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

// release-packages.mjs — build typed release packages from TRACKED files only
// (git ls-files), so untracked secrets/.env files can never enter a package.
// Output: release-assets/<tag>/<type>-<tag>.tar.gz + manifest.json + SHA256SUMS
// Usage: node scripts/release-packages.mjs <version> [--type=skills,docs] [--list]
// Also writes (always) sbom.json (CycloneDX-lite) and RELEASE_NOTES.md (git log since previous tag).
// Generated-content types (openwebui-import, n8n-bundle, openapi-bundle, compose-bundle) are staged
// in a temp dir from TRACKED files only; nothing untracked is ever read as a source.
// No build step, no network, no dependencies.
import { execFileSync } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import {
  cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");

/** Anything that looks like a real env file (allow only .example/.template/.sample). */
const SECRET_ENV = /(^|\/)\.env(?!\.(example|template|sample)$)(\..*)?$|\.local\./;

const json = (o) => JSON.stringify(o, null, 2) + "\n";

/** Open WebUI import JSON from tracked tool/function .py files. */
function openwebuiImport(dir, files) {
  const header = (src) => {
    const m = src.match(/^\s*"""\s*\n([\s\S]*?)\n"""/);
    const meta = {};
    if (m) for (const l of m[1].split("\n")) { const k = l.match(/^(\w+):\s*(.*)$/); if (k) meta[k[1]] = k[2]; }
    return meta;
  };
  // Classify by class name, not directory: a `class Tools` is a Tool even when it lives in functions/.
  const all = files.filter((f) => f.endsWith(".py")).map((f) => {
    const content = readFileSync(join(ROOT, f), "utf8");
    const h = header(content);
    const id = basename(f, ".py");
    const kind = /^class\s+Pipe\b/m.test(content) ? "pipe" : /^class\s+Action\b/m.test(content) ? "action"
      : /^class\s+Filter\b/m.test(content) ? "filter" : /^class\s+Tools\b/m.test(content) ? "tool" : "unknown";
    return { kind, entry: { id, name: h.title || id, meta: { description: h.description || "", manifest: h }, content } };
  });
  writeFileSync(join(dir, "tools.json"), json(all.filter((a) => a.kind === "tool").map((a) => a.entry)));
  writeFileSync(join(dir, "functions.json"), json(all.filter((a) => ["pipe", "action", "filter"].includes(a.kind)).map((a) => ({ ...a.entry, type: a.kind }))));
  const unknown = all.filter((a) => a.kind === "unknown").map((a) => a.entry.id);
  if (unknown.length) console.warn(`[warn] openwebui-import: unclassified (skipped): ${unknown.join(", ")}`);
  writeFileSync(join(dir, "README.md"),
    "# Ultra AI — Open WebUI import bundle\n\n" +
    "- `tools.json`: Admin Panel > Workspace > Tools > Import\n" +
    "- `functions.json`: Admin Panel > Functions > Import (pipes/actions/filters; `type` is inferred from the class name)\n\n" +
    "Generated from tracked sources in `control/config/docker/open-webui/{tools,functions}`. " +
    "The format follows Open WebUI's export schema but has not been import-tested against every Open WebUI version; verify on a non-production instance first.\n");
}

function n8nBundle(dir, files) {
  const wfs = files.filter((f) => f.endsWith(".json")).map((f) => ({ file: basename(f), workflow: JSON.parse(readFileSync(join(ROOT, f), "utf8")) }));
  writeFileSync(join(dir, "workflows-all.json"), json(wfs.map((w) => w.workflow)));
  writeFileSync(join(dir, "README.md"),
    "# Ultra AI — n8n workflows bundle\n\n" +
    "Individual workflow files are under `platform/services/n8n-workflows/`. `workflows-all.json` is an array of all workflows " +
    "(n8n UI > Import from File accepts a single workflow; use `bash scripts/n8n-import-workflows.sh` from the repo, or the n8n CLI `import:workflow --separate --input=<dir>`).\n\n" +
    wfs.map((w) => `- ${w.file}: ${w.workflow.name ?? "(unnamed)"}`).join("\n") + "\n");
}

function openapiBundle(dir, files) {
  const index = files.map((f) => ({ file: f, bytes: statSync(join(ROOT, f)).size, sha256: createHash("sha256").update(readFileSync(join(ROOT, f))).digest("hex") }));
  writeFileSync(join(dir, "index.json"), json({ specs: index }));
  writeFileSync(join(dir, "README.md"), "# Ultra AI — OpenAPI bundle\n\nSpecs are kept at their repository paths. `index.json` lists them with sha256.\n\n" + files.map((f) => `- ${f}`).join("\n") + "\n");
}

function composeBundle(dir, files) {
  writeFileSync(join(dir, "README.md"),
    "# Ultra AI — Docker compose bundle\n\n" +
    "Files keep their repository-relative paths because compose files reference sibling config and build contexts.\n" +
    "Env files: copy any `*.example` template to the real name and fill in secrets; real `.env` files are never packaged.\n\n" +
    "## Compose files\n" + files.filter((f) => /compose.*\.ya?ml$/.test(f)).map((f) => `- ${f}`).join("\n") + "\n\n" +
    "## Usage\n```bash\ndocker compose -f infrastructure/docker/docker-compose.yml config   # validate\n" +
    "docker compose -f infrastructure/docker/docker-compose.yml up -d\n```\n" +
    "Some services use `build:` contexts that need the full source tree (see the `source-core` package); images are not bundled.\n");
}

/** VS Code / Kiro / Code-OSS extension (.vsix) built with vsce from tracked files copied to a temp dir.
 *  Returns the built archive path, or null (with a warning) when vsce is unavailable. */
function buildVsix(files, outDir) {
  const tmp = mkdtempSync(join(tmpdir(), "ultra-vsix-"));
  try {
    const prefix = "platform/extensions/ultra-ai-vscode/";
    const dir = join(tmp, "ext");
    for (const f of files.filter((x) => x.startsWith(prefix))) {
      const dest = join(dir, f.slice(prefix.length));
      mkdirSync(dirname(dest), { recursive: true });
      cpSync(join(ROOT, f), dest);
    }
    const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
    const name = `${pkg.name}-${pkg.version}.vsix`;
    const archive = join(outDir, name);
    try {
      execFileSync("npx", ["--yes", "@vscode/vsce@latest", "package", "--no-dependencies", "-o", archive], { cwd: dir, stdio: "inherit", timeout: 600000 });
    } catch (e) {
      console.warn(`[warn] vsix: vsce unavailable or failed (${e.message}); skipping`);
      return null;
    }
    return { name, archive };
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}
/** type -> { description, paths (git pathspecs), exclude (regex on file path) } */
const TYPES = {
  vsix: {
    description: "Ultra AI extension (.vsix) for VS Code / Kiro / Code-OSS (needs npx + network for vsce)",
    paths: ["platform/extensions/ultra-ai-vscode"],
    custom: buildVsix,
  },
  skills: {
    description: "Brain-stack skills, agents, commands, rules, hooks, environments, capability map",
    paths: ["brain-stack"],
  },
  "devin-skills": {
    description: "Agent skill packs (.devin/skills) and subagents (.devin/agents)",
    paths: [".devin/skills", ".devin/agents"],
  },
  "openwebui-bundle": {
    description: "Open WebUI control-panel bundle: loader, branding, setup script",
    paths: ["control/config/docker/open-webui", "scripts/openwebui-setup.sh"],
  },
  "docker-stack": {
    description: "Docker/compose stack, monitoring, nginx, env templates and dev-stack scripts",
    paths: [
      "infrastructure/docker",
      "infrastructure/monitoring",
      "control/config/docker",
      "control/config/monitoring",
      "control/config/nginx",
      "control/config/env",
      "scripts/dev-stack.sh",
      "scripts/port-matrix.sh",
      "scripts/omniroute.sh",
      "scripts/hermes.sh",
      "scripts/agent-mirror.sh",
    ],
    exclude: /(^|\/)\.env$|\.local\./,
  },
  automation: {
    description: "n8n workflows, team artifacts generator and importer",
    paths: ["infrastructure/automation", "scripts/gen-team-artifacts.mjs", "scripts/n8n-import-workflows.sh"],
  },
  "desktop-bridge": {
    description: "Desktop bridge + control-center + Ultra Studio source (Code-OSS product.json)",
    paths: ["platform/devtools", "platform/apps/desktop-ui", "distribution/scripts"],
    exclude: /(^|\/)(node_modules|dist|\.next)\//,
  },
  "control-plane": {
    description: "Directory control systems, policies, compliance and operations",
    paths: ["control"],
    exclude: /(^|\/)\.env$|\.local\./,
  },
  "openwebui-import": {
    description: "Open WebUI tools.json + functions.json import bundle (generated from tracked .py)",
    paths: ["control/config/docker/open-webui/tools", "control/config/docker/open-webui/functions"],
    stage: openwebuiImport,
  },
  "n8n-bundle": {
    description: "n8n workflow JSONs + combined workflows-all.json",
    paths: ["platform/services/n8n-workflows"],
    stage: n8nBundle,
  },
  "openapi-bundle": {
    description: "OpenAPI specs with sha256 index",
    paths: ["contracts", "docs/api", "platform/api/contracts"],
    include: /(openapi|swagger)[^/]*\.(ya?ml|json)$/i,
    stage: openapiBundle,
  },
  "compose-bundle": {
    description: "Docker compose files + env templates + README (no real .env)",
    paths: [
      "infrastructure/docker/docker-compose.yml",
      "control/config/docker/docker-compose.yml",
      "control/config/docker/omniroute/docker-compose.yml",
      "infrastructure/monitoring/stack/hermes/docker-compose.hermes.yml",
      "control/config/env",
    ],
    stage: composeBundle,
  },
  docs: {
    description: "Documentation, audit reports and governance docs",
    paths: ["docs", "README.md", "PROMPT.md", "AGENTS.md", "LICENSE"],
  },
  "source-core": {
    description: "Platform source (frontend, backend, api, shared, services) without build output",
    paths: ["platform", "package.json", "turbo.json", "tsconfig.json"],
    exclude: /(^|\/)(node_modules|dist|\.next)\//,
  },
};

const args = process.argv.slice(2);
const version = args.find((a) => !a.startsWith("--"));
const typeArg = args.find((a) => a.startsWith("--type="));
const wanted = typeArg ? typeArg.slice(7).split(",") : Object.keys(TYPES);

if (args.includes("--list")) {
  for (const [k, v] of Object.entries(TYPES)) console.log(k.padEnd(18), v.description);
  process.exit(0);
}
if (!version || !/^v?\d+\.\d+\.\d+/.test(version)) {
  console.error("usage: release-packages.mjs <version> [--type=a,b] [--list]");
  process.exit(2);
}
for (const t of wanted) if (!TYPES[t]) { console.error(`unknown type: ${t}`); process.exit(2); }

const git = (a) => execFileSync("git", a, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28 });
const tag = version.startsWith("v") ? version : `v${version}`;
const out = join(ROOT, "release-assets", tag);
mkdirSync(out, { recursive: true });
const commit = git(["rev-parse", "HEAD"]).trim();
const dirty = git(["status", "--porcelain"]).trim().length > 0;
const sha = (f) => createHash("sha256").update(readFileSync(f)).digest("hex");

const manifest = { name: "Ultra-AI", tag, commit, dirtyTree: dirty, builtAt: new Date().toISOString(), packages: [] };
const sums = [];

for (const type of wanted) {
  const def = TYPES[type];
  const specs = def.paths.filter((p) => existsSync(join(ROOT, p)));
  let files = git(["ls-files", "-z", "--", ...specs]).split("\0").filter(Boolean);
  if (def.include) files = files.filter((f) => def.include.test(f));
  if (def.exclude) files = files.filter((f) => !def.exclude.test(f));
  files = files.filter((f) => !SECRET_ENV.test(f) && existsSync(join(ROOT, f)));
  if (files.length === 0) { console.warn(`[skip] ${type}: no tracked files`); continue; }
  if (def.custom) {
    const built = def.custom(files, out);
    if (!built) continue;
    const digest = sha(built.archive);
    sums.push(`${digest}  ${built.name}`);
    manifest.packages.push({ type, description: def.description, file: built.name, files: files.length, bytes: statSync(built.archive).size, sha256: digest });
    console.log(`[ok] ${type.padEnd(18)} ${String(files.length).padStart(6)} files  ${(statSync(built.archive).size / 1024).toFixed(0).padStart(7)} KiB`);
    continue;
  }
  const name = `ultra-ai-${type}-${tag}.tar.gz`;
  const prefix = `ultra-ai-${type}-${tag}`;
  const archive = join(out, name);
  if (def.stage) {
    // Stage tracked files (verbatim) + generated files in a temp dir, then tar the dir.
    const tmp = mkdtempSync(join(tmpdir(), "ultra-release-"));
    try {
      const dir = join(tmp, prefix);
      for (const f of files) {
        mkdirSync(dirname(join(dir, f)), { recursive: true });
        cpSync(join(ROOT, f), join(dir, f), { verbatimSymlinks: true });
      }
      def.stage(dir, files);
      execFileSync("tar", ["-czf", archive, "-C", tmp, prefix], { stdio: "inherit" });
    } finally { rmSync(tmp, { recursive: true, force: true }); }
  } else {
    const listFile = join(out, `.${type}.list`);
    writeFileSync(listFile, files.join("\0"));
    execFileSync("tar", ["--null", "-czf", archive, "-C", ROOT, "-T", listFile, "--transform", `s,^,${prefix}/,`], { stdio: "inherit" });
    rmSync(listFile);
  }
  const digest = sha(archive);
  sums.push(`${digest}  ${name}`);
  manifest.packages.push({ type, description: def.description, file: name, files: files.length, bytes: statSync(archive).size, sha256: digest });
  console.log(`[ok] ${type.padEnd(18)} ${String(files.length).padStart(6)} files  ${(statSync(archive).size / 1024).toFixed(0).padStart(7)} KiB`);
}

// ---- SBOM (CycloneDX-lite) from tracked package.json files --------------------------------
function buildSbom() {
  const pj = git(["ls-files", "-z", "--", "package.json", "platform", "brain-stack", "control", "infrastructure", "distribution"])
    .split("\0").filter((f) => /(^|\/)package\.json$/.test(f) && existsSync(join(ROOT, f)));
  const components = [];
  const deps = new Map();
  const depGraph = [];
  const licOf = (name) => {
    try {
      const p = JSON.parse(readFileSync(join(ROOT, "node_modules", name, "package.json"), "utf8"));
      const l = typeof p.license === "string" ? p.license : p.license?.type;
      return l || "NOASSERTION";
    } catch { return "NOASSERTION"; }
  };
  const lic = (l) => [{ license: /^[\w.\-+() ]+$/.test(l) && l !== "NOASSERTION" ? { id: l } : { name: l ?? "NOASSERTION" } }];
  for (const f of pj) {
    let p; try { p = JSON.parse(readFileSync(join(ROOT, f), "utf8")); } catch { continue; }
    if (!p.name) continue;
    const ref = `${p.name}@${p.version ?? "0.0.0"}`;
    components.push({ type: "library", "bom-ref": ref, name: p.name, version: p.version ?? "0.0.0", licenses: lic(p.license ?? "NOASSERTION"), properties: [{ name: "ultra:path", value: f }] });
    const own = [];
    for (const [scope, key] of [["required", "dependencies"], ["optional", "devDependencies"], ["optional", "peerDependencies"]]) {
      for (const [n, v] of Object.entries(p[key] ?? {})) {
        const dref = `${n}@${v}`;
        own.push(dref);
        if (!deps.has(dref)) deps.set(dref, { type: "library", "bom-ref": dref, name: n, version: v, scope, purl: `pkg:npm/${n.replace(/^@/, "%40")}`, licenses: lic(licOf(n)), properties: [{ name: "ultra:version-is-range", value: "true" }] });
        else if (scope === "required") deps.get(dref).scope = "required";
      }
    }
    depGraph.push({ ref, dependsOn: [...new Set(own)] });
  }
  const local = new Set(components.map((c) => c.name));
  const third = [...deps.values()].filter((d) => !local.has(d.name)).sort((a, b) => a["bom-ref"].localeCompare(b["bom-ref"]));
  return {
    bomFormat: "CycloneDX", specVersion: "1.5", serialNumber: `urn:uuid:${randomUUID()}`, version: 1,
    metadata: {
      timestamp: manifest.builtAt,
      tools: [{ vendor: "Ultra Cube Tech", name: "release-packages.mjs (CycloneDX-lite)" }],
      component: { type: "application", name: "Ultra-AI", version: tag, "bom-ref": `Ultra-AI@${tag}`, licenses: lic("UNLICENSED") },
      properties: [{ name: "ultra:commit", value: commit }, { name: "ultra:note", value: "lite: declared ranges, licences read from node_modules when installed else NOASSERTION; not a lockfile-resolved SBOM" }],
    },
    components: [...components, ...third],
    dependencies: depGraph,
  };
}
const sbomFile = join(out, "sbom.json");
writeFileSync(sbomFile, JSON.stringify(buildSbom(), null, 2) + "\n");

// ---- RELEASE_NOTES.md from git log since previous tag ----------------------------------------
function buildNotes() {
  const tags = git(["tag", "--list", "v*", "--sort=-creatordate"]).split("\n").map((t) => t.trim()).filter((t) => t && t !== tag);
  const prevAncestor = tags.find((t) => { try { git(["merge-base", "--is-ancestor", t, "HEAD"]); return true; } catch { return false; } });
  // After a history rewrite old tags may not be ancestors of HEAD; fall back to the newest tag's date.
  const prev = prevAncestor ?? tags[0];
  let range = "HEAD";
  const logArgs = ["log", "--no-merges", "--pretty=format:%h %s"];
  if (prevAncestor) range = `${prev}..HEAD`;
  else if (prev) {
    const since = git(["log", "-1", "--format=%cI", prev]).trim();
    logArgs.push(`--since=${since}`);
    range = `commits since ${prev} (${since}; tag is not an ancestor of HEAD)`;
  }
  logArgs.push(prevAncestor ? range : "HEAD");
  const lines = git(logArgs).split("\n").filter(Boolean);
  const cap = 500;
  return [
    `# Ultra-AI ${tag}`, "",
    `- Commit: ${commit}${dirty ? " (working tree dirty at build time)" : ""}`,
    `- Previous tag: ${prev ?? "(none)"}`,
    `- Commits in range: ${lines.length}`, "",
    "## Changes", "",
    ...lines.slice(0, cap).map((l) => `- ${l}`),
    ...(lines.length > cap ? ["", `... ${lines.length - cap} more commits omitted; run \`git log ${range}\`.`] : []), "",
  ].join("\n");
}
const notesFile = join(out, "RELEASE_NOTES.md");
writeFileSync(notesFile, buildNotes());
for (const f of [sbomFile, notesFile]) {
  sums.push(`${sha(f)}  ${basename(f)}`);
  console.log(`[ok] ${basename(f).padEnd(18)} ${(statSync(f).size / 1024).toFixed(0).padStart(7)} KiB`);
}
manifest.extras = [sbomFile, notesFile].map((f) => ({ file: basename(f), sha256: sha(f) }));

writeFileSync(join(out, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
writeFileSync(join(out, "SHA256SUMS"), sums.join("\n") + "\n");
console.log(`\n${manifest.packages.length} packages -> ${out}${dirty ? "\nWARNING: working tree dirty; packages contain committed content only" : ""}`);

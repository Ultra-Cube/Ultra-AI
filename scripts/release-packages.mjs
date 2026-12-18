#!/usr/bin/env node
// Ultra AI — Ultra Cube Tech (ucubetech.com) — [UCUBETECH-COPYRIGHT]
// release-packages.mjs — build typed release packages from TRACKED files only
// (git ls-files), so untracked secrets/.env files can never enter a package.
// Output: release-assets/<tag>/<type>-<tag>.tar.gz + manifest.json + SHA256SUMS
// Usage: node scripts/release-packages.mjs <version> [--type=skills,docs] [--list]
// No build step, no network, no dependencies.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");

/** type -> { description, paths (git pathspecs), exclude (regex on file path) } */
const TYPES = {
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
  if (def.exclude) files = files.filter((f) => !def.exclude.test(f));
  files = files.filter((f) => existsSync(join(ROOT, f)));
  if (files.length === 0) { console.warn(`[skip] ${type}: no tracked files`); continue; }
  const name = `ultra-ai-${type}-${tag}.tar.gz`;
  const listFile = join(out, `.${type}.list`);
  writeFileSync(listFile, files.join("\0"));
  const archive = join(out, name);
  execFileSync("tar", ["--null", "-czf", archive, "-C", ROOT, "-T", listFile, "--transform", `s,^,ultra-ai-${type}-${tag}/,`], { stdio: "inherit" });
  rmSync(listFile);
  const digest = sha(archive);
  sums.push(`${digest}  ${name}`);
  manifest.packages.push({ type, description: def.description, file: name, files: files.length, bytes: statSync(archive).size, sha256: digest });
  console.log(`[ok] ${type.padEnd(18)} ${String(files.length).padStart(6)} files  ${(statSync(archive).size / 1024).toFixed(0).padStart(7)} KiB`);
}

writeFileSync(join(out, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
writeFileSync(join(out, "SHA256SUMS"), sums.join("\n") + "\n");
console.log(`\n${manifest.packages.length} packages -> ${out}${dirty ? "\nWARNING: working tree dirty; packages contain committed content only" : ""}`);

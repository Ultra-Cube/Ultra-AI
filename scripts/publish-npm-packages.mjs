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

// publish-npm-packages.mjs — publish selected Ultra AI packages to GitHub Packages (npm registry).
// Every input file comes from `git ls-files` (tracked only) and is copied into a temp dir, so
// untracked secrets / .env files can never enter a package. package.json is rewritten per package.
// GitHub requires the npm scope to equal the owning org, hence @ultra-cube/<pkg>.
// Usage: node scripts/publish-npm-packages.mjs <version|vX.Y.Z> [--dry-run] [--only=a,b] [--require-build]
// Auth (real publish): NODE_AUTH_TOKEN via actions/setup-node registry-url, or a user .npmrc.
import { execFileSync, spawnSync } from "node:child_process";
import {
  cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const REGISTRY = "https://npm.pkg.github.com";
const SCOPE = "@ultra-cube";
const REPO_URL = "https://github.com/Ultra-Cube/Ultra-AI";

/** Same filter as release-packages.mjs: real env files and *.local.* never enter a package. */
const SECRET_ENV = /(^|\/)\.env(?!\.(example|template|sample)$)(\..*)?$|\.local\./;
const PRIVATE_KEY = /-----BEGIN [A-Z ]*PRIVATE KEY-----\s*[A-Za-z0-9+/=]{40,}/;

const args = process.argv.slice(2);
const versionArg = args.find((a) => !a.startsWith("--"));
const dryRun = args.includes("--dry-run");
const requireBuild = args.includes("--require-build");
const onlyArg = args.find((a) => a.startsWith("--only="));
const version = versionArg?.replace(/^v/, "");
if (!version || !/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(version)) {
  console.error("usage: publish-npm-packages.mjs <version> [--dry-run] [--only=a,b] [--require-build]");
  process.exit(2);
}

const git = (a) => execFileSync("git", a, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28 });
const tracked = (...specs) => {
  const present = specs.filter((p) => existsSync(join(ROOT, p)));
  if (!present.length) return [];
  return git(["ls-files", "-z", "--", ...present]).split("\0")
    .filter((f) => f && existsSync(join(ROOT, f)) && !SECRET_ENV.test(f));
};
const json = (o) => JSON.stringify(o, null, 2) + "\n";
const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const pub = (short) => `${SCOPE}/${short}`;

/** Published package names; used to rewrite workspace deps. */
const PUBLISHED = {
  "@ultra-ai/core": pub("ultra-ai-core"),
  "ultra-ai-vscode": pub("ultra-ai-vscode"),
};

/** Copy tracked files; map = [{ prefix, to, exclude? }]. Returns count. */
function copyMapped(dir, map) {
  let n = 0;
  for (const { prefix, to, exclude } of map) {
    const files = tracked(prefix).filter((f) => !exclude || !exclude.test(f));
    for (const f of files) {
      const rel = f === prefix ? basename(f) : f.slice(prefix.length).replace(/^\//, "");
      const dest = join(dir, to, rel);
      mkdirSync(dirname(dest), { recursive: true });
      cpSync(join(ROOT, f), dest);
      n++;
    }
  }
  return n;
}

function rewriteDeps(pkg) {
  for (const key of ["dependencies", "peerDependencies", "optionalDependencies"]) {
    const d = pkg[key];
    if (!d) continue;
    for (const [n, v] of Object.entries(d)) {
      if (!n.startsWith("@ultra-ai/") && !(v === "*" && PUBLISHED[n])) continue;
      delete d[n];
      if (PUBLISHED[n] && v === "*") d[PUBLISHED[n]] = version;
      else console.warn(`  [warn] dependency ${n}@${v} is not published; dropped`);
    }
    if (!Object.keys(d).length) delete pkg[key];
  }
}

function finalizePackage(dir, short, base, patch) {
  const pkg = { ...base, ...patch };
  pkg.name = pub(short);
  pkg.version = version;
  delete pkg.private;
  delete pkg.scripts;
  delete pkg.devDependencies;
  delete pkg.workspaces;
  pkg.license = base.license ?? "SEE LICENSE IN LICENSE";
  pkg.repository = { type: "git", url: `git+${REPO_URL}.git` };
  pkg.homepage = REPO_URL;
  pkg.publishConfig = { registry: REGISTRY };
  rewriteDeps(pkg);
  writeFileSync(join(dir, "package.json"), json(pkg));
  if (!existsSync(join(dir, "LICENSE")) && existsSync(join(ROOT, "LICENSE"))) cpSync(join(ROOT, "LICENSE"), join(dir, "LICENSE"));
}

const readme = (title, body) => `# ${title}\n\n${body}\n\nPart of [Ultra AI](${REPO_URL}) by Ultra Cube Tech. Published to GitHub Packages.\n\n` +
  "```ini\n# .npmrc\n@ultra-cube:registry=https://npm.pkg.github.com\n//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}\n```\n";

/** Compile core with plain tsc in an isolated build dir (no turbo/tsup/monorepo build). */
function buildCore(dir, base) {
  const b = mkdtempSync(join(tmpdir(), "ultra-core-build-"));
  try {
    cpSync(join(dir, "src"), join(b, "src"), { recursive: true });
    writeFileSync(join(b, "package.json"), json({
      name: "build", version: "0.0.0", private: true,
      dependencies: base.dependencies ?? {},
      devDependencies: { typescript: "^5.3.3", "@types/node": "^20.0.0" },
    }));
    writeFileSync(join(b, "tsconfig.json"), json({
      compilerOptions: {
        target: "ES2022", module: "commonjs", moduleResolution: "node", lib: ["ES2022"], types: ["node"],
        strict: true, skipLibCheck: true, esModuleInterop: true, declaration: true, outDir: "dist", rootDir: "src",
      },
      include: ["src/**/*"],
    }));
    const run = (cmd, a) => execFileSync(cmd, a, { cwd: b, stdio: "inherit", timeout: 300000 });
    run("npm", ["install", "--no-audit", "--no-fund", "--ignore-scripts", "--no-package-lock"]);
    run("npx", ["--no-install", "tsc", "-p", "tsconfig.json"]);
    cpSync(join(b, "dist"), join(dir, "dist"), { recursive: true });
    return true;
  } catch (e) {
    const msg = `core build failed (${e.message})`;
    if (requireBuild) throw new Error(msg);
    console.warn(`  [warn] ${msg}; publishing TypeScript sources only`);
    return false;
  } finally { rmSync(b, { recursive: true, force: true }); }
}

function skillIndex(dir) {
  const out = [];
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name === "SKILL.md") {
        const txt = readFileSync(p, "utf8");
        const fm = txt.match(/^---\s*\n([\s\S]*?)\n---/m)?.[1] ?? "";
        const get = (k) => fm.match(new RegExp(`^${k}:\\s*(.*)$`, "m"))?.[1]?.trim().replace(/^["']|["']$/g, "") ?? "";
        const rel = p.slice(dir.length + 1);
        out.push({ id: basename(dirname(p)), path: rel, name: get("name") || basename(dirname(p)), description: get("description"), version: get("version") });
      }
    }
  };
  walk(join(dir, "skills"));
  out.sort((a, b) => a.path.localeCompare(b.path));
  writeFileSync(join(dir, "index.json"), json({ version, count: out.length, skills: out }));
  return out.length;
}

const PACKAGES = [
  {
    short: "ultra-ai-core",
    stage(dir) {
      const base = readJson(join(ROOT, "platform/core/package.json"));
      const n = copyMapped(dir, [{ prefix: "platform/core/src", to: "src", exclude: /\.test\.ts$/ }]);
      const built = buildCore(dir, base);
      writeFileSync(join(dir, "README.md"), readme("@ultra-cube/ultra-ai-core",
        "Ultra AI brain-stack router: deterministic request classification, complexity scoring and RouteDecision resolution.\n\n" +
        `Ships compiled CommonJS in \`dist/\` (${built ? "built with tsc" : "NOT built; TypeScript sources only"}) plus the TypeScript sources in \`src/\`.\n` +
        "The capability/registry loaders read brain-stack data files at runtime; pair with `@ultra-cube/ultra-ai-skills`."));
      finalizePackage(dir, this.short, base, built
        ? { main: "dist/index.js", types: "dist/index.d.ts", files: ["dist", "src", "README.md", "LICENSE"] }
        : { main: "src/index.ts", types: "src/index.ts", files: ["src", "README.md", "LICENSE"] });
      return n;
    },
  },
  {
    short: "ultra-ai-skills",
    stage(dir) {
      const n = copyMapped(dir, [
        { prefix: "brain-stack/skills", to: "skills" },
        { prefix: "brain-stack/capabilities", to: "capabilities" },
      ]);
      const count = skillIndex(dir);
      writeFileSync(join(dir, "README.md"), readme("@ultra-cube/ultra-ai-skills",
        `Data package: ${count} Ultra AI brain-stack skills (\`skills/**/SKILL.md\`, catalogue in \`skills/CATALOG.md\`) and the capability map (\`capabilities/\`).\n\n` +
        "`index.json` lists every skill with id, path, name, description and version."));
      finalizePackage(dir, this.short, { description: "Ultra AI brain-stack skills, catalogue and capability map (data package)" },
        { main: "index.json", files: ["skills", "capabilities", "index.json", "README.md", "LICENSE"], keywords: ["ultra-ai", "skills", "agents"] });
      return n;
    },
  },
  {
    short: "ultra-ai-openwebui-bundle",
    stage(dir) {
      const n = copyMapped(dir, [
        { prefix: "control/config/docker/open-webui", to: "open-webui", exclude: /(^|\/)(Dockerfile|\.dockerignore)$/ },
        { prefix: "scripts/openwebui-setup.sh", to: "scripts" },
      ]);
      writeFileSync(join(dir, "README.md"), readme("@ultra-cube/ultra-ai-openwebui-bundle",
        "Open WebUI control-panel bundle: `loader.js`, `custom.css`, branding images, tools, functions and `scripts/openwebui-setup.sh`.\n\n" +
        "For a ready-made image see `ghcr.io/ultra-cube/ultra-ai-openwebui`."));
      finalizePackage(dir, this.short, { description: "Ultra AI Open WebUI loader, branding, tools, functions and setup script" },
        { files: ["open-webui", "scripts", "README.md", "LICENSE"], keywords: ["ultra-ai", "open-webui"] });
      return n;
    },
  },
  {
    short: "ultra-ai-vscode",
    stage(dir) {
      const src = "platform/extensions/ultra-ai-vscode";
      const base = readJson(join(ROOT, src, "package.json"));
      const n = copyMapped(dir, [{ prefix: src, to: "." }]);
      finalizePackage(dir, this.short, base, {});
      return n;
    },
  },
  {
    short: "ultra-ai-agent-teams-config",
    stage(dir) {
      const n = copyMapped(dir, [
        { prefix: "brain-stack/agents/teams", to: "teams" },
        { prefix: "brain-stack/agents/profiles", to: "profiles" },
        { prefix: "platform/services/n8n-workflows", to: "n8n-workflows", exclude: /(?<!\.json)$/ },
      ]);
      writeFileSync(join(dir, "README.md"), readme("@ultra-cube/ultra-ai-agent-teams-config",
        "Agent team definitions (`teams/*.yaml`), Hermes/OpenClaw/subagent profiles (`profiles/`) and n8n workflow JSON (`n8n-workflows/`)."));
      finalizePackage(dir, this.short, { description: "Ultra AI agent team definitions, profiles and n8n workflows" },
        { files: ["teams", "profiles", "n8n-workflows", "README.md", "LICENSE"], keywords: ["ultra-ai", "agents", "n8n"] });
      return n;
    },
  },
];

function scanForSecrets(dir) {
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      const rel = p.slice(dir.length + 1);
      if (e.isDirectory()) walk(p);
      else {
        if (SECRET_ENV.test(rel)) throw new Error(`secret-looking file staged: ${rel}`);
        if (statSync(p).size < (1 << 20) && PRIVATE_KEY.test(readFileSync(p, "latin1"))) throw new Error(`private key material in ${rel}`);
      }
    }
  };
  walk(dir);
}

const only = onlyArg ? onlyArg.slice(7).split(",") : null;
const selected = PACKAGES.filter((p) => !only || only.includes(p.short));
if (!selected.length) { console.error("no packages selected"); process.exit(2); }

const results = [];
for (const p of selected) {
  const tmp = mkdtempSync(join(tmpdir(), "ultra-npm-"));
  const dir = join(tmp, "pkg");
  mkdirSync(dir);
  console.log(`\n=== ${pub(p.short)}@${version}${dryRun ? " (dry-run)" : ""} ===`);
  try {
    const n = p.stage(dir);
    if (n === 0) throw new Error("no tracked files found");
    scanForSecrets(dir);
    const a = ["publish", "--registry", REGISTRY];
    if (version.includes("-")) a.push("--tag", "next");
    if (dryRun) a.push("--dry-run");
    const r = spawnSync("npm", a, { cwd: dir, encoding: "utf8", maxBuffer: 1 << 26 });
    process.stdout.write(r.stdout ?? "");
    process.stderr.write(r.stderr ?? "");
    const text = `${r.stdout}\n${r.stderr}`;
    if (r.status === 0) results.push({ name: p.short, status: dryRun ? "dry-run ok" : "published", files: n });
    else if (!dryRun && /previously published|cannot publish over|already exists|E409/i.test(text)) results.push({ name: p.short, status: "already published (skipped)", files: n });
    else results.push({ name: p.short, status: `FAILED (npm exit ${r.status})`, files: n });
  } catch (e) {
    console.error(`  error: ${e.message}`);
    results.push({ name: p.short, status: `FAILED (${e.message})`, files: 0 });
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}

console.log("\nSummary:");
for (const r of results) console.log(`  ${pub(r.name).padEnd(46)} ${String(r.files).padStart(5)} src files  ${r.status}`);
process.exit(results.some((r) => r.status.startsWith("FAILED")) ? 1 : 0);

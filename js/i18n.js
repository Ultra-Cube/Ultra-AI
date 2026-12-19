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

/* Ultra AI site dictionary (EN + AR). Generated from the page sources; keep both languages complete. */
window.UA_I18N = {
  en: {
    ab1_d: 'Models and data stay on your hardware unless you choose otherwise.',
    ab1_t: 'Local first',
    ab2_d:
      'Live dispatch passes a policy gate and leaves a trail you can read.',
    ab2_t: 'Governed',
    ab3_d:
      'Built on Open WebUI, Hermes, OmniRoute, n8n and Ollama as separate services, never forks.',
    ab3_t: 'Open parts',
    ab4_d: 'What is blocked or unfinished is published on the roadmap.',
    ab4_t: 'Honest status',
    ab_eyebrow: 'About',
    ab_h1: 'Built by Ultra Cube Tech.',
    ab_lead:
      'Ultra AI is the proprietary AI platform of Ultra Cube Tech, developed by the Ultra Zone Team.',
    al_eyebrow: 'Archive',
    al_h: 'All releases.',
    ap_detail: 'Component details',
    ap_eyebrow: 'Architecture',
    ap_h1: 'How the pieces connect.',
    ap_lead:
      'Hover or focus a component for details, click to pin it, or replay a request along its real path.',
    ap_links: 'Connected to:',
    ap_nojs:
      'The interactive diagram needs JavaScript. The ports table below lists every component.',
    ap_sel: 'Selected component',
    api_a1: 'Health',
    api_a2: 'OpenAI-compatible',
    api_a3: 'Agent OS and routing',
    api_a4: 'Models and policy',
    api_a5: 'Engines',
    api_a6: 'Agent teams',
    api_a7: 'Work dispatch',
    api_a8: 'Compliance',
    api_a9: 'Skills',
    api_c1: 'Area',
    api_c2: 'Routes',
    api_eyebrow: 'API overview',
    api_full: 'Full API catalogue',
    api_h: 'One API for the whole stack.',
    api_p:
      'In development, core-api listens on <code>http://localhost:4000</code>. The catalogue is derived from the route registrations in the code; the hand-written OpenAPI subset is <code>docs/api/openapi-control-surface.yaml</code>.',
    ar_cta: 'Open the interactive diagram',
    ar_eyebrow: 'Architecture',
    ar_flow:
      'Open WebUI connects to core-api, which connects to Hermes, OmniRoute, n8n and Ollama.',
    ar_h: 'One front door, one API, many engines.',
    ar_p: 'Open WebUI receives the request. core-api brokers it to the agent runtime, the model router, the automation engine and local models.',
    arch_bridge_d:
      'A helper on the host that core-api calls over JSON-RPC to start and stop engines and to dispatch work to Hermes.',
    arch_claw_d:
      'A background assistant gateway. Open WebUI reaches it through the ultra_openclaw tool; a request and response round trip with Hermes is verified.',
    arch_cloud_d:
      'Optional cloud providers, used only when you add API keys, for example Moonshot for Kimi. Never required.',
    arch_core_d:
      'The heart of the platform: Agent OS registry and router, the policy engine, the OpenAI-compatible /v1 endpoint, engine supervision, work dispatch and the REST API. 459 tests cover it.',
    arch_cortex_d:
      'The memory graph viewer on a pgvector Postgres. It syncs from the brain-stack memory files.',
    arch_desk_d:
      'The Windows installer and the VS Code, Kiro and Code-OSS extension, built from the same repository. They reach the platform through core-api.',
    arch_front_d:
      'The Next.js dashboard with pages for models, workspace, studio, customers, brain-stack, settings and Agent OS. Open WebUI links and frames these pages.',
    arch_gw_d:
      'A model gateway with health checks and circuit breakers that sits between core-api and OmniRoute.',
    arch_hermes_d:
      'The agent runtime. It hosts the five team profiles, with its dashboard on :9120 and api_server on :8642. Its provider is OmniRoute.',
    arch_l0: 'Interfaces and observability',
    arch_l1: 'Control plane',
    arch_l2: 'Agents, automation, routing',
    arch_l3: 'Memory and local models',
    arch_n8n_d:
      'The workflow engine, in a container. It holds seven generated workflows, among them team-escalation and model-router.',
    arch_ollama_d:
      'Local inference in a container. It holds llama3.2:1b, deepseek-r1:1.5b and qwen3.8:27b.',
    arch_omni_d:
      'An OpenAI-compatible router from a prebuilt Docker image. It reaches roughly 270+ models; today the Ollama provider is configured.',
    arch_owui_d:
      'The primary shell. Chat with ultra-ai/auto and open every Ultra control-panel section through the loader. Runs as the ultra-ai-open-webui container.',
    arch_prom_d:
      'Prometheus scrapes core-api metrics and Grafana charts them; Alertmanager listens on :9093. Per-agent traces are not wired yet.',
    arch_svg_label:
      'Ultra AI architecture diagram. Select a component for details.',
    as_desktopzip: 'Portable desktop launcher',
    as_manifest: 'Commit, sizes and digests',
    as_notes: 'Commit subjects since the previous tag',
    as_sbom: 'CycloneDX 1.5 software bill of materials',
    as_setup: 'Windows installer (self-signed)',
    as_sums: 'SHA-256 for every archive',
    as_vsix: 'VS Code, Kiro and Code-OSS extension',
    badge_latest: 'Latest',
    badge_pre: 'Pre-release',
    badge_rec: 'Recommended',
    bd_blk: 'Blocked on owner',
    bd_done: 'Done',
    bd_eyebrow: 'Status board',
    bd_h: 'Done, doing, waiting.',
    bd_p: 'Source last updated 2026-12-18, with the final report dated 2026-12-19.',
    bd_prog: 'In progress',
    brand_home: 'Ultra AI home',
    chip_teams: '5 teams · active',
    ci_fail: 'CI failing',
    ci_pass: 'CI passing',
    ci_running: 'CI running',
    ci_unknown: 'CI status on GitHub',
    cl_eyebrow: 'Changelog',
    cl_h1: 'What shipped, and when.',
    cl_lead:
      'Release notes pulled live from GitHub. If the API is unreachable, a short history from the project docs is shown instead.',
    cm_0: 'Start, stop or inspect Hermes, core-api and the frontend',
    cm_1: 'Probe every port in the matrix',
    cm_2: 'Check the Hermes runtime, dashboard and bridge',
    cm_3: 'Wire Open WebUI to core-api, tools and providers (idempotent)',
    cm_4: 'Regenerate or verify team profiles, OpenClaw configs and n8n workflows',
    cm_5: 'Import the generated workflows into n8n',
    cm_6: 'Run the 9-step verification (ports, generators, skills, tests, type checks)',
    cm_c1: 'Command',
    cm_c2: 'What it does',
    cm_eyebrow: 'Commands',
    cm_h: 'Commands you will use most.',
    copied: 'Copied to clipboard',
    copy: 'Copy',
    copy_aria: 'Copy to clipboard',
    copy_failed: 'Copy failed. Select the text and copy it manually.',
    copy_sha: 'Copy checksum of',
    ct1: 'GitHub issues',
    ct1d: 'Report a bug or ask a question.',
    ct2d: 'The company website.',
    ct3d: 'The development team.',
    ct4d: 'The GitHub organisation.',
    ct_eyebrow: 'Contact',
    ct_h: 'Where to find us.',
    ct_p: 'Questions, bugs and ideas go through GitHub. The company and the team have their own sites.',
    cta_dl: 'Download',
    cta_explore: 'Explore features',
    cta_eyebrow: 'Ready when you are',
    cta_h: 'Get Ultra AI <span class="grad" data-live="version">v0.4.x</span>',
    cta_p:
      'Windows installer, VS Code extension, packages, checksums and an SBOM, straight from GitHub Releases.',
    cta_qs: 'Quick start',
    dc_eyebrow: 'Documentation',
    dc_h1: 'Start in minutes, dig as deep as you like.',
    dc_lead:
      'A quick start you can copy, an index of the guides in the repository, an API overview and the questions people ask first.',
    dl_all: 'All assets on GitHub Releases',
    dl_button: 'Download {v}',
    dl_failed: 'Could not load live release data. Use the links below.',
    dl_fallback:
      'Get the installer, VS Code extension, packages, checksums and SBOM from the latest release:',
    dl_latest: 'Latest release',
    dl_loading: 'Loading the latest release…',
    dl_no_win:
      'The desktop installer is not attached to the latest release. Use the packages below or open the release page on GitHub.',
    dl_no_win_h: 'No installer on this release yet',
    dp_ci_l: 'Build status:',
    dp_eyebrow: 'Download',
    dp_h1: 'Get the latest build.',
    dp_lead:
      'Live from GitHub Releases: installer, extension, packages, checksums and an SBOM.',
    dp_sbom:
      'Every release ships <code>SHA256SUMS</code> and a CycloneDX 1.5 <code>sbom.json</code> built from the tracked workspace manifests. Declared version ranges are listed, not lockfile-resolved versions.',
    dp_verify_p:
      'Every file is listed with its SHA-256 digest. Verify before you run anything.',
    f_automation: 'n8n automation',
    f_brain: 'Brain-Stack map and 3D',
    f_desktop: 'Desktop app and VS Code',
    f_dev: 'Developer',
    f_memory: 'Cortex memory',
    f_org: 'GitHub organisation',
    f_panel: 'Open WebUI control panel',
    f_policy: 'Policy and governance',
    f_proj: 'Project',
    f_prop: 'Proprietary AI Platform',
    f_routing: 'Model routing and OmniRoute',
    f_team: 'Team',
    f_teams: 'Agent teams on Hermes',
    fa_arabic:
      'This site is bilingual with full right-to-left layout. In Open WebUI you can set the default locale to Arabic with OWUI_DEFAULT_LOCALE=ar. The Next.js dashboard has no translation layer yet.',
    fa_cloud:
      'Routing is local first: the default policy prefers models on Ollama. Cloud providers are used only if you add API keys and the policy allows them.',
    fa_left:
      'The roadmap lists it openly: items waiting on owner decisions, such as a Moonshot key for Kimi, legal sign-off and a trusted signing certificate, and work still in progress.',
    fa_models:
      'Ollama currently holds llama3.2:1b, deepseek-r1:1.5b and qwen3.8:27b. The catalogue lists 18 entries across 8 families; the rest need a pull or an API key.',
    fa_os:
      'The stack is developed and verified inside WSL (Ubuntu) on Windows. The installer is Windows only. The packages are plain tar.gz archives.',
    fa_oss:
      'No. Ultra AI is proprietary software of Ultra Cube Tech. It integrates open-source components, which keep their own licences listed in the third-party notices.',
    fa_smart:
      'The installer is signed with a self-signed certificate until a trusted code-signing certificate is available. Check its SHA-256 against SHA256SUMS before you run it.',
    fa_what:
      'Ultra AI is a control layer around Open WebUI. It adds a control panel, a core API that routes work, Hermes agent teams, OmniRoute model routing, n8n automation, a policy engine and Cortex memory.',
    fb_automation_0:
      '<strong>7 workflows:</strong> one per team (5), <code>team-escalation</code> and <code>model-router</code>.',
    fb_automation_1:
      '<strong>Import script:</strong> <code>scripts/n8n-import-workflows.sh</code> loads them into the <code>ultra-ai-n8n</code> container.',
    fb_automation_2:
      '<strong>Packaged:</strong> the <code>n8n-bundle</code> release package ships the JSON files plus a combined <code>workflows-all.json</code>.',
    fb_automation_3:
      '<strong>Visible:</strong> the automation page reads workflows from n8n and shows their state.',
    fb_brain_0:
      '<strong>59 skills</strong> (SKILL.md files) validated by <code>check-skills.mjs</code> with 0 errors, plus 8 platform skills with icon and colour.',
    fb_brain_1:
      '<strong>16 agents</strong> (a00 to a15) mapped to capability ids across 9 environment profiles.',
    fb_brain_2:
      '<strong>Capability map</strong> generated by <code>gen-capability-map.mjs</code>, with a <code>--check</code> mode for CI.',
    fb_brain_3:
      '<strong>Editable skills:</strong> the skills page edits metadata overrides and reloads the registry.',
    fb_desktop_0:
      '<strong>Windows installer</strong> <code>UltraAI-Setup-&lt;version&gt;.exe</code> and a portable zip. The certificate is self-signed for now; a trusted code-signing certificate is held by the owner.',
    fb_desktop_1:
      '<strong>VS Code extension</strong> <code>ultra-ai-vscode-&lt;version&gt;.vsix</code>, also published as the npm package <code>@ultra-cube/ultra-ai-vscode</code>.',
    fb_desktop_2:
      '<strong>desktop-bridge</strong> on port 19477 lets the platform start and stop local engines over JSON-RPC.',
    fb_memory_0:
      '<strong>Live on port 3010</strong> with its own pgvector Postgres; the last recorded status showed 30 memories and 164 entities.',
    fb_memory_1:
      '<strong>Project memory:</strong> 16 artifacts under <code>brain-stack/memory/project/</code>, such as architecture, components, timeline and runbooks.',
    fb_memory_2:
      '<strong>Regenerable:</strong> parts are rebuilt by <code>scripts/gen-project-memory.py</code>.',
    fb_panel_0:
      '<strong>Launchpad and Dashboard:</strong> live host and service health, with CPU, memory, uptime and core services up.',
    fb_panel_1:
      '<strong>Services and engines:</strong> probe, start and stop engines such as Ollama, n8n and Open WebUI through the engine supervisor.',
    fb_panel_2:
      '<strong>core-api first:</strong> it is the first connection in Open WebUI, and <code>ultra-ai/auto</code> is the default model.',
    fb_panel_3:
      '<strong>Built-in hooks:</strong> the tool <code>ultra_ai_control</code>, the action <code>ultra_open_dashboard</code>, the pipe <code>ultra_agent_os</code> and trusted-identity headers for single sign-on.',
    fb_policy_0:
      '<strong>7 seeded model rules</strong> with <code>POST /policy/evaluate</code> and <code>GET /policy/rules</code>.',
    fb_policy_1:
      '<strong>Routing policy</strong> with <code>localFirst</code> and <code>blockResearchOnly</code>, edited on the models page and validated before it is saved.',
    fb_policy_2:
      '<strong>A 403 gate</strong> on live Hermes dispatch when a rule denies it.',
    fb_policy_3:
      '<strong>Compliance endpoints:</strong> consent, data export, data delete and an access log.',
    fb_routing_0:
      '<strong>8 model families, 18 catalogue entries</strong> with tier, runtime and key requirements.',
    fb_routing_1:
      '<strong>Local models on Ollama:</strong> <code>llama3.2:1b</code>, <code>deepseek-r1:1.5b</code> and <code>qwen3.8:27b</code>. On five fixed prompts the first scored 5/5 and the second 3/5.',
    fb_routing_2:
      '<strong>OmniRoute</strong> runs from a prebuilt Docker image on port 20128. Today only the Ollama provider is configured; cloud routes need your keys.',
    fb_routing_3:
      '<strong>Kimi K2 and K3</strong> need about 1 TB locally, so they stay catalogue-only until a Moonshot API key is supplied.',
    fb_teams_0:
      '<strong>All five teams active</strong> with a per-team escalation threshold and a daily dispatch cap.',
    fb_teams_1:
      '<strong>Live dispatch:</strong> core-api to desktop-bridge to the Hermes executor, with a dry-run endpoint and guardrails per team.',
    fb_teams_2:
      '<strong>Hermes runtime</strong> on port 9119, with a JSON-RPC 2.0 round trip verified (<code>gateway.ping</code>, <code>session.list</code>). Its dashboard shows sessions, skills, cron and MCP.',
    fb_teams_3:
      '<strong>OpenClaw</strong> gateway on port 18789 as the background assistant, reachable as an Open WebUI tool.',
    fc1: 'Project',
    fc2: 'Developer',
    fc3: 'Team',
    fc4: 'GitHub organisation',
    fc5: 'Repository',
    fc6: 'Working branch',
    fc7: 'Latest release',
    fd_automation:
      'Seven generated workflows import into n8n and connect agent teams with your tools.',
    fd_brain:
      'Explore services, engines, agents and 59 skills as an interactive map or a 3D graph.',
    fd_desktop:
      'A Windows installer and a VS Code extension bring Ultra AI to your workstation.',
    fd_memory:
      'See what the system remembers as a navigable memory graph backed by pgvector.',
    fd_panel:
      'A launchpad, dashboard, services, models, skills and settings injected into Open WebUI. 35 sections in one shell.',
    fd_policy:
      'A rule-based policy engine gates model use and live agent dispatch, with consent and audit endpoints.',
    fd_routing:
      'Local-first routing by policy through one OpenAI-compatible endpoint, with OmniRoute for the long tail.',
    fd_teams:
      'Five declared teams with roles, guardrails and a daily cap, run on the Hermes runtime.',
    fl_automation:
      'n8n connects the agent teams to your tools. The workflows are generated from the same team definitions, so they never drift from what the agents do.',
    fl_brain:
      'Brain-Stack is the capability and knowledge layer of the platform. It is shown as an interactive map and as a 3D graph, and it feeds the router that decides what runs where.',
    fl_desktop:
      'Bring Ultra AI to your workstation with a Windows installer and an extension for VS Code, Kiro and Code-OSS. Both are built from the same repository as the platform.',
    fl_memory:
      'Cortex viz turns what the system remembers into a graph you can navigate. It is MIT-licensed and runs on its own Postgres with the pgvector extension.',
    fl_panel:
      'Open WebUI v0.13.3 is the primary shell on port 8080. The Ultra loader adds a control panel with 35 sections that embed or open the dashboard, engines, agents, models, skills, Hermes, OmniRoute and more.',
    fl_policy:
      'A rule-based policy engine decides which models may run and whether a live agent dispatch is allowed. Consent, export and access-log endpoints cover the data side.',
    fl_routing:
      'Ask for <code>ultra-ai/auto</code> and policy decides. Requests enter one OpenAI-compatible endpoint, are classified, and go to a local model first. OmniRoute widens the reach to roughly 270+ routable models.',
    fl_teams:
      'Five teams (anymodelbot, dot, grok-bot, muse and skilltree) are declared in YAML. One generator turns them into Hermes profiles, OpenClaw configs and n8n workflows, so the definition stays in one place.',
    foot_api: 'API overview',
    foot_blurb:
      'One control plane for your agents, models and automation. Self-hosted, policy-governed, built on open tools.',
    foot_company: 'Company',
    foot_faq: 'FAQ',
    foot_issues: 'Report an issue',
    foot_lic:
      'Proprietary licence. Third-party components keep their own licences.',
    foot_org: 'GitHub organisation',
    foot_product: 'Product',
    foot_qs: 'Quick start',
    foot_release: 'Latest release: {v}',
    foot_release_fail: 'Releases on GitHub',
    foot_release_idle: 'Latest release: loading…',
    foot_repo: 'Source repository',
    foot_resources: 'Resources',
    foot_ucube: 'Ultra Cube Tech',
    foot_zone: 'Ultra Zone Team',
    fp_cta_h: 'See it running.',
    fp_cta_p:
      'Follow the quick start, or download the latest release and check the checksums first.',
    fp_eyebrow: 'Features',
    fp_h1: 'Everything the stack does, in depth.',
    fp_lead:
      'Eight capabilities, each with the screen it lives on, what it really does today and how the pieces connect.',
    fp_nav: 'On this page',
    fq_arabic: 'Is there an Arabic interface?',
    fq_cloud: 'Does it send my data to the cloud?',
    fq_eyebrow: 'FAQ',
    fq_h: 'Questions people ask first.',
    fq_left: 'What is not finished?',
    fq_models: 'Which models run locally?',
    fq_os: 'Which operating systems are supported?',
    fq_oss: 'Is Ultra AI open source?',
    fq_smart: 'Why does Windows warn me about the installer?',
    fq_what: 'What is Ultra AI?',
    fs_automation_0: 'Generate the artifacts from the team YAML.',
    fs_automation_1: 'Import them into n8n on port 5678.',
    fs_automation_2:
      'Activate the workflows you want; they call back into core-api, for example the model router.',
    fs_brain_0: 'The complexity evaluator scores the request from 0 to 100.',
    fs_brain_1:
      'The skill classifier maps it to a domain, an environment and capability ids.',
    fs_brain_2:
      'The environment profile sets token budget and gates, then the model policy picks a tier.',
    fs_desktop_0: 'Download the file from the latest release.',
    fs_desktop_1:
      'Run the installer, or install the extension with <code>code --install-extension</code>.',
    fs_desktop_2:
      'Check the file against <code>SHA256SUMS</code> before you run it.',
    fs_memory_0:
      'Facts and decisions are kept as files in <code>brain-stack/memory</code>.',
    fs_memory_1:
      '<code>cortex-sync.py</code> syncs them into the pgvector database.',
    fs_memory_2: 'The viewer draws entities and links so you can follow them.',
    fs_panel_0:
      'Open WebUI loads the Ultra loader script and the Ultra palette.',
    fs_panel_1: 'Each section opens as an embedded page or in a new tab.',
    fs_panel_2:
      'Controls call core-api, which asks desktop-bridge to start or stop an engine.',
    fs_policy_0: 'An action is requested: use a model, dispatch to a team.',
    fs_policy_1: 'The engine evaluates the rules and returns allow or deny.',
    fs_policy_2:
      'Engine writes and dispatches leave an audit trail. Tool-level policy beyond models and dispatch is still on the roadmap.',
    fs_routing_0:
      'The request arrives at <code>POST /v1/chat/completions</code> with model <code>ultra-ai/auto</code>.',
    fs_routing_1:
      'The router classifies the task and the policy picks a tier, local first.',
    fs_routing_2:
      'The call goes through OmniRoute to Ollama or a configured provider, with fallbacks.',
    fs_teams_0: 'A team is defined once in YAML.',
    fs_teams_1:
      '<code>gen-team-artifacts.mjs</code> writes the profiles, configs and workflows (and checks they are in sync).',
    fs_teams_2:
      'A dispatch passes the policy gate, runs on Hermes and leaves a trail you can read under /work/trails.',
    ft_all: 'All features',
    ft_eyebrow: 'Capabilities',
    ft_h: 'Eight capabilities, one shell.',
    g_desktop: 'Desktop installer',
    g_pkgs: 'Packages',
    g_sums: 'Checksums, SBOM and notes',
    g_vsix: 'VS Code extension',
    gd_api: 'API catalogue',
    gd_brain: 'Brain-Stack capabilities',
    gd_cap: 'Capability matrix',
    gd_docker: 'Docker setup',
    gd_eyebrow: 'Guides',
    gd_final: 'Final report',
    gd_h: 'Guides in the repository.',
    gd_legal: 'Third-party notices',
    gd_master: 'Master architecture',
    gd_owui: 'Open WebUI integration',
    gd_p: 'These open on GitHub, on the Release/Dev branch.',
    gd_prod: 'Production deployment',
    gd_readme: 'README',
    gd_rel: 'Release packaging',
    gd_resume: 'Resume guide',
    gdd_api: 'Every route registered by core-api and the gateway.',
    gdd_brain: 'The capability map used by the router.',
    gdd_cap: 'Which engines Ultra AI can observe and control, and how.',
    gdd_docker: 'Containers, compose files and env templates.',
    gdd_final: 'What was delivered per phase and what is still blocked.',
    gdd_legal: 'Licences of the open-source parts.',
    gdd_master: 'The platform architecture in full.',
    gdd_owui: 'How the control panel plugs into the shell.',
    gdd_prod: 'Running the platform beyond a dev machine.',
    gdd_readme: 'Overview, screenshots and the integration layer.',
    gdd_rel: '13 package types, SBOM, checksums and GitHub Packages.',
    gdd_resume: 'How to pick the project up where it stopped.',
    gt_aria: 'Gate status',
    gt_eyebrow: 'Quality gates',
    gt_h: 'Seven gates, three passed.',
    gt_note:
      'G0 reconciliation · G1 verification · G2 integration · G3 Agent OS · G4 skills · G5 design · G6 release.',
    hero_eyebrow: 'Self-hosted · Policy-governed · Open tools',
    hero_h1:
      'One control plane for <span class="grad">every agent, model and automation.</span>',
    hero_lead:
      'Ultra AI wraps Open WebUI with a control panel that runs your whole AI stack: agent teams, model routing, workflow automation, policy and memory. Local first, and yours.',
    hist_h0_0:
      'First GitHub release, created by the tag-triggered <code>release-publish</code> workflow, with 18 assets.',
    hist_h0_1:
      '14 typed packages including <code>ultra-ai-vscode-0.4.0.vsix</code>, plus <code>manifest.json</code>, <code>SHA256SUMS</code>, <code>sbom.json</code> and <code>RELEASE_NOTES.md</code>.',
    hist_h0_2:
      'The self-signed Windows installer was built locally and is not attached to this release.',
    hist_h1_0:
      'GitHub Packages publishing on every version tag: npm <code>@ultra-cube/ultra-ai-core</code>, <code>-skills</code>, <code>-openwebui-bundle</code>, <code>-vscode</code> and <code>-agent-teams-config</code>.',
    hist_h1_1:
      'Container image <code>ghcr.io/ultra-cube/ultra-ai-openwebui</code> with the loader, palette, branding and tools baked in.',
    hist_h1_2: 'A Windows job builds the installer and the portable zip.',
    hist_h2_0:
      'Copyright banner applied to 1,335 files in their own comment syntax, with a <code>--check</code> mode for CI.',
    hist_h2_1:
      'Branch clean-up: archive tags pushed, <code>master</code> fast-forwarded, <code>main</code> aligned.',
    hist_h2_2:
      'This site is published to <code>gh-pages</code> by the <code>pages</code> workflow.',
    hm1: '35 control-panel sections',
    hm2: '5 agent teams',
    hm3: 'Runs on your hardware',
    how_h: 'How it works',
    in_dk_note:
      'New GHCR packages start private until the owner makes them public. If the pull is denied, log in with a token that has read:packages.',
    in_dk_p:
      'Open WebUI with the Ultra AI control panel, loader, branding and tools baked in.',
    in_eyebrow: 'Install',
    in_h: 'Pick your route.',
    in_npm_list:
      'Also published: <code>ultra-ai-openwebui-bundle</code>, <code>ultra-ai-vscode</code> and <code>ultra-ai-agent-teams-config</code>.',
    in_npm_p:
      'Packages live under the <code>@ultra-cube</code> scope on GitHub Packages. Use a token with <code>read:packages</code>.',
    in_src_p:
      'Clone the repository and start the stack inside WSL, or build the release packages yourself.',
    in_t_docker: 'Docker',
    in_t_npm: 'npm',
    in_t_src: 'From source',
    in_t_win: 'Windows and VS Code',
    in_tabs: 'Install method',
    in_win_note:
      'The installer is signed with a self-signed certificate, so Windows SmartScreen will warn you. Compare the hash with SHA256SUMS first.',
    in_win_p:
      'Check the installer hash, then run it. Install the extension from the downloaded file.',
    lang_switch: 'Switch language to Arabic',
    learn_more: 'Learn more',
    lg_eyebrow: 'Legal',
    lg_p1:
      'Ultra AI is proprietary software and the confidential property of Ultra Cube Tech. It is provided for internal use within Ultra Cube and its licensed clients only. No part of it may be reproduced, distributed, modified, sublicensed or used for any commercial purpose without prior written permission from Ultra Cube Tech.',
    lg_p2:
      'Third-party open-source components keep their own licences. See the third-party notices in the repository for the full inventory.',
    log_all: 'All releases on GitHub',
    log_count: '{n} releases from the GitHub API',
    log_failed:
      'Could not load live releases. The static history below is from the project docs.',
    log_less: 'Show less',
    log_loading: 'Loading releases…',
    log_more: 'Show full notes',
    log_nonotes: 'No release notes were published for this version.',
    log_on_gh: 'Open on GitHub',
    menu_toggle: 'Menu',
    ms_eyebrow: 'Mission',
    ms_h: 'Make a governed AI stack easy to run on your own hardware.',
    ms_p: 'Running agents, models and automation usually means a dozen tools with a dozen dashboards. Ultra AI puts them behind one control plane, so you can route work, hand it to agent teams and watch the system from a single place.',
    n_assets: '{n} assets',
    nav_about: 'About',
    nav_api: 'API overview',
    nav_arch: 'Architecture',
    nav_cmd: 'Commands',
    nav_dl: 'Download',
    nav_docs: 'Docs',
    nav_faq: 'FAQ',
    nav_features: 'Features',
    nav_guides: 'Guides',
    nav_log: 'Changelog',
    nav_main: 'Main',
    nav_qs: 'Quick start',
    nav_road: 'Roadmap',
    next: 'Next screenshot',
    nf_h: 'This page wandered off the graph.',
    nf_home: 'Back to home',
    nf_p: 'The address does not match any page on this site. Try one of these instead.',
    pk_automation: 'n8n tooling and team-artifact generator',
    'pk_compose-bundle': 'Compose files and env templates only',
    'pk_control-plane': 'The control/ tree',
    'pk_desktop-bridge': 'Desktop bridge and control-center sources',
    'pk_devin-skills': 'Agent skill and subagent catalogue',
    'pk_docker-stack': 'Compose stack, monitoring, nginx, env templates',
    pk_docs: 'Documentation and governance files',
    'pk_n8n-bundle': 'Seven n8n workflows plus a combined file',
    'pk_openapi-bundle': 'OpenAPI specs with a sha256 index',
    'pk_openwebui-bundle': 'Open WebUI loader, branding, setup script',
    'pk_openwebui-import': 'Open WebUI tools.json and functions.json',
    pk_skills: 'Brain-Stack skills, agents, commands, rules',
    'pk_source-core': 'platform/ sources and workspace files',
    pl1_d:
      'A launchpad, dashboard, services and engines, models, skills and settings. Start and stop engines through the engine supervisor.',
    pl1_t: 'Control',
    pl2_d:
      'The Agent OS router classifies each task and picks a model by policy, local first. OmniRoute extends reach to roughly 270+ models.',
    pl2_t: 'Route',
    pl3_d:
      'Hermes agent teams, OpenClaw and n8n workflows do the work behind guardrails, escalation thresholds and a daily cap.',
    pl3_t: 'Automate',
    pr_eyebrow: 'Principles',
    pr_h: 'What we hold to.',
    prev: 'Previous screenshot',
    pt_11434: 'Local model inference',
    pt_18789: 'Background assistant gateway',
    pt_19477: 'JSON-RPC bridge to the host',
    pt_20128: 'OpenAI-compatible model router',
    pt_3000: 'Next.js dashboard',
    pt_3001: 'Dashboards for Prometheus metrics',
    pt_3008: 'Agent mirror launcher',
    pt_3010: 'Memory graph on pgvector',
    pt_4000: 'REST API, /v1, Agent OS, policy',
    pt_4100: 'Model gateway with circuit breakers',
    pt_5678: 'Workflow automation',
    pt_8080: 'Primary shell and chat',
    pt_8642: 'Hermes OpenAI-style API',
    pt_9090: 'Metrics store',
    pt_9093: 'Alert routing',
    pt_9119: 'Agent runtime (serve)',
    pt_9120: 'Hermes sessions, skills, cron, MCP',
    pt_c1: 'Port',
    pt_c2: 'Service',
    pt_c3: 'Role',
    pt_eyebrow: 'Ports',
    pt_h: 'The port matrix.',
    pt_p: 'Every service listens on localhost. Probe them all with <code>bash scripts/port-matrix.sh</code>.',
    qs1: '<strong>Prepare.</strong> Install WSL2 with Ubuntu, Docker Desktop with WSL integration, and Node 24 through nvm.',
    qs2: '<strong>Clone</strong> the repository.',
    qs3: '<strong>Install.</strong> The Prisma client is generated by the root postinstall.',
    qs4: '<strong>Start the stack.</strong> Hermes on :9119, core-api on :4000 and the frontend on :3000 run detached.',
    qs5: '<strong>Wire Open WebUI</strong> (safe to repeat) and open it at <code>http://localhost:8080</code>.',
    qs6: '<strong>Check status</strong> and probe the port matrix.',
    qs_eyebrow: 'Quick start',
    qs_h: 'From clone to a running stack.',
    qs_p: 'On Windows, run everything inside WSL. These steps start Hermes, core-api and the frontend, with Open WebUI as the shell.',
    rec_fallback_e: 'Recommended download',
    rec_fallback_h: 'Latest release on GitHub',
    rec_for_linux: 'Recommended for Linux',
    rec_for_mac: 'Recommended for macOS',
    rec_for_other: 'Recommended download',
    rec_for_windows: 'Recommended for Windows',
    rights: 'All rights reserved.',
    rm_blocked0_d:
      'About 1 TB locally. Needs a Moonshot API key; intake script is ready.',
    rm_blocked0_t: 'Kimi K2 and K3',
    rm_blocked1_d:
      'Needs the owner URL and credentials to activate ultra-core-bridge.',
    rm_blocked1_t: 'Ultra-Core credentials',
    rm_blocked2_d:
      'Written opinion for the token and crypto parts. Blocks external commercial release and gate G6.',
    rm_blocked2_t: 'Legal sign-off',
    rm_blocked3_d:
      'The installer uses a self-signed certificate and is not attached to v0.4.0. The signing certificate is held by the owner.',
    rm_blocked3_t: 'Trusted code signing',
    rm_blocked4_d:
      'The sources are unidentified, and the spec forbids building until they are.',
    rm_blocked4_t: 'ArtCraft, web3ui, kiri',
    rm_blocked5_d:
      'Needs ZFS, Incus and Tailscale. A dedicated VM is selected and needs owner consent to install Multipass.',
    rm_blocked5_t: 'AgentVerse-OS',
    rm_blocked6_d:
      'Owner steps: set Pages to gh-pages, and make GHCR and npm packages public.',
    rm_blocked6_t: 'Pages and package visibility',
    rm_blocked7_d:
      'The Next.js dashboard has no i18n layer. Adopting one is a product decision.',
    rm_blocked7_t: 'Arabic UI in the dashboard',
    rm_done0_d:
      'Branch Release/Dev chosen, prior plans inventoried, master prompt written.',
    rm_done0_t: 'Sync, probe, intake',
    rm_done1_d:
      'Git audit, file-drift audit and skills audit with a per-commit CSV.',
    rm_done1_t: 'Audit',
    rm_done2_d:
      'Type-check, lint, tests, build and an HTTP route sweep recorded.',
    rm_done2_t: 'Full verification',
    rm_done3_d: '16 memory artifacts under brain-stack/memory/project.',
    rm_done3_t: 'Project memory',
    rm_done4_d: 'Trusted-identity headers with Open WebUI, verified live.',
    rm_done4_t: 'Single sign-on',
    rm_done5_d: 'Seven workflows generated and imported into n8n.',
    rm_done5_t: 'n8n and agent teams',
    rm_done6_d: 'Runs from a prebuilt Docker image, healthy on port 20128.',
    rm_done6_t: 'OmniRoute',
    rm_done7_d:
      'Start and stop of Docker engines verified through core-api and desktop-bridge.',
    rm_done7_t: 'Engine supervisor',
    rm_done8_d: 'Eight platform skills and 59 validated SKILL.md files.',
    rm_done8_t: 'Skills layer',
    rm_done9_d:
      '13 package types, SBOM, checksums, GitHub Packages and releases v0.4.0 to v0.4.2.',
    rm_done9_t: 'Release packaging',
    rm_eyebrow: 'Roadmap',
    rm_h1: 'Where the project stands.',
    rm_lead:
      'Built from the real rows of <code>docs/audit/prompt-phase-status.md</code>: what is done, what is in progress and what waits on a decision from the owner.',
    rm_prog0_d:
      'Five teams are active with guardrails and live dispatch. Item-level gaps remain open.',
    rm_prog0_t: 'Agent teams',
    rm_prog1_d:
      'Capability matrix and API catalogue done. Per-app integration items continue.',
    rm_prog1_t: 'Integrations',
    rm_prog2_d:
      'Registry, router and 18 catalogue entries exist. Lifecycle covers Docker engines only.',
    rm_prog2_t: 'Agent OS and model zoo',
    rm_prog3_d:
      'Accessibility violations fell from 151 to 2 across 25 pages. RTL and contrast acceptance are still to be measured.',
    rm_prog3_t: 'Design sweep',
    rm_prog4_d:
      'The loader links and frames the Next.js pages; they are not yet ported as Functions or Tools.',
    rm_prog4_t: 'Port pages into Open WebUI',
    rm_prog5_d:
      'Rules cover model routing and live dispatch. Tool-level policy is still to come.',
    rm_prog5_t: 'Policy engine breadth',
    rm_prog6_d:
      'Prometheus and Grafana run. Per-agent traces are not wired into a tracing backend.',
    rm_prog6_t: 'Observability',
    rm_prog7_d:
      'The page stores model, schedule and notes, but nothing runs the schedule yet.',
    rm_prog7_t: 'Customers scheduler',
    rm_prog8_d:
      'Registered by the setup script. Primary use in Open WebUI is still being settled.',
    rm_prog8_t: 'OmniRoute as primary provider',
    rm_prog9_d: 'Licence pass, lockfile and final reports are partly done.',
    rm_prog9_t: 'Consolidation and close-out',
    rm_src: 'Read the full status document',
    rq_docker_d:
      'Docker Desktop with WSL integration for Open WebUI, Ollama, n8n, OmniRoute and monitoring.',
    rq_docker_t: 'Containers',
    rq_eyebrow: 'System requirements',
    rq_h: 'What your machine needs.',
    rq_net_d:
      'Everything runs on localhost. Cloud model providers are optional and need your own API keys.',
    rq_net_t: 'Network',
    rq_node_d:
      'Node.js 20 or newer. Node 24 via nvm is what CI and the docs use.',
    rq_node_t: 'Runtime',
    rq_os_d:
      'Windows 10 or 11 with WSL2 and Ubuntu, or a Linux host. The project is developed and verified inside WSL.',
    rq_os_t: 'Operating system',
    rq_ram_d:
      'Cap WSL at 12 GB (.wslconfig). The default 7.5 GB is tight, and about 37 dev servers need roughly 6 GB.',
    rq_ram_t: 'Memory',
    s01: 'Chat home',
    s02: 'Launchpad',
    s03: 'Dashboard',
    s04: 'Services and engines',
    s05: 'Agent OS',
    s06: 'Models',
    s07: 'Skills',
    s08: 'Brain-Stack map',
    s09: 'Brain-Stack 3D',
    s10: 'Hermes agent teams',
    s11: 'Hermes dashboard',
    s12: 'Customers and teams',
    s13: 'Settings',
    s14: 'Cortex memory visualisation',
    skip: 'Skip to content',
    st_done: 'passed',
    st_live: 'latest release (live from GitHub)',
    st_models: 'models routable via OmniRoute',
    st_prog: 'partial',
    st_sections: 'control-panel sections',
    st_skills: 'Brain-Stack skills, all validated',
    st_teams: 'active agent teams',
    st_tests: 'core-api tests passing',
    stk1_d:
      'TypeScript, Turborepo and npm workspaces on Node 20 or newer; CI runs on Node 24.',
    stk1_t: 'Monorepo',
    stk2_d:
      'Next.js dashboard, plus the Open WebUI shell with the Ultra loader and palette.',
    stk2_t: 'Frontend',
    stk3_d:
      'TypeScript service with Prisma, Postgres, Mongo and Redis, covered by 459 tests.',
    stk3_t: 'Core API',
    stk4_d:
      'Open WebUI, Hermes, OpenClaw, OmniRoute, n8n and Ollama run as separate services, updated from upstream and controlled through the API.',
    stk4_t: 'Engines',
    stk5_d:
      'Docker Compose, Prometheus, Alertmanager and Grafana; engine supervisor for start, stop and probes.',
    stk5_t: 'Operations',
    stk6_d:
      'GitHub Actions for CI, typed release packages (13 types), GitHub Packages, GHCR and this site.',
    stk6_t: 'Delivery',
    stk_eyebrow: 'Tech stack',
    stk_h: 'Built from open parts.',
    theme_switch: 'Toggle light and dark theme',
    title_about: 'About — Ultra AI',
    title_architecture: 'Architecture — Ultra AI',
    title_changelog: 'Changelog — Ultra AI',
    title_docs: 'Docs — Ultra AI',
    title_download: 'Download — Ultra AI',
    title_features: 'Features — Ultra AI',
    title_home:
      'Ultra AI — one control plane for agents, models and automation',
    title_notfound: 'Page not found — Ultra AI',
    title_roadmap: 'Roadmap — Ultra AI',
    tour_aria: 'Product screenshots',
    tour_eyebrow: 'Product tour',
    tour_h: 'Real screens from a live install.',
    tour_p:
      'Captured at 1600×1000 from the running stack. Use the arrow keys, swipe, or pick a screen.',
    tour_tabs: 'Choose a screenshot',
    tr1: 'core-api tests passing in the last full verification run.',
    tr2: 'steps pass in scripts/verify-all.sh: ports, generators, skills, tests, type checks.',
    tr3: 'Live status of the CI workflow on the Release/Dev branch: lint, type-check, tests, build, audit.',
    tr4: 'Every release ships SHA256SUMS, a CycloneDX SBOM and a manifest. Open items are listed on the roadmap.',
    tr_eyebrow: 'Trust',
    tr_h: 'Verified, shipped, and open about what is left.',
    trace_chat_0:
      '1. Open WebUI sends the chat to core-api /v1 with model ultra-ai/auto.',
    trace_chat_1:
      '2. The router and the policy engine pick a model, local first, and hand over to OmniRoute.',
    trace_chat_2: '3. OmniRoute calls the local model on Ollama.',
    trace_chat_b: 'Trace a chat request',
    trace_chat_done: 'The answer travels back the same way.',
    trace_hint: 'Pick a trace to watch a request travel through the stack.',
    trace_team_0: '1. A dispatch request reaches core-api.',
    trace_team_1:
      '2. The policy gate allows it and core-api calls desktop-bridge.',
    trace_team_2: '3. desktop-bridge hands the task to the Hermes executor.',
    trace_team_3: '4. Hermes uses OmniRoute as its model provider.',
    trace_team_4: '5. OmniRoute reaches a local model on Ollama.',
    trace_team_b: 'Trace an agent dispatch',
    trace_team_done: 'The trail is recorded under /work/trails.',
    val_cta: 'See how it fits together',
    val_eyebrow: 'What it is',
    val_h: 'Run the whole AI stack from one place.',
    val_p:
      'Open WebUI stays the front door. Ultra AI adds the control layer behind it: a core API that routes work, a runtime for agent teams, an automation engine and a policy gate. You see and steer all of it from a single panel.',
  },
  ar: {
    ab1_d: 'تبقى النماذج والبيانات على أجهزتك ما لم تختر غير ذلك.',
    ab1_t: 'محلي أولًا',
    ab2_d: 'يمرّ الإرسال الحي عبر بوابة سياسات ويترك أثرًا يمكنك قراءته.',
    ab2_t: 'محكوم بالسياسات',
    ab3_d:
      'مبني على Open WebUI وHermes وOmniRoute وn8n وOllama كخدمات منفصلة، لا نُسَخ معدّلة.',
    ab3_t: 'أجزاء مفتوحة',
    ab4_d: 'ما هو معطّل أو غير مكتمل منشور في خارطة الطريق.',
    ab4_t: 'حالة صريحة',
    ab_eyebrow: 'عن المشروع',
    ab_h1: 'من تطوير Ultra Cube Tech.',
    ab_lead:
      'Ultra AI هي منصة الذكاء الاصطناعي المملوكة لشركة Ultra Cube Tech، يطوّرها فريق Ultra Zone.',
    al_eyebrow: 'الأرشيف',
    al_h: 'كل الإصدارات.',
    ap_detail: 'تفاصيل المكوّن',
    ap_eyebrow: 'البنية',
    ap_h1: 'كيف تترابط المكوّنات.',
    ap_lead:
      'مرّر المؤشر أو ركّز على مكوّن لعرض التفاصيل، وانقر لتثبيته، أو أعد تشغيل طلب على مساره الفعلي.',
    ap_links: 'متصل بـ:',
    ap_nojs:
      'يحتاج المخطط التفاعلي إلى JavaScript. يسرد جدول المنافذ أدناه كل المكوّنات.',
    ap_sel: 'المكوّن المحدد',
    api_a1: 'الصحة',
    api_a2: 'متوافق مع OpenAI',
    api_a3: 'Agent OS والتوجيه',
    api_a4: 'النماذج والسياسات',
    api_a5: 'المحركات',
    api_a6: 'فرق الوكلاء',
    api_a7: 'إرسال العمل',
    api_a8: 'الامتثال',
    api_a9: 'المهارات',
    api_c1: 'المجال',
    api_c2: 'المسارات',
    api_eyebrow: 'نظرة على API',
    api_full: 'فهرس API الكامل',
    api_h: 'واجهة API واحدة للمنظومة كلها.',
    api_p:
      'أثناء التطوير تستمع core-api على <code>http://localhost:4000</code>. وتُشتق الفهرسة من تسجيلات المسارات في الشيفرة؛ ومجموعة OpenAPI المكتوبة يدويًا هي <code>docs/api/openapi-control-surface.yaml</code>.',
    ar_cta: 'افتح المخطط التفاعلي',
    ar_eyebrow: 'البنية',
    ar_flow:
      'تتصل Open WebUI بـ core-api، التي تتصل بـ Hermes وOmniRoute وn8n وOllama.',
    ar_h: 'واجهة واحدة، وAPI واحدة، ومحركات متعددة.',
    ar_p: 'تستقبل Open WebUI الطلب. وتنقله core-api إلى بيئة الوكلاء وموجّه النماذج ومحرك الأتمتة والنماذج المحلية.',
    arch_bridge_d:
      'مساعد على الجهاز المضيف تستدعيه core-api عبر JSON-RPC لتشغيل المحركات وإيقافها وإرسال العمل إلى Hermes.',
    arch_claw_d:
      'بوابة مساعد خلفي. تصل إليها Open WebUI عبر الأداة ultra_openclaw؛ وجولة الطلب والاستجابة مع Hermes مُتحقَّق منها.',
    arch_cloud_d:
      'مزوّدون سحابيون اختياريون، لا يُستخدمون إلا عند إضافة مفاتيح API، مثل Moonshot لنماذج Kimi. ليسوا مطلوبين أبدًا.',
    arch_core_d:
      'قلب المنصة: سجل Agent OS وموجّهه، ومحرك السياسات، ونقطة /v1 المتوافقة مع OpenAI، وإشراف المحركات، وإرسال العمل، وواجهة REST. وتغطيها 459 اختبارًا.',
    arch_cortex_d:
      'عارض رسم الذاكرة على Postgres مع pgvector. يزامن ملفات ذاكرة brain-stack.',
    arch_desk_d:
      'مثبّت ويندوز وإضافة VS Code وKiro وCode-OSS، تُبنى من المستودع نفسه. وتصل إلى المنصة عبر core-api.',
    arch_front_d:
      'لوحة Next.js بصفحات للنماذج ومساحة العمل والاستوديو والعملاء وbrain-stack والإعدادات وAgent OS. وتربط Open WebUI هذه الصفحات وتضمّنها.',
    arch_gw_d:
      'بوابة نماذج بفحوص صحة وقواطع دائرة، تقع بين core-api وOmniRoute.',
    arch_hermes_d:
      'بيئة تشغيل الوكلاء. تستضيف ملفات الفرق الخمس، ولوحتها على :9120 وapi_server على :8642. ومزوّدها هو OmniRoute.',
    arch_l0: 'الواجهات والمراقبة',
    arch_l1: 'مستوى التحكم',
    arch_l2: 'الوكلاء والأتمتة والتوجيه',
    arch_l3: 'الذاكرة والنماذج المحلية',
    arch_n8n_d:
      'محرك سير العمل، في حاوية. يضم سبعة مسارات مولّدة، منها team-escalation وmodel-router.',
    arch_ollama_d:
      'استدلال محلي في حاوية. يضم llama3.2:1b وdeepseek-r1:1.5b وqwen3.8:27b.',
    arch_omni_d:
      'موجّه متوافق مع OpenAI من صورة Docker جاهزة. يصل إلى نحو 270+ نموذجًا؛ وحاليًا مزوّد Ollama هو المضبوط.',
    arch_owui_d:
      'الواجهة الأساسية. تحدّث مع ultra-ai/auto وافتح كل أقسام لوحة تحكم Ultra عبر المحمّل. تعمل كحاوية ultra-ai-open-webui.',
    arch_prom_d:
      'يجمع Prometheus مقاييس core-api ويرسمها Grafana؛ ويستمع Alertmanager على :9093. تتبّع كل وكيل على حدة لم يُربط بعد.',
    arch_svg_label: 'مخطط بنية Ultra AI. اختر مكوّنًا لعرض تفاصيله.',
    as_desktopzip: 'مشغّل سطح مكتب محمول',
    as_manifest: 'الإيداع والأحجام والقيم الاختبارية',
    as_notes: 'عناوين الإيداعات منذ الوسم السابق',
    as_sbom: 'قائمة مكونات البرنامج CycloneDX 1.5',
    as_setup: 'مثبّت ويندوز (بتوقيع ذاتي)',
    as_sums: 'قيم SHA-256 لكل أرشيف',
    as_vsix: 'إضافة VS Code وKiro وCode-OSS',
    badge_latest: 'الأحدث',
    badge_pre: 'إصدار تجريبي',
    badge_rec: 'موصى به',
    bd_blk: 'بانتظار المالك',
    bd_done: 'منجز',
    bd_eyebrow: 'لوحة الحالة',
    bd_h: 'منجز، وجارٍ، ومنتظر.',
    bd_p: 'آخر تحديث للمصدر في 2026-12-18، والتقرير النهائي بتاريخ 2026-12-19.',
    bd_prog: 'قيد التنفيذ',
    brand_home: 'الصفحة الرئيسية لـ Ultra AI',
    chip_teams: '5 فرق · نشطة',
    ci_fail: 'اختبارات CI فاشلة',
    ci_pass: 'اختبارات CI ناجحة',
    ci_running: 'اختبارات CI قيد التشغيل',
    ci_unknown: 'حالة CI على GitHub',
    cl_eyebrow: 'سجل التغييرات',
    cl_h1: 'ما صدر، ومتى.',
    cl_lead:
      'ملاحظات الإصدارات تُجلب مباشرة من GitHub. وإن تعذّر الوصول إلى الـ API يظهر بدلًا منها سجل موجز من وثائق المشروع.',
    cm_0: 'تشغيل Hermes وcore-api والواجهة الأمامية أو إيقافها أو فحصها',
    cm_1: 'فحص كل منفذ في المصفوفة',
    cm_2: 'فحص بيئة Hermes ولوحتها والجسر',
    cm_3: 'ربط Open WebUI بـ core-api والأدوات والمزوّدين (آمن للتكرار)',
    cm_4: 'إعادة توليد ملفات الفرق وإعدادات OpenClaw ومسارات n8n أو التحقق منها',
    cm_5: 'استيراد المسارات المولّدة إلى n8n',
    cm_6: 'تشغيل التحقق ذي الخطوات التسع (المنافذ والمولّدات والمهارات والاختبارات وفحوص الأنواع)',
    cm_c1: 'الأمر',
    cm_c2: 'ما يفعله',
    cm_eyebrow: 'الأوامر',
    cm_h: 'الأوامر الأكثر استخدامًا.',
    copied: 'تم النسخ إلى الحافظة',
    copy: 'نسخ',
    copy_aria: 'نسخ إلى الحافظة',
    copy_failed: 'تعذّر النسخ. حدّد النص وانسخه يدويًا.',
    copy_sha: 'نسخ المجموع الاختباري لـ',
    ct1: 'مشكلات GitHub',
    ct1d: 'أبلغ عن خطأ أو اطرح سؤالًا.',
    ct2d: 'موقع الشركة.',
    ct3d: 'فريق التطوير.',
    ct4d: 'مؤسسة GitHub.',
    ct_eyebrow: 'التواصل',
    ct_h: 'أين تجدنا.',
    ct_p: 'الأسئلة والأخطاء والأفكار تمرّ عبر GitHub. وللشركة والفريق موقعان خاصان.',
    cta_dl: 'تنزيل',
    cta_explore: 'استكشف المزايا',
    cta_eyebrow: 'جاهز متى شئت',
    cta_h:
      'احصل على Ultra AI <span class="grad" data-live="version">v0.4.x</span>',
    cta_p:
      'مثبّت ويندوز وإضافة VS Code وحزم ومجاميع اختبارية وSBOM، مباشرة من إصدارات GitHub.',
    cta_qs: 'بدء سريع',
    dc_eyebrow: 'الوثائق',
    dc_h1: 'ابدأ خلال دقائق، وتعمّق بقدر ما تشاء.',
    dc_lead:
      'بدء سريع يمكنك نسخه، وفهرس لأدلة المستودع، ونظرة على واجهات API، وأكثر الأسئلة تكرارًا.',
    dl_all: 'كل الملفات في إصدارات GitHub',
    dl_button: 'تنزيل {v}',
    dl_failed: 'تعذّر تحميل بيانات الإصدار. استخدم الروابط أدناه.',
    dl_fallback:
      'احصل على المثبّت وإضافة VS Code والحزم والمجاميع الاختبارية وSBOM من أحدث إصدار:',
    dl_latest: 'أحدث إصدار',
    dl_loading: 'جارٍ تحميل أحدث إصدار…',
    dl_no_win:
      'لم يُرفق مثبّت سطح المكتب بأحدث إصدار. استخدم الحزم أدناه أو افتح صفحة الإصدار على GitHub.',
    dl_no_win_h: 'لا يوجد مثبّت في هذا الإصدار بعد',
    dp_ci_l: 'حالة البناء:',
    dp_eyebrow: 'تنزيل',
    dp_h1: 'احصل على أحدث إصدار.',
    dp_lead:
      'مباشرة من إصدارات GitHub: المثبّت والإضافة والحزم والمجاميع الاختبارية وSBOM.',
    dp_sbom:
      'يحمل كل إصدار ملف <code>SHA256SUMS</code> وملف <code>sbom.json</code> بصيغة CycloneDX 1.5 مبنيًا من ملفات مساحة العمل المتتبَّعة. تُدرج نطاقات الإصدارات المصرَّح بها لا الإصدارات المحسومة من ملف القفل.',
    dp_verify_p:
      'يُعرض كل ملف مع قيمة SHA-256 الخاصة به. تحقق منها قبل تشغيل أي شيء.',
    f_automation: 'أتمتة n8n',
    f_brain: 'خريطة Brain-Stack وعرضها ثلاثي الأبعاد',
    f_desktop: 'تطبيق سطح المكتب وVS Code',
    f_dev: 'المطوّر',
    f_memory: 'ذاكرة Cortex',
    f_org: 'مؤسسة GitHub',
    f_panel: 'لوحة تحكم Open WebUI',
    f_policy: 'السياسات والحوكمة',
    f_proj: 'المشروع',
    f_prop: 'منصة ذكاء اصطناعي مملوكة',
    f_routing: 'توجيه النماذج وOmniRoute',
    f_team: 'الفريق',
    f_teams: 'فرق الوكلاء على Hermes',
    fa_arabic:
      'هذا الموقع ثنائي اللغة بتخطيط كامل من اليمين إلى اليسار. وفي Open WebUI يمكنك ضبط اللغة الافتراضية على العربية عبر OWUI_DEFAULT_LOCALE=ar. أما لوحة Next.js فلا تملك طبقة ترجمة بعد.',
    fa_cloud:
      'التوجيه محلي أولًا: تفضّل السياسة الافتراضية النماذج على Ollama. ولا يُستخدم المزوّدون السحابيون إلا إذا أضفت مفاتيح API وسمحت السياسة بذلك.',
    fa_left:
      'تسردها خارطة الطريق بصراحة: بنود بانتظار قرارات المالك، مثل مفتاح Moonshot لنماذج Kimi والموافقة القانونية وشهادة توقيع موثوقة، وأعمال ما زالت قيد التنفيذ.',
    fa_models:
      'يضم Ollama حاليًا llama3.2:1b وdeepseek-r1:1.5b وqwen3.8:27b. ويسرد الكتالوج 18 مدخلًا في 8 عائلات؛ والباقي يحتاج إلى سحب أو مفتاح API.',
    fa_os:
      'تُطوَّر المنظومة ويُتحقَّق منها داخل WSL (Ubuntu) على ويندوز. والمثبّت لويندوز فقط. أما الحزم فهي أرشيفات tar.gz عادية.',
    fa_oss:
      'لا. Ultra AI برمجية مملوكة لشركة Ultra Cube Tech. وهي تدمج مكوّنات مفتوحة المصدر تحتفظ بتراخيصها الخاصة المدرجة في إشعارات الأطراف الثالثة.',
    fa_smart:
      'المثبّت موقّع بشهادة ذاتية إلى أن تتوفر شهادة توقيع موثوقة. تحقق من SHA-256 الخاص به مقابل SHA256SUMS قبل تشغيله.',
    fa_what:
      'Ultra AI طبقة تحكم تحيط بـ Open WebUI. تضيف لوحة تحكم وواجهة core API توجّه العمل وفرق وكلاء Hermes وتوجيه نماذج عبر OmniRoute وأتمتة n8n ومحرك سياسات وذاكرة Cortex.',
    fb_automation_0:
      '<strong>7 مسارات عمل:</strong> واحد لكل فريق (5) إضافة إلى <code>team-escalation</code> و<code>model-router</code>.',
    fb_automation_1:
      '<strong>نص الاستيراد:</strong> يحمّلها <code>scripts/n8n-import-workflows.sh</code> في حاوية <code>ultra-ai-n8n</code>.',
    fb_automation_2:
      '<strong>مُحزَّمة:</strong> تضم حزمة <code>n8n-bundle</code> ملفات JSON إضافة إلى <code>workflows-all.json</code> المجمّع.',
    fb_automation_3:
      '<strong>ظاهرة:</strong> تقرأ صفحة الأتمتة المسارات من n8n وتعرض حالتها.',
    fb_brain_0:
      '<strong>59 مهارة</strong> (ملفات SKILL.md) يتحقق منها <code>check-skills.mjs</code> بلا أخطاء، إضافة إلى 8 مهارات منصة بأيقونة ولون.',
    fb_brain_1:
      '<strong>16 وكيلًا</strong> (من a00 إلى a15) مرتبطين بمعرّفات قدرات عبر 9 ملفات بيئة.',
    fb_brain_2:
      '<strong>خريطة القدرات</strong> يولّدها <code>gen-capability-map.mjs</code> مع وضع <code>--check</code> للتكامل المستمر.',
    fb_brain_3:
      '<strong>مهارات قابلة للتعديل:</strong> تعدّل صفحة المهارات البيانات الوصفية وتعيد تحميل السجل.',
    fb_desktop_0:
      '<strong>مثبّت ويندوز</strong> <code>UltraAI-Setup-&lt;version&gt;.exe</code> وأرشيف zip محمول. الشهادة موقّعة ذاتيًا حاليًا؛ وشهادة توقيع موثوقة بحوزة المالك.',
    fb_desktop_1:
      '<strong>إضافة VS Code</strong> <code>ultra-ai-vscode-&lt;version&gt;.vsix</code>، وتُنشر أيضًا كحزمة npm باسم <code>@ultra-cube/ultra-ai-vscode</code>.',
    fb_desktop_2:
      '<strong>desktop-bridge</strong> على المنفذ 19477 يتيح للمنصة تشغيل المحركات المحلية وإيقافها عبر JSON-RPC.',
    fb_memory_0:
      '<strong>يعمل على المنفذ 3010</strong> مع Postgres خاص بـ pgvector؛ وأظهرت آخر حالة مسجّلة 30 ذاكرة و164 كيانًا.',
    fb_memory_1:
      '<strong>ذاكرة المشروع:</strong> 16 ملفًا ضمن <code>brain-stack/memory/project/</code> مثل البنية والمكوّنات والخط الزمني ودلائل التشغيل.',
    fb_memory_2:
      '<strong>قابلة لإعادة التوليد:</strong> تُعاد بعض أجزائها بواسطة <code>scripts/gen-project-memory.py</code>.',
    fb_panel_0:
      '<strong>منصة الإطلاق ولوحة المعلومات:</strong> حالة الجهاز والخدمات مباشرة: المعالج والذاكرة ومدة التشغيل والخدمات الأساسية العاملة.',
    fb_panel_1:
      '<strong>الخدمات والمحركات:</strong> افحص وشغّل وأوقف محركات مثل Ollama وn8n وOpen WebUI عبر مشرف المحركات.',
    fb_panel_2:
      '<strong>core-api أولًا:</strong> هي أول اتصال في Open WebUI، والنموذج الافتراضي هو <code>ultra-ai/auto</code>.',
    fb_panel_3:
      '<strong>ارتباطات مدمجة:</strong> الأداة <code>ultra_ai_control</code> والإجراء <code>ultra_open_dashboard</code> وقناة <code>ultra_agent_os</code> وترويسات الهوية الموثوقة لتسجيل الدخول الموحّد.',
    fb_policy_0:
      '<strong>7 قواعد نماذج مبدئية</strong> مع <code>POST /policy/evaluate</code> و<code>GET /policy/rules</code>.',
    fb_policy_1:
      '<strong>سياسة التوجيه</strong> بخياري <code>localFirst</code> و<code>blockResearchOnly</code>، تُعدَّل في صفحة النماذج وتُتحقَّق قبل الحفظ.',
    fb_policy_2:
      '<strong>بوابة 403</strong> على الإرسال الحي إلى Hermes عندما ترفضه قاعدة.',
    fb_policy_3:
      '<strong>نقاط الامتثال:</strong> الموافقة وتصدير البيانات وحذفها وسجل الوصول.',
    fb_routing_0:
      '<strong>8 عائلات نماذج و18 مدخلًا</strong> في الكتالوج مع الفئة وبيئة التشغيل ومتطلبات المفاتيح.',
    fb_routing_1:
      '<strong>نماذج محلية على Ollama:</strong> <code>llama3.2:1b</code> و<code>deepseek-r1:1.5b</code> و<code>qwen3.8:27b</code>. على خمس مطالبات ثابتة سجّل الأول 5/5 والثاني 3/5.',
    fb_routing_2:
      '<strong>يعمل OmniRoute</strong> من صورة Docker جاهزة على المنفذ 20128. حاليًا لا يُضبط سوى مزوّد Ollama؛ والمسارات السحابية تحتاج مفاتيحك.',
    fb_routing_3:
      '<strong>نموذجا Kimi K2 وK3</strong> يحتاجان نحو 1 تيرابايت محليًا، فيبقيان في الكتالوج فقط إلى أن يُقدَّم مفتاح Moonshot.',
    fb_teams_0:
      '<strong>الفرق الخمس نشطة</strong> مع حد تصعيد لكل فريق وسقف إرسال يومي.',
    fb_teams_1:
      '<strong>إرسال حي:</strong> من core-api إلى desktop-bridge إلى منفّذ Hermes، مع نقطة تجربة جافة وضوابط لكل فريق.',
    fb_teams_2:
      '<strong>بيئة Hermes</strong> على المنفذ 9119، مع جولة JSON-RPC 2.0 مُتحقَّق منها (<code>gateway.ping</code> وغيرها). وتعرض لوحتها الجلسات والمهارات وcron وMCP.',
    fb_teams_3:
      '<strong>بوابة OpenClaw</strong> على المنفذ 18789 كمساعد خلفي، ويمكن بلوغها كأداة في Open WebUI.',
    fc1: 'المشروع',
    fc2: 'المطوّر',
    fc3: 'الفريق',
    fc4: 'مؤسسة GitHub',
    fc5: 'المستودع',
    fc6: 'فرع العمل',
    fc7: 'أحدث إصدار',
    fd_automation:
      'سبع مسارات عمل مولّدة تُستورد إلى n8n وتربط فرق الوكلاء بأدواتك.',
    fd_brain:
      'استكشف الخدمات والمحركات والوكلاء و59 مهارة على خريطة تفاعلية أو رسم ثلاثي الأبعاد.',
    fd_desktop: 'مثبّت لويندوز وإضافة VS Code يجلبان Ultra AI إلى جهازك.',
    fd_memory:
      'اطّلع على ما يتذكره النظام في رسم ذاكرة قابل للتصفح مدعوم بـ pgvector.',
    fd_panel:
      'منصة إطلاق ولوحة معلومات وخدمات ونماذج ومهارات وإعدادات مدمجة داخل Open WebUI. 35 قسمًا في واجهة واحدة.',
    fd_policy:
      'محرك سياسات قائم على القواعد يضبط استخدام النماذج وإرسال المهام الحية للوكلاء، مع واجهات للموافقة والتدقيق.',
    fd_routing:
      'توجيه محلي أولًا بحسب السياسة عبر نقطة نهاية واحدة متوافقة مع OpenAI، مع OmniRoute لبقية النماذج.',
    fd_teams: 'خمس فرق معرّفة بأدوار وضوابط وسقف يومي، تعمل على بيئة Hermes.',
    fl_automation:
      'يربط n8n فرق الوكلاء بأدواتك. وتُولَّد المسارات من تعريفات الفرق نفسها، فلا تنحرف عمّا يفعله الوكلاء.',
    fl_brain:
      'Brain-Stack هي طبقة القدرات والمعرفة في المنصة. تُعرض كخريطة تفاعلية وكرسم ثلاثي الأبعاد، وتغذّي الموجّه الذي يقرر ما يعمل وأين.',
    fl_desktop:
      'اجلب Ultra AI إلى جهازك عبر مثبّت ويندوز وإضافة لـ VS Code وKiro وCode-OSS. وكلاهما يُبنى من المستودع نفسه الذي تُبنى منه المنصة.',
    fl_memory:
      'يحوّل Cortex viz ما يتذكره النظام إلى رسم يمكنك التنقل فيه. وهو مرخّص بـ MIT ويعمل على Postgres خاص به مع إضافة pgvector.',
    fl_panel:
      'Open WebUI v0.13.3 هي الواجهة الأساسية على المنفذ 8080. ويضيف محمّل Ultra لوحة تحكم بـ 35 قسمًا تضمّن أو تفتح لوحة المعلومات والمحركات والوكلاء والنماذج والمهارات وHermes وOmniRoute وغيرها.',
    fl_policy:
      'يقرر محرك سياسات قائم على القواعد أي النماذج يُسمح بتشغيلها وهل يُسمح بإرسال حي للوكلاء. وتغطي نقاط الموافقة والتصدير وسجل الوصول جانب البيانات.',
    fl_routing:
      'اطلب <code>ultra-ai/auto</code> وستقرر السياسة. تدخل الطلبات نقطة نهاية واحدة متوافقة مع OpenAI، وتُصنَّف، وتذهب إلى نموذج محلي أولًا. ويوسّع OmniRoute النطاق إلى نحو 270+ نموذجًا قابلًا للتوجيه.',
    fl_teams:
      'خمس فرق (anymodelbot وdot وgrok-bot وmuse وskilltree) معرّفة في ملفات YAML. ويحوّلها مولّد واحد إلى ملفات Hermes وإعدادات OpenClaw ومسارات n8n، فيبقى التعريف في مكان واحد.',
    foot_api: 'نظرة على واجهات API',
    foot_blurb:
      'لوحة تحكم واحدة لوكلائك ونماذجك وأتمتتك. استضافة ذاتية، تحكمها السياسات، ومبنية على أدوات مفتوحة.',
    foot_company: 'الشركة',
    foot_faq: 'الأسئلة الشائعة',
    foot_issues: 'الإبلاغ عن مشكلة',
    foot_lic: 'ترخيص مملوك. تحتفظ المكوّنات الخارجية بتراخيصها الخاصة.',
    foot_org: 'مؤسسة GitHub',
    foot_product: 'المنتج',
    foot_qs: 'بدء سريع',
    foot_release: 'أحدث إصدار: {v}',
    foot_release_fail: 'الإصدارات على GitHub',
    foot_release_idle: 'أحدث إصدار: جارٍ التحميل…',
    foot_repo: 'مستودع الشيفرة',
    foot_resources: 'المراجع',
    foot_ucube: 'Ultra Cube Tech',
    foot_zone: 'فريق Ultra Zone',
    fp_cta_h: 'شاهده يعمل.',
    fp_cta_p:
      'اتبع البدء السريع، أو نزّل أحدث إصدار وتحقق من المجاميع الاختبارية أولًا.',
    fp_eyebrow: 'المزايا',
    fp_h1: 'كل ما تفعله المنظومة، بالتفصيل.',
    fp_lead:
      'ثماني قدرات، لكل منها الشاشة التي تعيش فيها، وما تفعله فعلًا اليوم، وكيف تترابط أجزاؤها.',
    fp_nav: 'في هذه الصفحة',
    fq_arabic: 'هل توجد واجهة عربية؟',
    fq_cloud: 'هل ترسل بياناتي إلى السحابة؟',
    fq_eyebrow: 'الأسئلة الشائعة',
    fq_h: 'الأسئلة التي تُطرح أولًا.',
    fq_left: 'ما الذي لم يكتمل؟',
    fq_models: 'أي النماذج تعمل محليًا؟',
    fq_os: 'ما أنظمة التشغيل المدعومة؟',
    fq_oss: 'هل Ultra AI مفتوح المصدر؟',
    fq_smart: 'لماذا يحذّرني ويندوز من المثبّت؟',
    fq_what: 'ما هو Ultra AI؟',
    fs_automation_0: 'ولّد الملفات من YAML الخاص بالفرق.',
    fs_automation_1: 'استوردها إلى n8n على المنفذ 5678.',
    fs_automation_2:
      'فعّل المسارات التي تريدها؛ فهي تستدعي core-api، مثل موجّه النماذج.',
    fs_brain_0: 'يقيّم مقيّم التعقيد الطلب من 0 إلى 100.',
    fs_brain_1: 'يربطه مصنّف المهارات بمجال وبيئة ومعرّفات قدرات.',
    fs_brain_2:
      'يحدد ملف البيئة ميزانية الرموز والبوابات، ثم تختار سياسة النماذج الفئة.',
    fs_desktop_0: 'نزّل الملف من أحدث إصدار.',
    fs_desktop_1:
      'شغّل المثبّت، أو ثبّت الإضافة بالأمر <code>code --install-extension</code>.',
    fs_desktop_2: 'تحقق من الملف مقابل <code>SHA256SUMS</code> قبل تشغيله.',
    fs_memory_0:
      'تُحفظ الحقائق والقرارات كملفات في <code>brain-stack/memory</code>.',
    fs_memory_1:
      'يزامنها <code>cortex-sync.py</code> مع قاعدة بيانات pgvector.',
    fs_memory_2: 'يرسم العارض الكيانات والروابط لتتتبعها.',
    fs_panel_0: 'تحمّل Open WebUI نص محمّل Ultra ولوحة ألوان Ultra.',
    fs_panel_1: 'يُفتح كل قسم كصفحة مضمّنة أو في تبويب جديد.',
    fs_panel_2:
      'تستدعي عناصر التحكم core-api، التي تطلب من desktop-bridge تشغيل المحرك أو إيقافه.',
    fs_policy_0: 'يُطلب إجراء: استخدام نموذج أو إرسال مهمة إلى فريق.',
    fs_policy_1: 'يقيّم المحرك القواعد ويعيد السماح أو الرفض.',
    fs_policy_2:
      'تترك عمليات الكتابة على المحركات والإرسالات أثرًا للتدقيق. أما سياسة مستوى الأدوات خارج النماذج والإرسال فما زالت في خارطة الطريق.',
    fs_routing_0:
      'يصل الطلب إلى <code>POST /v1/chat/completions</code> بالنموذج <code>ultra-ai/auto</code>.',
    fs_routing_1: 'يصنّف الموجّه المهمة وتختار السياسة فئة، محليًا أولًا.',
    fs_routing_2:
      'يمرّ الطلب عبر OmniRoute إلى Ollama أو مزوّد مضبوط، مع بدائل احتياطية.',
    fs_teams_0: 'يُعرَّف الفريق مرة واحدة في ملف YAML.',
    fs_teams_1:
      'يكتب <code>gen-team-artifacts.mjs</code> الملفات والإعدادات والمسارات ويتحقق من تزامنها.',
    fs_teams_2:
      'يمرّ الإرسال عبر بوابة السياسات، ويعمل على Hermes، ويترك أثرًا يمكن قراءته ضمن /work/trails.',
    ft_all: 'كل المزايا',
    ft_eyebrow: 'القدرات',
    ft_h: 'ثماني قدرات في واجهة واحدة.',
    g_desktop: 'مثبّت سطح المكتب',
    g_pkgs: 'الحزم',
    g_sums: 'المجاميع الاختبارية وSBOM والملاحظات',
    g_vsix: 'إضافة VS Code',
    gd_api: 'فهرس واجهات API',
    gd_brain: 'قدرات Brain-Stack',
    gd_cap: 'مصفوفة القدرات',
    gd_docker: 'إعداد Docker',
    gd_eyebrow: 'الأدلة',
    gd_final: 'التقرير النهائي',
    gd_h: 'الأدلة في المستودع.',
    gd_legal: 'إشعارات الأطراف الثالثة',
    gd_master: 'البنية الرئيسية',
    gd_owui: 'تكامل Open WebUI',
    gd_p: 'تُفتح هذه على GitHub في فرع Release/Dev.',
    gd_prod: 'النشر الإنتاجي',
    gd_readme: 'README',
    gd_rel: 'تعبئة الإصدارات',
    gd_resume: 'دليل الاستئناف',
    gdd_api: 'كل المسارات التي تسجّلها core-api والبوابة.',
    gdd_brain: 'خريطة القدرات التي يستخدمها الموجّه.',
    gdd_cap: 'أي المحركات يستطيع Ultra AI مراقبتها والتحكم بها، وكيف.',
    gdd_docker: 'الحاويات وملفات Compose وقوالب البيئة.',
    gdd_final: 'ما سُلِّم في كل مرحلة وما زال معطّلًا.',
    gdd_legal: 'تراخيص الأجزاء مفتوحة المصدر.',
    gdd_master: 'بنية المنصة كاملة.',
    gdd_owui: 'كيف تتصل لوحة التحكم بالواجهة الأساسية.',
    gdd_prod: 'تشغيل المنصة خارج جهاز التطوير.',
    gdd_readme: 'نظرة عامة ولقطات شاشة وطبقة التكامل.',
    gdd_rel: '13 نوع حزمة وSBOM ومجاميع اختبارية وGitHub Packages.',
    gdd_resume: 'كيف تواصل العمل من حيث توقف.',
    gt_aria: 'حالة البوابات',
    gt_eyebrow: 'بوابات الجودة',
    gt_h: 'سبع بوابات، اجتيزت ثلاث.',
    gt_note:
      'G0 المواءمة · G1 التحقق · G2 التكامل · G3 Agent OS · G4 المهارات · G5 التصميم · G6 الإصدار.',
    hero_eyebrow: 'استضافة ذاتية · تحكمها السياسات · أدوات مفتوحة',
    hero_h1:
      'لوحة تحكم واحدة <span class="grad">لكل وكيل ونموذج وأتمتة.</span>',
    hero_lead:
      'يغلّف Ultra AI منصة Open WebUI بلوحة تحكم تدير كامل بنيتك للذكاء الاصطناعي: فرق الوكلاء وتوجيه النماذج وأتمتة سير العمل والسياسات والذاكرة. محلي أولًا، وملكك أنت.',
    hist_h0_0:
      'أول إصدار على GitHub، أنشأه سير عمل <code>release-publish</code> المرتبط بالوسم، بـ 18 ملفًا.',
    hist_h0_1:
      '14 حزمة مصنّفة منها <code>ultra-ai-vscode-0.4.0.vsix</code>، إضافة إلى <code>manifest.json</code> و<code>SHA256SUMS</code> و<code>sbom.json</code> و<code>RELEASE_NOTES.md</code>.',
    hist_h0_2:
      'بُني مثبّت ويندوز الموقّع ذاتيًا محليًا ولم يُرفق بهذا الإصدار.',
    hist_h1_0:
      'نشر GitHub Packages عند كل وسم إصدار: حزم npm ‏<code>@ultra-cube/ultra-ai-core</code> و<code>-skills</code> و<code>-openwebui-bundle</code> و<code>-vscode</code> و<code>-agent-teams-config</code>.',
    hist_h1_1:
      'صورة الحاوية <code>ghcr.io/ultra-cube/ultra-ai-openwebui</code> مع المحمّل والألوان والهوية والأدوات مدمجة فيها.',
    hist_h1_2: 'مهمة ويندوز تبني المثبّت وأرشيف zip المحمول.',
    hist_h2_0:
      'طُبّق شعار حقوق النشر على 1,335 ملفًا بصيغة التعليقات الخاصة بكل ملف، مع وضع <code>--check</code> للتكامل المستمر.',
    hist_h2_1:
      'تنظيف الفروع: دُفعت وسوم الأرشيف، وتقدّم <code>master</code> سريعًا، وتوافق <code>main</code>.',
    hist_h2_2:
      'يُنشر هذا الموقع إلى <code>gh-pages</code> عبر سير عمل <code>pages</code>.',
    hm1: '35 قسمًا في لوحة التحكم',
    hm2: '5 فرق وكلاء',
    hm3: 'يعمل على أجهزتك',
    how_h: 'كيف يعمل',
    in_dk_note:
      'تبدأ حزم GHCR الجديدة خاصة إلى أن يجعلها المالك عامة. إن رُفض السحب فسجّل الدخول برمز يملك read:packages.',
    in_dk_p:
      'Open WebUI مع لوحة تحكم Ultra AI والمحمّل والهوية والأدوات مدمجة فيها.',
    in_eyebrow: 'التثبيت',
    in_h: 'اختر طريقتك.',
    in_npm_list:
      'تُنشر أيضًا: <code>ultra-ai-openwebui-bundle</code> و<code>ultra-ai-vscode</code> و<code>ultra-ai-agent-teams-config</code>.',
    in_npm_p:
      'تُنشر الحزم تحت النطاق <code>@ultra-cube</code> في GitHub Packages. استخدم رمزًا يملك صلاحية <code>read:packages</code>.',
    in_src_p:
      'استنسخ المستودع وشغّل المنظومة داخل WSL، أو ابنِ حزم الإصدار بنفسك.',
    in_t_docker: 'Docker',
    in_t_npm: 'npm',
    in_t_src: 'من المصدر',
    in_t_win: 'ويندوز وVS Code',
    in_tabs: 'طريقة التثبيت',
    in_win_note:
      'المثبّت موقّع بشهادة ذاتية، لذا سيحذّرك SmartScreen في ويندوز. قارن التجزئة مع SHA256SUMS أولًا.',
    in_win_p:
      'تحقق من قيمة تجزئة المثبّت ثم شغّله. وثبّت الإضافة من الملف الذي نزّلته.',
    lang_switch: 'تبديل اللغة إلى الإنجليزية',
    learn_more: 'اعرف المزيد',
    lg_eyebrow: 'قانوني',
    lg_p1:
      'Ultra AI برمجية مملوكة وملكية سرية لشركة Ultra Cube Tech. وهي متاحة للاستخدام الداخلي لدى Ultra Cube وعملائها المرخّصين فقط. ولا يجوز استنساخ أي جزء منها أو توزيعه أو تعديله أو ترخيصه من الباطن أو استخدامه لأي غرض تجاري دون إذن كتابي مسبق من Ultra Cube Tech.',
    lg_p2:
      'تحتفظ المكوّنات مفتوحة المصدر التابعة لأطراف ثالثة بتراخيصها الخاصة. راجع إشعارات الأطراف الثالثة في المستودع للاطلاع على القائمة الكاملة.',
    log_all: 'كل الإصدارات على GitHub',
    log_count: '{n} إصدارًا من واجهة GitHub',
    log_failed:
      'تعذّر تحميل الإصدارات الحية. السجل الثابت أدناه مأخوذ من وثائق المشروع.',
    log_less: 'عرض أقل',
    log_loading: 'جارٍ تحميل الإصدارات…',
    log_more: 'عرض الملاحظات كاملة',
    log_nonotes: 'لم تُنشر ملاحظات لهذا الإصدار.',
    log_on_gh: 'فتح على GitHub',
    menu_toggle: 'القائمة',
    ms_eyebrow: 'المهمة',
    ms_h: 'اجعل تشغيل منظومة ذكاء اصطناعي محكومة على أجهزتك سهلًا.',
    ms_p: 'يعني تشغيل الوكلاء والنماذج والأتمتة عادةً دزينة من الأدوات ولوحاتها. يضعها Ultra AI خلف لوحة تحكم واحدة، لتوجّه العمل وتسنده لفرق الوكلاء وتراقب المنظومة من مكان واحد.',
    n_assets: '{n} ملفًا',
    nav_about: 'عن المشروع',
    nav_api: 'نظرة على API',
    nav_arch: 'البنية',
    nav_cmd: 'الأوامر',
    nav_dl: 'تنزيل',
    nav_docs: 'الوثائق',
    nav_faq: 'الأسئلة الشائعة',
    nav_features: 'المزايا',
    nav_guides: 'الأدلة',
    nav_log: 'سجل التغييرات',
    nav_main: 'التنقل الرئيسي',
    nav_qs: 'بدء سريع',
    nav_road: 'خارطة الطريق',
    next: 'اللقطة التالية',
    nf_h: 'هذه الصفحة خرجت من الرسم.',
    nf_home: 'العودة إلى الرئيسية',
    nf_p: 'العنوان لا يطابق أي صفحة في هذا الموقع. جرّب إحدى هذه الصفحات.',
    pk_automation: 'أدوات n8n ومولّد ملفات الفرق',
    'pk_compose-bundle': 'ملفات Compose وقوالب البيئة فقط',
    'pk_control-plane': 'شجرة control/',
    'pk_desktop-bridge': 'مصادر جسر سطح المكتب ومركز التحكم',
    'pk_devin-skills': 'كتالوج مهارات الوكلاء والوكلاء الفرعيين',
    'pk_docker-stack': 'حزمة Compose والمراقبة وnginx وقوالب البيئة',
    pk_docs: 'ملفات الوثائق والحوكمة',
    'pk_n8n-bundle': 'سبعة مسارات n8n مع ملف مجمّع',
    'pk_openapi-bundle': 'مواصفات OpenAPI مع فهرس sha256',
    'pk_openwebui-bundle': 'محمّل Open WebUI والهوية ونص الإعداد',
    'pk_openwebui-import': 'ملفا tools.json وfunctions.json لـ Open WebUI',
    pk_skills: 'مهارات Brain-Stack والوكلاء والأوامر والقواعد',
    'pk_source-core': 'مصادر platform/ وملفات مساحة العمل',
    pl1_d:
      'منصة إطلاق ولوحة معلومات وخدمات ومحركات ونماذج ومهارات وإعدادات. شغّل المحركات وأوقفها عبر مشرف المحركات.',
    pl1_t: 'تحكّم',
    pl2_d:
      'يصنّف موجّه Agent OS كل مهمة ويختار النموذج بحسب السياسة، محليًا أولًا. ويوسّع OmniRoute النطاق إلى نحو 270+ نموذجًا.',
    pl2_t: 'وجّه',
    pl3_d:
      'تنفّذ فرق وكلاء Hermes وOpenClaw ومسارات n8n العمل خلف ضوابط وحدود تصعيد وسقف يومي.',
    pl3_t: 'أتمت',
    pr_eyebrow: 'المبادئ',
    pr_h: 'ما نلتزم به.',
    prev: 'اللقطة السابقة',
    pt_11434: 'استدلال النماذج المحلية',
    pt_18789: 'بوابة المساعد الخلفي',
    pt_19477: 'جسر JSON-RPC إلى الجهاز المضيف',
    pt_20128: 'موجّه نماذج متوافق مع OpenAI',
    pt_3000: 'لوحة Next.js',
    pt_3001: 'لوحات لمقاييس Prometheus',
    pt_3008: 'مشغّل مرآة الوكلاء',
    pt_3010: 'رسم الذاكرة على pgvector',
    pt_4000: 'واجهة REST ونقطة /v1 وAgent OS والسياسات',
    pt_4100: 'بوابة نماذج بقواطع دائرة',
    pt_5678: 'أتمتة سير العمل',
    pt_8080: 'الواجهة الأساسية والدردشة',
    pt_8642: 'واجهة Hermes بنمط OpenAI',
    pt_9090: 'مخزن المقاييس',
    pt_9093: 'توجيه التنبيهات',
    pt_9119: 'بيئة تشغيل الوكلاء',
    pt_9120: 'جلسات Hermes ومهاراته وcron وMCP',
    pt_c1: 'المنفذ',
    pt_c2: 'الخدمة',
    pt_c3: 'الدور',
    pt_eyebrow: 'المنافذ',
    pt_h: 'مصفوفة المنافذ.',
    pt_p: 'تستمع كل خدمة على localhost. افحصها جميعًا بالأمر <code>bash scripts/port-matrix.sh</code>.',
    qs1: '<strong>التحضير.</strong> ثبّت WSL2 مع Ubuntu وDocker Desktop مع تكامل WSL وNode 24 عبر nvm.',
    qs2: '<strong>استنسخ</strong> المستودع.',
    qs3: '<strong>ثبّت.</strong> يُولَّد عميل Prisma عبر postinstall في الجذر.',
    qs4: '<strong>شغّل المنظومة.</strong> يعمل Hermes على :9119 وcore-api على :4000 والواجهة الأمامية على :3000 في الخلفية.',
    qs5: '<strong>اربط Open WebUI</strong> (آمن للتكرار) وافتحها على <code>http://localhost:8080</code>.',
    qs6: '<strong>تحقق من الحالة</strong> وافحص مصفوفة المنافذ.',
    qs_eyebrow: 'بدء سريع',
    qs_h: 'من الاستنساخ إلى منظومة تعمل.',
    qs_p: 'على ويندوز، شغّل كل شيء داخل WSL. تبدأ هذه الخطوات Hermes وcore-api والواجهة الأمامية، مع Open WebUI كواجهة أساسية.',
    rec_fallback_e: 'التنزيل الموصى به',
    rec_fallback_h: 'أحدث إصدار على GitHub',
    rec_for_linux: 'موصى به للينكس',
    rec_for_mac: 'موصى به لنظام macOS',
    rec_for_other: 'التنزيل الموصى به',
    rec_for_windows: 'موصى به لويندوز',
    rights: 'جميع الحقوق محفوظة.',
    rm_blocked0_d:
      'نحو 1 تيرابايت محليًا. يحتاج مفتاح Moonshot API؛ ونص الاستقبال جاهز.',
    rm_blocked0_t: 'Kimi K2 وK3',
    rm_blocked1_d:
      'تحتاج عنوان المالك وبيانات الاعتماد لتفعيل ultra-core-bridge.',
    rm_blocked1_t: 'بيانات اعتماد Ultra-Core',
    rm_blocked2_d:
      'رأي مكتوب لأجزاء الرموز والعملات المشفرة. يعطّل الإصدار التجاري الخارجي والبوابة G6.',
    rm_blocked2_t: 'الموافقة القانونية',
    rm_blocked3_d:
      'يستخدم المثبّت شهادة موقّعة ذاتيًا ولم يُرفق بـ v0.4.0. وشهادة التوقيع بحوزة المالك.',
    rm_blocked3_t: 'توقيع الشيفرة الموثوق',
    rm_blocked4_d: 'المصادر غير محددة، والمواصفة تمنع البناء إلى أن تُحدَّد.',
    rm_blocked4_t: 'ArtCraft وweb3ui وkiri',
    rm_blocked5_d:
      'يحتاج ZFS وIncus وTailscale. اختيرت آلة افتراضية مخصصة وتحتاج موافقة المالك لتثبيت Multipass.',
    rm_blocked5_t: 'AgentVerse-OS',
    rm_blocked6_d:
      'خطوات للمالك: ضبط Pages على gh-pages، وجعل حزم GHCR وnpm عامة.',
    rm_blocked6_t: 'GitHub Pages وظهور الحزم',
    rm_blocked7_d:
      'لا تملك لوحة Next.js طبقة ترجمة. واعتماد طبقة قرار يخص المنتج.',
    rm_blocked7_t: 'الواجهة العربية في اللوحة',
    rm_done0_d:
      'اختير فرع Release/Dev، وجُرد الخطط السابقة، وكُتبت المطالبة الرئيسية.',
    rm_done0_t: 'المزامنة والفحص والاستقبال',
    rm_done1_d:
      'تدقيق Git وتدقيق انحراف الملفات وتدقيق المهارات مع ملف CSV لكل إيداع.',
    rm_done1_t: 'التدقيق',
    rm_done2_d:
      'سُجّل فحص الأنواع والتدقيق اللغوي والاختبارات والبناء ومسح مسارات HTTP.',
    rm_done2_t: 'التحقق الكامل',
    rm_done3_d: '16 ملف ذاكرة ضمن brain-stack/memory/project.',
    rm_done3_t: 'ذاكرة المشروع',
    rm_done4_d: 'ترويسات هوية موثوقة مع Open WebUI، مُتحقَّق منها حيًا.',
    rm_done4_t: 'تسجيل الدخول الموحّد',
    rm_done5_d: 'سبعة مسارات عمل مولّدة ومستوردة إلى n8n.',
    rm_done5_t: 'n8n وفرق الوكلاء',
    rm_done6_d: 'يعمل من صورة Docker جاهزة، وسليم على المنفذ 20128.',
    rm_done6_t: 'OmniRoute',
    rm_done7_d:
      'تشغيل محركات Docker وإيقافها مُتحقَّق منه عبر core-api وdesktop-bridge.',
    rm_done7_t: 'مشرف المحركات',
    rm_done8_d: 'ثماني مهارات منصة و59 ملف SKILL.md مُتحقَّق منها.',
    rm_done8_t: 'طبقة المهارات',
    rm_done9_d:
      '13 نوع حزمة وSBOM ومجاميع اختبارية وGitHub Packages وإصدارات v0.4.0 إلى v0.4.2.',
    rm_done9_t: 'تعبئة الإصدارات',
    rm_eyebrow: 'خارطة الطريق',
    rm_h1: 'أين وصل المشروع.',
    rm_lead:
      'مبنية من الصفوف الفعلية في <code>docs/audit/prompt-phase-status.md</code>: ما اكتمل، وما هو قيد التنفيذ، وما ينتظر قرارًا من المالك.',
    rm_prog0_d:
      'الفرق الخمس نشطة مع ضوابط وإرسال حي. وما زالت ثغرات على مستوى البنود مفتوحة.',
    rm_prog0_t: 'فرق الوكلاء',
    rm_prog1_d:
      'اكتملت مصفوفة القدرات وفهرس API. وتستمر بنود التكامل لكل تطبيق.',
    rm_prog1_t: 'التكاملات',
    rm_prog2_d:
      'السجل والموجّه و18 مدخلًا في الكتالوج موجودة. ودورة الحياة تغطي محركات Docker فقط.',
    rm_prog2_t: 'Agent OS وحديقة النماذج',
    rm_prog3_d:
      'انخفضت مخالفات إمكانية الوصول من 151 إلى 2 عبر 25 صفحة. وما زال قياس RTL والتباين مطلوبًا.',
    rm_prog3_t: 'مراجعة التصميم',
    rm_prog4_d:
      'يربط المحمّل صفحات Next.js ويضمّنها؛ ولم تُنقل بعد كوظائف أو أدوات.',
    rm_prog4_t: 'نقل الصفحات إلى Open WebUI',
    rm_prog5_d:
      'تغطي القواعد توجيه النماذج والإرسال الحي. وسياسة مستوى الأدوات قادمة.',
    rm_prog5_t: 'اتساع محرك السياسات',
    rm_prog6_d:
      'يعمل Prometheus وGrafana. ولم يُربط تتبّع كل وكيل بنظام تتبّع.',
    rm_prog6_t: 'المراقبة',
    rm_prog7_d:
      'تحفظ الصفحة النموذج والجدول والملاحظات، لكن لا شيء ينفّذ الجدول بعد.',
    rm_prog7_t: 'جدولة العملاء',
    rm_prog8_d:
      'مسجّل بواسطة نص الإعداد. واستخدامه الأساسي في Open WebUI ما زال قيد الحسم.',
    rm_prog8_t: 'OmniRoute كمزوّد أساسي',
    rm_prog9_d: 'اكتملت جزئيًا مراجعة التراخيص وملف القفل والتقارير النهائية.',
    rm_prog9_t: 'التوحيد والإغلاق',
    rm_src: 'اقرأ وثيقة الحالة كاملة',
    rq_docker_d:
      'Docker Desktop مع تكامل WSL لتشغيل Open WebUI وOllama وn8n وOmniRoute والمراقبة.',
    rq_docker_t: 'الحاويات',
    rq_eyebrow: 'متطلبات النظام',
    rq_h: 'ما يحتاجه جهازك.',
    rq_net_d:
      'يعمل كل شيء على localhost. مزوّدو النماذج السحابية اختياريون ويحتاجون مفاتيح API الخاصة بك.',
    rq_net_t: 'الشبكة',
    rq_node_d: 'Node.js 20 أو أحدث. تستخدم أنظمة CI والوثائق Node 24 عبر nvm.',
    rq_node_t: 'بيئة التشغيل',
    rq_os_d:
      'ويندوز 10 أو 11 مع WSL2 وUbuntu، أو جهاز لينكس. يُطوَّر المشروع ويُتحقَّق منه داخل WSL.',
    rq_os_t: 'نظام التشغيل',
    rq_ram_d:
      'حدّد WSL بـ 12 جيجابايت (.wslconfig). الافتراضي 7.5 جيجابايت ضيق، وتحتاج نحو 37 خادم تطوير إلى قرابة 6 جيجابايت.',
    rq_ram_t: 'الذاكرة',
    s01: 'الصفحة الرئيسية للدردشة',
    s02: 'منصة الإطلاق',
    s03: 'لوحة المعلومات',
    s04: 'الخدمات والمحركات',
    s05: 'نظام الوكلاء',
    s06: 'النماذج',
    s07: 'المهارات',
    s08: 'خريطة Brain-Stack',
    s09: 'Brain-Stack ثلاثي الأبعاد',
    s10: 'فرق وكلاء Hermes',
    s11: 'لوحة Hermes',
    s12: 'العملاء والفرق',
    s13: 'الإعدادات',
    s14: 'عرض ذاكرة Cortex',
    skip: 'تخطَّ إلى المحتوى',
    st_done: 'اجتازت',
    st_live: 'أحدث إصدار (مباشر من GitHub)',
    st_models: 'نموذج قابل للتوجيه عبر OmniRoute',
    st_prog: 'جزئية',
    st_sections: 'قسمًا في لوحة التحكم',
    st_skills: 'مهارة في Brain-Stack، جميعها مدققة',
    st_teams: 'فرق وكلاء نشطة',
    st_tests: 'اختبار ناجح في core-api',
    stk1_d:
      'TypeScript وTurborepo وnpm workspaces على Node 20 أو أحدث؛ ويعمل CI على Node 24.',
    stk1_t: 'مستودع موحّد',
    stk2_d: 'لوحة Next.js، إضافة إلى واجهة Open WebUI مع محمّل Ultra وألوانه.',
    stk2_t: 'الواجهة الأمامية',
    stk3_d:
      'خدمة TypeScript مع Prisma وPostgres وMongo وRedis، تغطيها 459 اختبارًا.',
    stk3_t: 'واجهة core API',
    stk4_d:
      'تعمل Open WebUI وHermes وOpenClaw وOmniRoute وn8n وOllama كخدمات منفصلة، تُحدَّث من مصادرها وتُدار عبر الـ API.',
    stk4_t: 'المحركات',
    stk5_d:
      'Docker Compose وPrometheus وAlertmanager وGrafana؛ ومشرف محركات للتشغيل والإيقاف والفحص.',
    stk5_t: 'التشغيل',
    stk6_d:
      'GitHub Actions للتكامل المستمر، وحزم إصدار مصنّفة (13 نوعًا)، وGitHub Packages وGHCR وهذا الموقع.',
    stk6_t: 'التسليم',
    stk_eyebrow: 'التقنيات',
    stk_h: 'مبنية من أجزاء مفتوحة.',
    theme_switch: 'تبديل المظهر الفاتح والداكن',
    title_about: 'عن المشروع — Ultra AI',
    title_architecture: 'البنية — Ultra AI',
    title_changelog: 'سجل التغييرات — Ultra AI',
    title_docs: 'الوثائق — Ultra AI',
    title_download: 'تنزيل — Ultra AI',
    title_features: 'المزايا — Ultra AI',
    title_home: 'Ultra AI — لوحة تحكم واحدة للوكلاء والنماذج والأتمتة',
    title_notfound: 'الصفحة غير موجودة — Ultra AI',
    title_roadmap: 'خارطة الطريق — Ultra AI',
    tour_aria: 'لقطات شاشة المنتج',
    tour_eyebrow: 'جولة في المنتج',
    tour_h: 'شاشات حقيقية من تثبيت يعمل.',
    tour_p:
      'التُقطت بدقة 1600×1000 من المنظومة العاملة. استخدم مفاتيح الأسهم أو اسحب أو اختر شاشة.',
    tour_tabs: 'اختر لقطة شاشة',
    tr1: 'اختبارًا ناجحًا في core-api في آخر تشغيل تحقق كامل.',
    tr2: 'خطوات تنجح في scripts/verify-all.sh: المنافذ والمولّدات والمهارات والاختبارات وفحوص الأنواع.',
    tr3: 'الحالة الحية لسير CI على فرع Release/Dev: التدقيق اللغوي وفحص الأنواع والاختبارات والبناء والفحص الأمني.',
    tr4: 'يحمل كل إصدار ملف SHA256SUMS وقائمة SBOM بصيغة CycloneDX وبيانًا مرفقًا. والبنود المفتوحة مدرجة في خارطة الطريق.',
    tr_eyebrow: 'الثقة',
    tr_h: 'مُتحقَّق منه، ومُصدَّر، وصريح بشأن ما تبقّى.',
    trace_chat_0:
      '1. ترسل Open WebUI المحادثة إلى /v1 في core-api بالنموذج ultra-ai/auto.',
    trace_chat_1:
      '2. يختار الموجّه ومحرك السياسات نموذجًا، محليًا أولًا، ويسلّمان الطلب إلى OmniRoute.',
    trace_chat_2: '3. يستدعي OmniRoute النموذج المحلي على Ollama.',
    trace_chat_b: 'تتبّع طلب دردشة',
    trace_chat_done: 'تعود الإجابة بالمسار نفسه.',
    trace_hint: 'اختر تتبعًا لمشاهدة طلب يعبر المنظومة.',
    trace_team_0: '1. يصل طلب إرسال إلى core-api.',
    trace_team_1:
      '2. تسمح بوابة السياسات به وتستدعي core-api الجسر desktop-bridge.',
    trace_team_2: '3. يسلّم الجسر المهمة إلى منفّذ Hermes.',
    trace_team_3: '4. تستخدم Hermes الموجّه OmniRoute كمزوّد للنماذج.',
    trace_team_4: '5. يصل OmniRoute إلى نموذج محلي على Ollama.',
    trace_team_b: 'تتبّع إرسال مهمة لوكيل',
    trace_team_done: 'يُسجَّل الأثر ضمن /work/trails.',
    val_cta: 'شاهد كيف تتكامل المكوّنات',
    val_eyebrow: 'ما هو Ultra AI',
    val_h: 'شغّل كامل منظومة الذكاء الاصطناعي من مكان واحد.',
    val_p:
      'تبقى Open WebUI الواجهة الأمامية. ويضيف Ultra AI طبقة التحكم خلفها: واجهة core API توجّه العمل، وبيئة تشغيل لفرق الوكلاء، ومحرك أتمتة، وبوابة سياسات. وتراقب كل ذلك وتوجّهه من لوحة واحدة.',
  },
};

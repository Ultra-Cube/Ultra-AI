<!--
╔══════════════════════════════════════════════════════════════════════════╗
║                                                                          ║
║   ██╗   ██╗ ██╗     ███████╗ ██████╗   █████╗            █████╗  ██╗     ║
║   ██║   ██║ ██║    ╚══██╔══╝ ██╔══██╗ ██╔══██╗          ██╔══██╗ ██║     ║
║   ██║   ██║ ██║       ██║    ██████╔╝ ███████║          ███████║ ██║     ║
║  ╚██╗   ██╔╝██║       ██║    ██╔══██║ ██╔══██║          ██╔══██║ ██║     ║
║    ╚████╔╝  ███████╗  ██║    ██║  ██║ ██║  ██║          ██║  ██║ ██║     ║
║     ╚═══╝   ╚══════╝  ╚═╝    ╚═╝  ╚═╝ ╚═╝  ╚═╝          ╚═╝  ╚═╝ ╚═╝     ║
║                                                                          ║
║ Project   : Ultra AI — Proprietary AI Platform                           ║
║ Developer : Ultra Cube Tech — ucubetech.com                              ║
║ Team      : Ultra Zone Team — ultra-zone.ucubetech.com                   ║
║ GitHub Org: github.com/Ultra-Cube                                        ║
║ Repository: github.com/Ultra-Cube/Ultra-AI                               ║
║ Copyright : (c) Ultra Cube Tech — All rights reserved                    ║
║ [UCUBETECH-COPYRIGHT]                                                    ║
║                                                                          ║
╚══════════════════════════════════════════════════════════════════════════╝
-->

# CP-F — Model zoo and skills registry evidence

## Model zoo (T-16, T-17, T-18)

`brain-stack/models/model-zoo.yaml` now carries, per candidate: `tier` (local or cloud), `runtime`
(ollama, api, none), `ollama_tag`, and `requires_env`. New status `needs-key` marks a registered cloud
model that cannot be used until its environment variable is set. The 8 families (llm, lcm, lam, moe,
vlm, slm, mlm, sam) hold 18 candidates.

| Tier                           | Candidates                                                     | Usable now                             |
| ------------------------------ | -------------------------------------------------------------- | -------------------------------------- |
| Local, Ollama runtime          | llama3.2-1b, deepseek-r1-1.5b, phi-4-mini, bge-m3              | llama3.2-1b only (pulled on this host) |
| Cloud API                      | deepseek-v3.2, kimi-k2, kimi-k3, claude-api, deepseek-v3.2-moe | none (no API keys set)                 |
| Catalog only (`runtime: none`) | 9 entries (lcm, lam, moe, vlm, slm, mlm, sam families)         | none; no runner on this host           |

Kimi K2/K3 need `MOONSHOT_API_KEY` (owner item); local weights are about 1 TB. A model is `available`
only when it can run: an Ollama tag that is pulled, or an API model whose key variable is set.
The panel disables the enable checkbox otherwise and the API returns 400.

Routing (T-18): `platform/services/n8n-workflows/model-router.json` reads `/models/policy` and
`/models/entries`, filters to enabled and available entries, honors `localFirst` and rule `prefer` lists,
and returns `{family, model, tier, reason}`. It is imported into n8n (inactive). Its Code node was run
against live data by `scripts/verify-model-router.mjs`:

```text
family | model | tier | reason
llm | llama3.2-1b | local | priority
lcm, lam, moe, vlm, slm, mlm, sam | null | null | no-eligible-model
```

Seven families have no eligible model because nothing is pulled or keyed for them; this is the true state,
not a test gap. Pulling a tag (for example `ollama pull phi4-mini`) makes that entry available on the next
`/models/entries` call (the Ollama tag list is cached for 15 seconds).

Also fixed in `platform/backend/model-zoo`: `registry.ts` resolved the YAML path one directory too high and
lacked an import (`tsc --noEmit` failed); both fixed, `tsc` exits 0.

## Skills registry (T-19, P-D D4)

`GET /skills?source=brain-stack&q=ai-engineering` returns all eight required skills, each with an icon and
color read from SKILL.md frontmatter (`icon`, `color`). The search now also matches skill ids.

```text
rag registered icon=search color=#f97316 status=active
agents registered icon=users color=#fb923c status=active
llmops registered icon=gauge color=#ea580c status=active
evals registered icon=check-circle color=#3fb950 status=active
fine-tuning registered icon=sliders color=#fdba74 status=active
guardrails registered icon=shield color=#e5534b status=active
ai-agent registered icon=bot color=#fbbf24 status=active
agentic-ai registered icon=workflow color=#f59e0b status=active
all eight present: True
```

## Checks

- `npx jest src/routes/control-surface.routes.test.ts` → 7 passed (includes needs-key and icon cases)
- `tsc --noEmit` exits 0 for core-api, frontend, and model-zoo; eslint on the touched core-api files exits 0
- `node scripts/gen-team-artifacts.mjs --check` → 17 generated files match
- `scripts/n8n-import-workflows.sh` → "Successfully imported 7 workflows"

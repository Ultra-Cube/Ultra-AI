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

# Policy Engine

## What changed

- **Seeded model rules** (`model-policy-store.ts`, `DEFAULT_RULES`), one per family in `brain-stack/models/model-zoo.yaml`:
  - `mlm` (embeddings), `slm`, `sam`: `localOnly: true`, with prefer lists of local models.
  - `vlm`, `lam`, `moe`: prefer lists, cloud allowed.
  - `llm`: empty `prefer` on purpose. A prefer list would override `selectModel`'s specialty match (e.g. `security-audit` to `claude-api`). Sensitive code is kept local per request with `dataClass` (`confidential` only matches models cleared for it, all local).
  - `lcm`/research-only and gated models: no rule; `blockResearchOnly: true` makes the evaluator deny them.
  - A stored `data/model-policy.json` with an empty `rules` array is treated as unseeded and gets the defaults on load. Saving a non-empty rule set via `PUT /models/policy` is respected. Clearing all rules reverts to defaults on the next restart.
- `selectModel` and the n8n model-router read `policy.rules` by `family`, `localOnly` and `prefer` only, so both work with the new rules unchanged.
- **`POST /policy/evaluate`** and **`GET /policy/rules`** (`routes/policy.routes.ts`, `services/policy/policy-evaluator.ts`).
- **Dispatch enforcement**: `POST /work/dispatch` with `route.target === 'hermes'` evaluates `{team: payload.team ?? route.agentId, action: dispatch}` and returns 403 `{error, allow:false, reasons, matchedRules}` when denied. Other targets are untouched.
- Proxy allow-list and `docs/api-catalogue.md` updated.

## Evaluation rules

| action          | checks                                                                                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `dispatch`      | team must exist and be `active` (`deriveGuardrails().dryRunDefault` false). Non-team subjects pass.                                                                      |
| `model.select`  | `resource` = model id or family. Denies unknown, research-only/gated (when `blockResearchOnly`), cloud model in a `localOnly` family, model not cleared for `dataClass`. |
| `write`         | team guardrails `checkAction` (readOnly, writePaths).                                                                                                                    |
| `external-call` | team guardrails API host allow-list; `dataClass: confidential` is always denied.                                                                                         |

Response: `{allow, reasons[], matchedRules[]}`. Invalid input returns 400. Model policy is re-read on every call, so `PUT /models/policy` applies immediately.

## Evidence

- `npx tsc --noEmit` (core-api): exit 0.
- `npx jest` (core-api): 28 suites, 453 tests passed (5 new in `routes/policy.routes.test.ts`).
- Live, after restarting core-api:
  - `GET /policy/rules` returns the 7 seeded model rules plus per-team guardrails.
  - `POST /policy/evaluate` team `dot` dispatch: `allow: true`, rule `team.status`.
  - `POST /policy/evaluate` model `sam-3`: `allow: false`, rules `model-policy:blockResearchOnly`.
  - `POST /work/dispatch` `{route:{target:'hermes',agentId:'ghost-team'}}`: HTTP 403, reason `unknown team ghost-team`.
  - `POST /work/dispatch` with `target: local`: still HTTP 200 (existing path).

## Limits

- Only the Hermes dispatch path is enforced; `write`/`external-call` checks are advisory until callers invoke `/policy/evaluate`.
- Enforcement lives in core-api. A direct call to the desktop-bridge `dispatch.run` bypasses it.

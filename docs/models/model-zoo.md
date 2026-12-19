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

# Ultra-AI Model Zoo (v3.1 — R10, R11, R14, R21)

Registry of 8 model families powering the Agent OS `/models` gate.

## Source of truth

- `brain-stack/models/model-zoo.yaml` — families, candidates, licenses, routing policy.
- `platform/backend/model-zoo/` — `ModelZooRegistry` (load/route/list) + policy engine.
- `platform/services/n8n-nodes-ultra-ai/` — n8n custom node `UltraAiModelZoo` (STUB pending P7 transport).

## Families

| Key | Family                 | Role                                   |
| --- | ---------------------- | -------------------------------------- |
| llm | Large Language Model   | reasoning, chat, agent planning        |
| lcm | Large Concept Model    | concept-level planning (research-only) |
| lam | Large Audio/Multimodal | audio + multimodal understanding       |
| moe | Mixture-of-Experts     | sparse expert routing                  |
| vlm | Vision-Language        | image+text, UI analysis                |
| slm | Small Language Model   | edge/low-latency                       |
| mlm | Masked Language Model  | embeddings, classification             |
| sam | Segment Anything       | segmentation, visual grounding         |

## Policy (owner decision Q14=A)

- Permissive/commercial-OK licenses only by default.
- Non-commercial / research-only candidates are `research-only` and excluded from routing.
- `gated` candidates (e.g. gemma-3-4b terms) are disabled until owner approval.
- Router (`ModelZooRegistry.route`) returns `gated:true` when no eligible candidate exists — never silently falls back to a gated model.

## New-model requirements (R14)

- DeepSeek harness: offline open-source inference path registered under `llm`/`moe`.
- Kimi K2/K3: open-weight entries under `llm`; K3 status `planned` until weights published.

## MVP backend modules (R12/M8)

`platform/backend/{rag,evals,guardrails}/` — contract-level skeletons; implementations land with P7 facades.

## Status

STUB→SPEC: registry + schema + router done (P6); live inference wiring is P7+.

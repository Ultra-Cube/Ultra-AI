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

# AirLLM install evidence (2026-12-18)

Owner consent granted. CPU-only, isolated venv, no model downloads.

## Source and licence

- Source: `external/github-forks/Tools-GPU-AI_airllm/air_llm` (setup.py version 2.11.0; upstream lyogavin/airllm).
- Licence: Apache License 2.0 (`LICENSE` in repo root and `air_llm/`).

## Install

Venv: `/home/pc/.venvs/airllm` (Python 3.12.3). One pip command at a time, each under `timeout 900`.

| Step                         | Command (summary)                                                                    | Result                                               | `free -m` used / available (MB) |
| ---------------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------- | ------------------------------- |
| before                       |                                                                                      |                                                      | 7433 / 4525                     |
| 1                            | `pip install --index-url https://download.pytorch.org/whl/cpu torch`                 | torch 2.16.0+cpu                                     | 7448 / 4510                     |
| 2                            | `pip install tqdm transformers accelerate safetensors optimum huggingface-hub scipy` | ok, but resolved optimum 2.3.1 / transformers 5.27.1 | 7425 / 4534                     |
| 3                            | `pip install --no-deps -e air_llm`                                                   | airllm 2.11.0 (editable)                             | 7439 / 4519                     |
| 4                            | `pip install "optimum>=1.23,<2" "transformers>=4.43,<4.54"`                          | optimum 1.27.0, transformers 4.53.3                  | 5467 / 6492                     |
| 5                            | `pip uninstall -y kernels`                                                           | removed stray package that broke transformers import | 5519 / 6439                     |
| 6                            | `pip install "transformers>=4.43,<4.49"`                                             | transformers 4.48.3                                  | 6915 / 5043                     |
| 7                            | `pip install sentencepiece`                                                          | 0.2.3                                                | 6991 / 4967                     |
| after (incl. other WSL load) |                                                                                      |                                                      | 6974 / 4984                     |

Total 12 GB WSL, swap 3 GB (743 MB used throughout). No wedge or slowdown observed. Peak page-cache growth only; "used" never exceeded 7.5 GB.

## Compatibility findings (why the pins exist)

1. airllm imports `optimum.bettertransformer`, removed in optimum 2.x, so optimum must be `<2`.
2. optimum 1.27 raises at import unless transformers `<4.49`.
3. `kernels` (pulled in by transformers 5) needs huggingface-hub >=1, conflicting with the hub 0.36 that transformers 4.x requires; it must stay uninstalled.
4. airllm's baichuan tokenizer imports `sentencepiece`, which is not in its `install_requires`.
5. `setup.py` has a post-install hook that force-upgrades transformers; avoided with `--no-deps`.
   `pip check`: no broken requirements. `scripts/airllm.sh install` now encodes these pins.

## Self-check (`bash scripts/airllm.sh check`, HF_HUB_OFFLINE=1)

```
torch 2.16.0+cpu cuda: False
transformers 4.48.3
airllm n/a AutoModel: AutoModel
self-check OK
```

Import and a 2x2 matmul only. No model was downloaded or loaded; AirLLM requires a real model plus layer sharding, which is untested here.

## Script

`scripts/airllm.sh status|install|check` (untracked draft finished: dependency pins, sentencepiece in status). Helper scripts live in `/home/pc/bin/airllm-*.sh` (outside the repo).

## Limits

CPU-only: AirLLM's value (running large models layer by layer on a small GPU) is not exercised. Running a real model needs a download and disk for sharded layers; deferred.

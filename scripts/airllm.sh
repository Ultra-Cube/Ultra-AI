#!/usr/bin/env bash
# ╔══════════════════════════════════════════════════════════════════════════╗
# ║                                                                          ║
# ║   ██╗   ██╗ ██╗     ███████╗ ██████╗   █████╗            █████╗  ██╗     ║
# ║   ██║   ██║ ██║    ╚══██╔══╝ ██╔══██╗ ██╔══██╗          ██╔══██╗ ██║     ║
# ║   ██║   ██║ ██║       ██║    ██████╔╝ ███████║          ███████║ ██║     ║
# ║  ╚██╗   ██╔╝██║       ██║    ██╔══██║ ██╔══██║          ██╔══██║ ██║     ║
# ║    ╚████╔╝  ███████╗  ██║    ██║  ██║ ██║  ██║          ██║  ██║ ██║     ║
# ║     ╚═══╝   ╚══════╝  ╚═╝    ╚═╝  ╚═╝ ╚═╝  ╚═╝          ╚═╝  ╚═╝ ╚═╝     ║
# ║                                                                          ║
# ║ Project   : Ultra AI — Proprietary AI Platform                           ║
# ║ Developer : Ultra Cube Tech — ucubetech.com                              ║
# ║ Team      : Ultra Zone Team — ultra-zone.ucubetech.com                   ║
# ║ GitHub Org: github.com/Ultra-Cube                                        ║
# ║ Repository: github.com/Ultra-Cube/Ultra-AI                               ║
# ║ Copyright : (c) Ultra Cube Tech — All rights reserved                    ║
# ║ [UCUBETECH-COPYRIGHT]                                                    ║
# ║                                                                          ║
# ╚══════════════════════════════════════════════════════════════════════════╝

# Ultra-AI — AirLLM isolated-venv helper (CPU-only, no model downloads)
# Usage: scripts/airllm.sh status|install|check
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SRC="$ROOT/external/github-forks/Tools-GPU-AI_airllm/air_llm"
VENV="${AIRLLM_VENV:-$HOME/.venvs/airllm}"
PY="$VENV/bin/python"

cmd_status() {
  echo "source : $([ -d "$SRC" ] && echo "$SRC" || echo MISSING)"
  echo "licence: $(head -2 "$ROOT/external/github-forks/Tools-GPU-AI_airllm/LICENSE" 2>/dev/null | tr -s ' \n' ' ')"
  echo "venv   : $([ -x "$PY" ] && echo "$VENV" || echo 'not created')"
  if [ -x "$PY" ]; then
    "$PY" -m pip list 2>/dev/null | grep -iE '^(airllm|torch|transformers|accelerate|safetensors|optimum|huggingface-hub|scipy|numpy|sentencepiece) ' || true
  fi
  free -m | sed -n '1,2p'
}

cmd_install() {
  [ -d "$SRC" ] || { echo "airllm source missing: $SRC" >&2; exit 1; }
  free -m | sed -n '1,2p'
  [ -x "$PY" ] || timeout 120 python3 -m venv "$VENV"
  # one pip command at a time; CPU-only torch wheels
  timeout 1500 "$PY" -m pip install --index-url https://download.pytorch.org/whl/cpu torch
  # pins: airllm imports optimum.bettertransformer (removed in optimum 2.x), which needs transformers<4.49;
  # sentencepiece is needed by airllm's baichuan tokenizer; do NOT install `kernels` (clashes with huggingface-hub<1)
  timeout 900 "$PY" -m pip install tqdm "transformers>=4.43,<4.49" accelerate safetensors "optimum>=1.23,<2" "huggingface-hub<1" scipy sentencepiece
  # --no-deps: setup.py post-install hook would force-upgrade transformers
  timeout 300 "$PY" -m pip install --no-deps -e "$SRC"
  free -m | sed -n '1,2p'
}

cmd_check() {
  [ -x "$PY" ] || { echo "venv missing; run: $0 install" >&2; exit 1; }
  # import + self-check only; no model download, no network
  HF_HUB_OFFLINE=1 timeout 180 "$PY" - <<'EOF'
import torch, transformers, airllm
from airllm import AutoModel
print("torch", torch.__version__, "cuda:", torch.cuda.is_available())
print("transformers", transformers.__version__)
print("airllm", getattr(airllm, "__version__", "n/a"), "AutoModel:", AutoModel.__name__)
x = torch.ones(2, 2) @ torch.ones(2, 2)
assert x.sum().item() == 8.0
print("self-check OK")
EOF
}

case "${1:-status}" in
  status) cmd_status ;;
  install) cmd_install ;;
  check) cmd_check ;;
  *) echo "usage: $0 status|install|check" >&2; exit 2 ;;
esac

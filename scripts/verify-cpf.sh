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

# verify-cpf.sh — evidence run for CP-F (model zoo + skills registry).
cd "$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)" || exit 1
source "$HOME/.nvm/nvm.sh" && nvm use 24 >/dev/null
npx prettier --write platform/backend/core-api/src/routes/control-surface.routes.ts \
  platform/backend/core-api/src/routes/control-surface.routes.test.ts \
  platform/backend/core-api/src/services/models/model-policy-store.ts \
  platform/backend/core-api/src/services/skills/skills-service.ts \
  platform/frontend/app/models/ModelPolicyPanel.tsx scripts/gen-team-artifacts.mjs scripts/verify-model-router.mjs >/dev/null 2>&1
node scripts/gen-team-artifacts.mjs && node scripts/gen-team-artifacts.mjs --check
echo "== core-api jest"; (cd platform/backend/core-api && npx jest --config jest.config.cjs src/routes/control-surface.routes.test.ts 2>&1 | grep -E 'Tests:|Suites:|✕|●' | head)
echo "== tsc core-api"; (cd platform/backend/core-api && timeout 160 npx tsc --noEmit 2>&1 | tail -5; echo "rc=${PIPESTATUS[0]}")
echo "== eslint core-api new files"; (cd platform/backend/core-api && npx eslint src/routes/control-surface.routes.ts src/services/models src/services/skills --ext .ts 2>&1 | tail -5; echo "rc=${PIPESTATUS[0]}")
echo "== tsc frontend"; (cd platform/frontend && timeout 160 npx tsc --noEmit 2>&1 | tail -5; echo "rc=${PIPESTATUS[0]}")
pkill -f 'tsx src/server.ts'; sleep 1
bash scripts/dev-stack.sh up | head -4
bash scripts/cpf-live.sh

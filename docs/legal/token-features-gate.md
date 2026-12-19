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

# Token/crypto feature gate (G-4.2, PA-05, LP-13)

This is an engineering control. It is not legal advice.

## What is gated

| Surface                                                                  | Location                                                       | Behavior when closed                                                   |
| ------------------------------------------------------------------------ | -------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `BlockchainRewardManager` (constructor) and `transferRewardToBlockchain` | `platform/backend/distributed/src/blockchain/reward-system.ts` | throws `TokenFeaturesDisabledError` (status 451)                       |
| Express middleware `tokenFeatureGate()`                                  | `platform/backend/distributed/src/blockchain/token-gate.ts`    | responds HTTP 451 `{error:"token_features_disabled", reason, message}` |
| UI status endpoint                                                       | `platform/frontend/app/api/token-features/status/route.ts`     | `{enabled:false}`; UI should hide wallet/reward/token surfaces         |

No token/wallet routes or UI exist in the repo today. Any future route must mount `tokenFeatureGate()`, and any future UI must check `/api/token-features/status`.
Not gated: T0 evidence and T1 off-chain credits in `ultra-core-bridge` (approval-gated by their own design; T2 is the blocked tier).

## Opening the gate (both required)

1. `ULTRA_ENABLE_TOKEN_FEATURES=true` in the environment (default: unset = off).
2. File `docs/legal/approvals/token-features.approved` (or path in `ULTRA_TOKEN_APPROVAL_FILE`) containing a line:
   `Approved-By: Name <email>; Date: YYYY-MM-DD; Opinion-Ref: <ref>; Signature: <gpg fingerprint | sha256:hex>`

The check validates format only. It does not verify the signature cryptographically. Review changes to the approval file in code review, and keep it under CODEOWNERS for the legal approver.

## Tests

`platform/backend/distributed/src/blockchain/token-gate.test.ts` covers: off by default, env true without file, malformed line, env not exactly `true`, open state, 451 middleware.

Request for the legal opinion: `token-features-legal-opinion-request.md`.

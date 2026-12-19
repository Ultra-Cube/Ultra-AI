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

# Request for written legal opinion: token / reward features (G-4.2)

To: [Law firm / counsel name]
From: Ultra Cube Tech, [authorized signatory]
Date: [YYYY-MM-DD]
Status: DRAFT for owner review. This document requests advice; it is not legal advice.

## 1. Background

Ultra-AI is an AI platform. Its roadmap describes a value layer (tier T2) that is blocked until a written legal opinion exists. Existing code (`platform/backend/distributed/src/blockchain/reward-system.ts`) models task rewards, reputation-weighted payouts and a mock on-chain transfer. Nothing is deployed. The platform is designed never to custody user keys.

## 2. Proposed scope (to be confirmed)

- Reward units earned by contributing compute or completing tasks.
- Optional claim/transfer of rewards to a user-controlled wallet address on [chain, TBD].
- Whether units are transferable, redeemable for platform services, or convertible to fiat: [TBD].
- Off-chain credits (T1) used to pay for platform usage: [TBD, confirm if in scope].
- Sale or distribution of units to the public: [yes/no/TBD].

## 3. Jurisdictions

Operator establishment: [country]. Target user markets: [list]. Excluded markets: [list]. Please advise on [EU/EEA], [UK], [US], [Tunisia], [others].

## 4. Questions

1. Securities and financial instruments: could the units be a security, e-money, utility token, or other regulated instrument in each jurisdiction (for example under MiCA, Howey-type tests, local equivalents)? What design changes would move them out of scope?
2. Licensing: does issuing, distributing or enabling transfer require a CASP, VASP, money-transmitter, payment or e-money licence?
3. AML/CTF and KYC: what customer due diligence, sanctions screening, travel-rule and record-keeping duties apply? What thresholds apply?
4. Consumer law: required disclosures, risk warnings, marketing restrictions, refund and withdrawal rights, unfair-terms exposure, minors.
5. Tax: reporting duties for the operator and users (VAT, income, withholding).
6. Data protection: GDPR/other privacy duties for wallet addresses and on-chain data (immutability vs erasure), controller/processor roles, DPIA need, international transfers.
7. Non-custodial design: does keeping keys with the user remove licensing duties? What facts must stay true?
8. Terms and governance: required terms of service, user agreements, and any geo-blocking.
9. Liability: operator and contributor exposure; insurance considerations.
10. Conditions: which conditions must be met before enabling the feature (gate in `docs/legal/token-features-gate.md`)?

## 5. Deliverable requested

A written opinion that states assumptions, jurisdictions covered, conclusions per question, required conditions, and a go/no-go recommendation per tier. Please include an opinion reference and signatory for the approval file `docs/legal/approvals/token-features.approved`.

## 6. Materials we can provide

`docs/v2/ultra-core-integration.md`, `docs/v2/legal-licensing.md` (LP-13), `docs/v2/technical-spec.md` section on the legal gate, and the reward-system source.

## 7. Timeline and fees

Requested by: [date]. Please send a fee estimate.

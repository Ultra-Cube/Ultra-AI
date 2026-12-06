# Waiting Queue — blocked/runtime-gated items (2026-12-06)

Items parked here need owner action, credentials, GUI toggles, or more RAM.
Nothing below is abandoned — each has a named unblock step.

| ID | Item | Blocker | Unblock step |
|---|---|---|---|
| W-01 | C-012 T2 value layer enable | Legal sign-off (PA-05) | Written legal opinion → flip flag in `docs/T2_VALUE_LAYER_DESIGN.md` |
| W-02 | C-013 Ultra-Core connector creds | Owner URL + credentials | Provide `ULTRA_CORE_URL` + token → implement connector per contract |
| W-03 | C-002 OmniRoute build/dev | RAM: dev script needs 8 GB heap, WSL has 7.5 GB | Raise `.wslconfig` memory ≥12 GB (`wsl --shutdown` first) OR run OmniRoute on Windows host |
| W-04 | C-016 docker CLI inside WSL | Docker Desktop WSL-integration toggle (GUI) | Docker Desktop → Settings → Resources → WSL Integration → enable **Ubuntu** → Apply |
| W-05 | Hermes engines :9119/:9120 | Not started; likely same RAM pressure | Start after W-03/W-04 resolved |
| W-06 | Full `npm test` verification (C-025) | Jest suite vs 37 dev servers RAM contention | Pause dev stack → `npm test -w @ultra-ai/api` |
| W-07 | Runtime PARTIALs (R22 DCS, embedding spike) | Need docker/monitoring stack reachable from WSL | Unblocked by W-04 |
| W-08 | PA-03 Open WebUI written permission | External email to maintainers | Owner sends request; custom.css theme already applied locally |

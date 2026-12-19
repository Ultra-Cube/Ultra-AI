#!/usr/bin/env python3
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

"""Unit tests for check_commit_attribution.py — run: python3 test_check_commit_attribution.py"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import check_commit_attribution as cca

PRIMARY, CO_ROLES, CREDITS, AI_MODE = cca.parse_identities()
CO = [login for login, _role in CO_ROLES]
IDS = {"UltraCube-AI": "364963749", "Ultra-Zone": "231636225", "ucubetech": "212409486"}
NAMES = {"UltraCube-AI": "Ultra AI", "Ultra-Zone": "Ultra-Zone", "ucubetech": "Ultra Cube Tech"}

def trailer_block():
    lines = [f"Co-authored-by: {NAMES[c]} <{IDS[c]}+{c}@users.noreply.github.com>" for c in CO]
    lines += [f"{k}: credit-<https://x>" for k, _ in CREDITS]  # placeholder, fixed below
    return lines

def credits_lines():
    return [f"{k}: Ultra Cube <{u}>" for k, u in CREDITS]

GOOD = "feat(api): add endpoint\n\nbody text\n\n" + "\n".join(
    [f"Co-authored-by: {NAMES[c]} <{IDS[c]}+{c}@users.noreply.github.com>" for c in CO] + credits_lines()) + "\n"
MISSING_CO = "feat: x\n\n" + "\n".join(credits_lines()) + "\n"
MALFORMED = "feat: x\n\nCo-authored-by broken line\nOrganization: no-url-here\n"
NO_TRAILERS = "feat: x\n\nsome body\n"
THIRD_PARTY = "fix: typo\n\nno trailers needed\n"

CASES = [
    ("primary-author complete", PRIMARY, GOOD, True),
    ("third-party untouched", "someone@example.com", THIRD_PARTY, True),
    ("primary no trailers", PRIMARY, NO_TRAILERS, False),
    ("primary missing co-authors", PRIMARY, MISSING_CO, False),
    ("malformed trailers", PRIMARY, MALFORMED, False),
]

def main():
    fails = 0
    for name, email, msg, expect_ok in CASES:
        errors = cca.check(email, msg)
        ok = not errors
        status = "PASS" if ok == expect_ok else "FAIL"
        if ok != expect_ok:
            fails += 1
        print(f"[{status}] {name}: errors={errors}")
    print(f"\n{len(CASES)-fails}/{len(CASES)} passed")
    return 1 if fails else 0

if __name__ == "__main__":
    sys.exit(main())

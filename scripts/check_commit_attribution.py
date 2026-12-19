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

"""Commit attribution checker — shared by commit-msg hook and CI.

Verifies, for commits authored by the primary author:
  - all required Co-authored-by trailers present (User accounts)
  - Organization:/Team: credit trailers present
  - trailer block contiguous at end, valid format
Third-party commits (author != primary) are always OK.
"""
import re
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
IDENT = REPO_ROOT / ".github" / "commit-identities.yml"

COAUTHOR_RE = re.compile(r"^Co-authored-by:\s*([^<]+?)\s*<([^>]+)>\s*$", re.I)
CREDIT_RE = re.compile(r"^(Organization|Team):\s*(.+?)\s*<([^>]+)>\s*$")
TRAILER_RE = re.compile(r"^[A-Za-z-]+:\s*\S")


def parse_identities(path=IDENT):
    """Minimal YAML parse for our flat structure (no pyyaml dependency)."""
    txt = Path(path).read_text(encoding="utf-8")
    primary_email = re.search(r"primary_author:.*?email:\s*(\S+)", txt, re.S).group(1)
    co_block = txt.split("co_authors:")[1].split("credits:")[0]
    # each co-author line: login + optional role
    coauthors = re.findall(r"login:\s*([A-Za-z0-9_-]+).*?role:\s*([a-z-]+)", co_block, re.S)
    credits = [(k, u.strip("'\"")) for k, u in
               re.findall(r"key:\s*(\w+).*?url:\s*['\"]?([^'\"\s,}]+)", txt.split("credits:")[1], re.S)]
    m = re.search(r"ai_coauthor:\s*(\w+)", txt)
    ai_mode = m.group(1) if m else "always"
    return primary_email.strip("'\""), coauthors, credits, ai_mode


def parse_message(msg: str):
    lines = msg.rstrip("\n").split("\n")
    # trailer block = contiguous TRAILER_RE lines at end (allow blank line before)
    i = len(lines)
    while i > 0 and (lines[i - 1].strip() == "" or TRAILER_RE.match(lines[i - 1].strip())):
        i -= 1
    trailers = [l.strip() for l in lines[i:] if TRAILER_RE.match(l.strip())]
    return "\n".join(lines[:i]).rstrip(), trailers


def check(author_email: str, msg: str) -> list[str]:
    primary_email, coauthors, credits, ai_mode = parse_identities()
    if author_email.strip().lower() != primary_email.lower():
        return []  # third-party commit: untouched
    errors = []
    body, trailers = parse_message(msg)
    co = {m.group(2).lower() for t in trailers if (m := COAUTHOR_RE.match(t))}
    cr = {(m.group(1), m.group(3)) for t in trailers if (m := CREDIT_RE.match(t))}
    # ai_coauthor: when-used -> ai-agent trailer only required if the message
    # itself signals AI assistance (word 'AI' in body, or trailer already present).
    ai_used = bool(re.search(r"\bAI\b", body)) or any(
        "ultracube-ai" in t.lower() for t in trailers if COAUTHOR_RE.match(t)
    )
    for login, role in coauthors:
        if role == "ai-agent" and ai_mode == "when-used" and not ai_used:
            continue
        if not any(login.lower() in t.lower() for t in trailers if COAUTHOR_RE.match(t)):
            errors.append(f"missing Co-authored-by trailer for {login}")
    for key, url in credits:
        if not any(k == key and u.rstrip(".,;") == url for k, u in cr):
            errors.append(f"missing {key} credit trailer -> {url}")
    # contiguity: trailers must be the last non-blank lines
    lines = msg.rstrip("\n").split("\n")
    tail = [l for l in lines if l.strip()]
    non_trailer_tail = [l for l in tail if not TRAILER_RE.match(l.strip())]
    if non_trailer_tail and TRAILER_RE.match(tail[-1].strip()) is None:
        pass  # fine
    elif tail and not all(TRAILER_RE.match(l.strip()) for l in tail[-len(trailers):] if trailers):
        errors.append("trailer block not contiguous at end of message")
    return errors


def main():
    if len(sys.argv) < 3:
        print("usage: check_commit_attribution.py <author-email> <commit-msg-file>", file=sys.stderr)
        return 2
    author_email, msg_file = sys.argv[1], sys.argv[2]
    errors = check(author_email, Path(msg_file).read_text(encoding="utf-8", errors="replace"))
    if errors:
        print("commit-attribution: FAILED")
        for e in errors:
            print(f"  - {e}")
        print("fix: run scripts/install-git-identity.sh and recommit, or add trailers manually.")
        return 1
    print("commit-attribution: OK")
    return 0


if __name__ == "__main__":
    sys.exit(main())

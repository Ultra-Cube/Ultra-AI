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

# Ultra AI - provision Open WebUI as the primary operating shell. Idempotent.
#
# Installs/updates (via the Open WebUI REST API):
#   - provider connections (Ultra AI core-api first, existing OmniRoute second)
#   - default model, banner and prompt suggestions
#   - tool     ultra_ai_control          (control/config/docker/open-webui/tools)
#   - action   ultra_open_dashboard      (.../functions)
#   - pipe     ultra_agent_os            (.../functions)
#   - workspace model preset "Ultra Control" (ultra-ai/auto + the control tool)
#
# Auth: with WEBUI_AUTH=false the UI signs in as the built-in admin
# (admin@localhost, empty password) through POST /api/v1/auths/signin. For an
# auth-enabled instance export OWUI_EMAIL / OWUI_PASSWORD or OWUI_TOKEN.
#
# Env: OWUI_URL (default http://127.0.0.1:8080), OWUI_TOKEN, OWUI_EMAIL, OWUI_PASSWORD,
#      ULTRA_PROVIDER_URL (default http://host.docker.internal:4000/v1),
#      ULTRA_PROVIDER_KEY (default "ultra-ai-local"; core-api does not check it).
#      HERMES_ENV_FILE (default ~/.config/ultra-ai/hermes-api.env, key API_SERVER_KEY),
#      OMNIROUTE_ENV_FILE (default control/config/docker/omniroute/.env, key OMNIROUTE_API_KEY).
# Connections: core-api (ultra-ai), OmniRoute (key from its .env), Hermes (prefix 'hermes', tag 'paid',
# only model hermes-agent). Keys are read at runtime, sent only to the admin API, never printed or stored.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
export OWUI_DIR="$ROOT/control/config/docker/open-webui"
export OWUI_ROOT="$ROOT"
export OWUI_URL="${OWUI_URL:-http://127.0.0.1:8080}"

for _ in $(seq 1 30); do
  curl -fsS "$OWUI_URL/health" >/dev/null 2>&1 && break
  sleep 2
done
curl -fsS "$OWUI_URL/health" >/dev/null || { echo "Open WebUI not reachable at $OWUI_URL" >&2; exit 1; }

exec python3 - <<'PY'
import json, os, re, sys, urllib.request, urllib.error

URL = os.environ["OWUI_URL"].rstrip("/")
DIR = os.environ["OWUI_DIR"]
ROOT_DIR = os.environ["OWUI_ROOT"]
PROVIDER = os.environ.get("ULTRA_PROVIDER_URL", "http://host.docker.internal:4000/v1")
PKEY = os.environ.get("ULTRA_PROVIDER_KEY", "ultra-ai-local")
TOKEN = os.environ.get("OWUI_TOKEN", "")


def call(method, path, body=None, ok=(200,), quiet=False):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(URL + path, data=data, method=method)
    req.add_header("Content-Type", "application/json")
    if TOKEN:
        req.add_header("Authorization", "Bearer " + TOKEN)
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            raw = r.read()
            return r.status, (json.loads(raw) if raw else None)
    except urllib.error.HTTPError as e:
        raw = e.read().decode("utf-8", "replace")
        if quiet:
            return e.code, raw
        print(f"  ! {method} {path} -> HTTP {e.code}: {raw[:300]}", file=sys.stderr)
        return e.code, raw


# --- auth ------------------------------------------------------------------
if not TOKEN:
    email = os.environ.get("OWUI_EMAIL", "admin@localhost")
    pw = os.environ.get("OWUI_PASSWORD", "")
    st, d = call("POST", "/api/v1/auths/signin", {"email": email, "password": pw})
    if st != 200:
        sys.exit("signin failed; set OWUI_TOKEN or OWUI_EMAIL/OWUI_PASSWORD")
    TOKEN = d["token"]
    print(f"auth: signed in as {d['email']} ({d['role']})")
    if d["role"] != "admin":
        sys.exit("admin role required")

# --- provider --------------------------------------------------------------
def read_env_key(path, name):
    """Read NAME=value from an env file at runtime. The value is never printed."""
    try:
        with open(os.path.expanduser(path), encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line.startswith(name + "="):
                    return line.split("=", 1)[1].strip().strip("'\"")
    except OSError:
        pass
    return ""


OMNI_URL = os.environ.get("OMNIROUTE_URL", "http://host.docker.internal:20128/v1")
OMNI_KEY = os.environ.get("OMNIROUTE_API_KEY") or read_env_key(
    os.environ.get("OMNIROUTE_ENV_FILE", os.path.join(ROOT_DIR, "control/config/docker/omniroute/.env")),
    "OMNIROUTE_API_KEY")
HERMES_URL = os.environ.get("HERMES_API_URL", "http://host.docker.internal:8642/v1")
HERMES_KEY = os.environ.get("API_SERVER_KEY") or read_env_key(
    os.environ.get("HERMES_ENV_FILE", "/home/pc/.config/ultra-ai/hermes-api.env"), "API_SERVER_KEY")

st, cfg = call("GET", "/openai/config")
old_urls, old_keys, old_cfgs = list(cfg["OPENAI_API_BASE_URLS"]), list(cfg["OPENAI_API_KEYS"]), dict(cfg["OPENAI_API_CONFIGS"])


def existing(url):
    if url in old_urls:
        i = old_urls.index(url)
        return old_keys[i], dict(old_cfgs.get(str(i), {}))
    return "", {}


base_cfg = {"enable": True, "tags": [], "prefix_id": "", "model_ids": [],
            "connection_type": "external", "auth_type": "bearer"}
k0, c0 = existing(PROVIDER)
k1, c1 = existing(OMNI_URL)
k2, c2 = existing(HERMES_URL)
desired = [
    (PROVIDER, k0 or PKEY, {**base_cfg, **c0, "tags": [{"name": "ultra-ai"}]}),
    (OMNI_URL, OMNI_KEY or k1 or "none", {**base_cfg, **c1, "enable": True, "tags": [{"name": "omniroute"}]}),
    (HERMES_URL, HERMES_KEY or k2, {**base_cfg, **c2, "enable": bool(HERMES_KEY or k2), "prefix_id": "hermes",
                                    "tags": [{"name": "paid"}], "model_ids": ["hermes-agent"]}),
]
urls = [d[0] for d in desired]
keys = [d[1] for d in desired]
cfgs = {str(i): d[2] for i, d in enumerate(desired)}
for i, u in enumerate(old_urls):  # keep any other connection untouched
    if u not in urls:
        cfgs[str(len(urls))] = old_cfgs.get(str(i), dict(base_cfg))
        urls.append(u)
        keys.append(old_keys[i])
st, _ = call("POST", "/openai/config/update", {
    "ENABLE_OPENAI_API": True, "OPENAI_API_BASE_URLS": urls, "OPENAI_API_KEYS": keys, "OPENAI_API_CONFIGS": cfgs})
print("provider:", "ok" if st == 200 else "FAILED", urls)
print("  omniroute key:", "set" if OMNI_KEY else "not found (kept existing)",
      "| hermes key:", "set" if HERMES_KEY else "not found (kept existing)")

# Label the paid Hermes model so it is obvious in the model picker (display override only).
hm = {"id": "hermes.hermes-agent", "base_model_id": None, "name": "Hermes Agent (PAID cloud model)",
      "meta": {"description": "PAID: Hermes runs anthropic/claude-opus-4.6 via OpenRouter. Every message costs money and the agent can run terminal tasks."},
      "params": {}, "access_grants": None, "is_active": True}
st, _ = call("GET", "/api/v1/models/model?id=hermes.hermes-agent", quiet=True)
if st == 200:
    st, _ = call("POST", "/api/v1/models/model/update", hm)
else:
    st, _ = call("POST", "/api/v1/models/create", hm)
print("hermes label:", "ok" if st == 200 else "FAILED")

# --- defaults --------------------------------------------------------------
st, m = call("GET", "/api/v1/configs/models")
if st == 200:
    m["DEFAULT_MODELS"] = "ultra-ai/auto"
    st, _ = call("POST", "/api/v1/configs/models", m)
    print("default model:", "ok" if st == 200 else "FAILED")

banner = [{"id": "ultra-ai-shell", "type": "info", "title": "Ultra AI",
           "content": "Open WebUI is the Ultra AI shell. Pick **Ultra Control** to manage engines, skills, models and teams from chat.",
           "dismissible": True, "timestamp": 0}]
st, _ = call("POST", "/api/v1/configs/banners", {"banners": banner})
print("banner:", "ok" if st == 200 else "FAILED")

sugg = [
    {"title": ["Engine status", "Which engines are running?"], "content": "Show the engine matrix and tell me what is down."},
    {"title": ["Find skills", "Search the skill catalog"], "content": "List skills matching 'react' and summarize the top results."},
    {"title": ["Model policy", "Show routing policy"], "content": "Show the model policy and the registered model entries."},
    {"title": ["Hermes teams", "Teams and guardrails"], "content": "List the Hermes teams and show the guardrails of anymodelbot."},
    {"title": ["Brain map", "Open the knowledge graph"], "content": "Show the brain map and the graph statistics."},
    {"title": ["Route a task", "Which model would Agent OS pick?"], "content": "Route this task through Agent OS: summarize a long PDF."},
]
st, _ = call("POST", "/api/v1/configs/suggestions", {"suggestions": sugg})
print("prompt suggestions:", "ok" if st == 200 else "FAILED")


# --- tools & functions -----------------------------------------------------
def read(rel):
    with open(os.path.join(DIR, rel), encoding="utf-8") as f:
        return f.read()


def front(src, key):
    m = re.search(rf"^{key}:\s*(.+)$", src, re.M)
    return m.group(1).strip() if m else ""


def upsert(kind, id_, rel):
    base = "/api/v1/tools" if kind == "tool" else "/api/v1/functions"
    src = read(rel)
    body = {"id": id_, "name": front(src, "title"), "content": src,
            "meta": {"description": front(src, "description"), "manifest": {}}}
    st, _ = call("GET", f"{base}/id/{id_}", quiet=True)
    if st == 200:
        st, _ = call("POST", f"{base}/id/{id_}/update", body)
        verb = "updated"
    else:
        st, _ = call("POST", f"{base}/create", body)
        verb = "created"
    print(f"{kind} {id_}:", verb if st == 200 else "FAILED")
    return st == 200


upsert("tool", "ultra_ai_control", "tools/ultra_ai_control.py")
upsert("tool", "ultra_openclaw", "tools/ultra_openclaw.py")
for fid, rel in (("ultra_open_dashboard", "functions/ultra_open_dashboard_action.py"),
                 ("ultra_agent_os", "functions/ultra_agent_os_pipe.py")):
    if upsert("function", fid, rel):
        st, f = call("GET", f"/api/v1/functions/id/{fid}")
        if not f.get("is_active"):
            call("POST", f"/api/v1/functions/id/{fid}/toggle")
        if f.get("type") == "action":
            st, f = call("GET", f"/api/v1/functions/id/{fid}")
            if not f.get("is_global"):
                call("POST", f"/api/v1/functions/id/{fid}/toggle/global")
        st, f = call("GET", f"/api/v1/functions/id/{fid}")
        print(f"  {fid}: type={f.get('type')} active={f.get('is_active')} global={f.get('is_global')}")

# --- workspace preset ------------------------------------------------------
preset = {"id": "ultra-control", "base_model_id": "ultra-ai/auto", "name": "Ultra Control",
          "meta": {"description": "Ultra AI operator: chat with the control tools (engines, skills, models, teams, brain map) enabled.",
                   "toolIds": ["ultra_ai_control"], "actionIds": ["ultra_open_dashboard"],
                   "suggestion_prompts": [{"content": s["content"]} for s in sugg[:4]]},
          "params": {"system": "You are the Ultra AI operator. Use the Ultra AI Control tools to answer questions about the "
                              "platform. Never call engine start/stop/restart with confirm=true unless the user explicitly agreed."},
          "access_grants": None, "is_active": True}
st, _ = call("GET", "/api/v1/models/model?id=ultra-control", quiet=True)
if st == 200:
    st, _ = call("POST", "/api/v1/models/model/update", preset)
    verb = "updated"
else:
    st, _ = call("POST", "/api/v1/models/create", preset)
    verb = "created"
print("workspace model ultra-control:", verb if st == 200 else "FAILED")

# --- locale ----------------------------------------------------------------
# DEFAULT_LOCALE comes from the compose env (OWUI_DEFAULT_LOCALE, default en-US). Arabic (ar, ar-BH)
# is always selectable per user. This only reports state; it never changes the default.
st, pub = call("GET", "/api/config", quiet=True)
dl = pub.get("default_locale") if st == 200 and isinstance(pub, dict) else None
print("locale: default =", repr(dl) or "unknown", "| Arabic selectable per user (ar / ar-BH);",
      "set OWUI_DEFAULT_LOCALE=ar and recreate open-webui to make it the default")
# --- verify ----------------------------------------------------------------
st, d = call("GET", "/api/models")
ids = [x["id"] for x in (d.get("data", []) if isinstance(d, dict) else [])]
print("models visible:", len(ids), "| ultra-ai/auto:", "ultra-ai/auto" in ids, "| ultra-control:", "ultra-control" in ids)
PY

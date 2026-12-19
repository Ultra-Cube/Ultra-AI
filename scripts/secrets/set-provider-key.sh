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

# set-provider-key.sh <provider> [--from-stdin]
#
# Providers:
#   kimi | moonshot   key -> control/config/docker/omniroute/.env (MOONSHOT_API_KEY),
#                     then registers the "moonshot" provider in OmniRoute (REST),
#                     recreates/restarts only the omniroute container, verifies /v1/models.
#   ultra-core        token -> control/config/ultra-core/.env (ULTRA_CORE_TOKEN);
#                     ULTRA_CORE_URL / ULTRA_CORE_USER taken from the environment
#                     (non-secret) or prompted.
#
# The secret is read from stdin only (never argv), never echoed, never printed.
#   printf '%s' "$KEY" | scripts/secrets/set-provider-key.sh kimi --from-stdin
#   scripts/secrets/set-provider-key.sh kimi            # silent prompt on a TTY
set -euo pipefail
umask 077

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
PROVIDER="${1:-}"
MODE="${2:-}"
OMNI_DIR="$ROOT/control/config/docker/omniroute"
OMNI_ENV="$OMNI_DIR/.env"
OMNI_URL="${OMNIROUTE_URL:-http://127.0.0.1:20128}"
UC_ENV="$ROOT/control/config/ultra-core/.env"

die() { echo "error: $*" >&2; exit 1; }

[[ -n "$PROVIDER" ]] || die "usage: $0 <kimi|moonshot|ultra-core> [--from-stdin]"
[[ "$MODE" == "" || "$MODE" == "--from-stdin" ]] || die "unknown option (secrets are never accepted as arguments)"

read_secret() {
  local v=""
  if [[ "$MODE" == "--from-stdin" || ! -t 0 ]]; then
    IFS= read -r v || true
  else
    read -rsp "$1: " v; echo >&2
  fi
  v="${v%$'\r'}"
  [[ -n "$v" ]] || die "empty secret"
  [[ "$v" != *[[:space:]]* ]] || die "secret contains whitespace"
  printf '%s' "$v"
}

# upsert KEY=VALUE into an env file (mode 600) without printing the value
upsert_env() {
  local file="$1" key="$2" val="$3" tmp
  mkdir -p "$(dirname "$file")"
  touch "$file"; chmod 600 "$file"
  tmp="$(mktemp "$file.XXXXXX")"
  grep -v -E "^${key}=" "$file" > "$tmp" || true
  printf '%s=%s\n' "$key" "$val" >> "$tmp"
  chmod 600 "$tmp"; mv "$tmp" "$file"
}

env_val() { grep -E "^$2=" "$1" 2>/dev/null | head -1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//'; }

docker_cmd() {
  if docker version >/dev/null 2>&1; then docker "$@"
  elif command -v docker.exe >/dev/null 2>&1; then docker.exe "$@"
  else return 127; fi
}

case "$PROVIDER" in
  kimi|moonshot)
    KEY="$(read_secret 'Moonshot API key')"
    upsert_env "$OMNI_ENV" MOONSHOT_API_KEY "$KEY"
    echo "[1/4] MOONSHOT_API_KEY stored in control/config/docker/omniroute/.env (mode 600, gitignored)"

    ADMIN="$(env_val "$OMNI_ENV" OMNIROUTE_API_KEY)"
    # Read-only check, then create if missing. Secrets travel via environment, not argv.
    DASH_PW="$(env_val "$OMNI_ENV" INITIAL_PASSWORD)"
    export OMNI_URL ADMIN KEY DASH_PW
    RESULT="$(python3 - <<'PY'
import json, os, sys, urllib.request, urllib.error, http.cookiejar
base, admin, key = os.environ["OMNI_URL"], os.environ.get("ADMIN",""), os.environ["KEY"]
jar = http.cookiejar.CookieJar()
opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar))
def call(method, path, body=None):
    req = urllib.request.Request(base + path, method=method,
        data=json.dumps(body).encode() if body is not None else None,
        headers={"Content-Type": "application/json", **({"Authorization": "Bearer " + admin} if admin else {})})
    try:
        with opener.open(req, timeout=15) as r:
            return r.status, json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        return e.code, {}
    except Exception:
        return 0, {}
# Management API needs a dashboard session (inference API keys get 403): log in with INITIAL_PASSWORD.
if os.environ.get("DASH_PW"):
    call("POST", "/api/auth/login", {"password": os.environ["DASH_PW"]})
st, data = call("GET", "/api/providers")
if st != 200:
    print(f"SKIP status={st} (management API refused; add the key in Dashboard -> Providers -> Moonshot)"); sys.exit(0)
conns = [c for c in data.get("connections", []) if c.get("provider") == "moonshot"]
if conns:
    cid = conns[0].get("id")
    st2, _ = call("PUT", f"/api/providers/{cid}", {"apiKey": key, "isActive": True})
    print(f"UPDATED status={st2} id={cid}")
else:
    st2, _ = call("POST", "/api/providers", {"provider": "moonshot", "apiKey": key, "name": "Moonshot (Ultra-AI)"})
    print(f"CREATED status={st2}")
PY
)"
    unset KEY
    echo "[2/4] OmniRoute registration: $RESULT"

    echo "[3/4] restarting only the omniroute container"
    if (cd "$OMNI_DIR" && docker_cmd compose up -d omniroute >/dev/null 2>&1); then
      echo "      compose up -d omniroute: ok"
    elif docker_cmd restart ultra-ai-omniroute >/dev/null 2>&1; then
      echo "      docker restart ultra-ai-omniroute: ok"
    else
      echo "      WARN: docker not reachable; restart ultra-ai-omniroute manually" >&2
    fi

    echo "[4/4] verifying GET /v1/models"
    for _ in $(seq 1 30); do curl -fsS -m 3 "$OMNI_URL/api/health" >/dev/null 2>&1 && break; sleep 2; done
    export ADMIN
    python3 - <<'PY'
import json, os, urllib.request
base = os.environ["OMNI_URL"]; admin = os.environ.get("ADMIN","")
req = urllib.request.Request(base + "/v1/models", headers={"Authorization": "Bearer " + admin} if admin else {})
try:
    ids = [m["id"] for m in json.load(urllib.request.urlopen(req, timeout=15)).get("data", [])]
except Exception as e:
    print("verify failed:", type(e).__name__); raise SystemExit(1)
k = sorted(i for i in ids if "kimi" in i.lower() or "moonshot" in i.lower())
direct = [i for i in k if i.startswith("moonshot/")]
print(f"models total={len(ids)} kimi/moonshot={len(k)} direct-moonshot={len(direct)}")
for i in k[:20]: print("  ", i)
raise SystemExit(0 if k else 2)
PY
    ;;

  ultra-core)
    TOKEN="$(read_secret 'Ultra-Core token')"
    URL="${ULTRA_CORE_URL:-}"; USER_="${ULTRA_CORE_USER:-}"
    if [[ -z "$URL" && -t 0 && "$MODE" != "--from-stdin" ]]; then read -rp "ULTRA_CORE_URL: " URL; fi
    if [[ -z "$USER_" && -t 0 && "$MODE" != "--from-stdin" ]]; then read -rp "ULTRA_CORE_USER: " USER_; fi
    [[ -n "$URL" ]] || die "set ULTRA_CORE_URL in the environment (non-secret)"
    [[ -n "$USER_" ]] || die "set ULTRA_CORE_USER in the environment (non-secret)"
    upsert_env "$UC_ENV" ULTRA_CORE_URL "$URL"
    upsert_env "$UC_ENV" ULTRA_CORE_USER "$USER_"
    upsert_env "$UC_ENV" ULTRA_CORE_TOKEN "$TOKEN"
    unset TOKEN
    echo "stored ULTRA_CORE_URL/USER/TOKEN in control/config/ultra-core/.env (mode 600, gitignored)"
    echo "ultra-core-bridge reads it at start (platform/services/ultra-core-bridge/src/ultra-core-env.ts); restart the bridge to apply."
    ;;

  *) die "unknown provider '$PROVIDER' (supported: kimi, moonshot, ultra-core)";;
esac

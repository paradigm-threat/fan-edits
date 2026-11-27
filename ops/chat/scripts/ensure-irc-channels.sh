#!/usr/bin/env bash
# Ensure Ergo channels from relay-master catalog/irc-channels.json exist.
# Usage:
#   RELAY_MASTER_CATALOG_PATH=/opt/relay/src/relay-master \
#   ERGO_OPER_PASS=… ./ensure-irc-channels.sh
#
# Joins each product/ops channel via a temporary ergo client or chat-edge seed.
# Prefer chat-edge seed merge when CHAT_EDGE_SEED=1 (default on pub1 install).
set -euo pipefail

CATALOG_ROOT="${RELAY_MASTER_CATALOG_PATH:-/opt/relay/src/relay-master}"
IRC_JSON="${CATALOG_ROOT}/catalog/irc-channels.json"
CHAT_ROOT="${CHAT_ROOT:-/opt/relay/chat}"
SEED_OUT="${CHAT_ROOT}/channels.seed.json"

if [[ ! -f "${IRC_JSON}" ]]; then
  echo "missing irc inventory: ${IRC_JSON}" >&2
  exit 1
fi

python3 - <<'PY' "${IRC_JSON}" "${SEED_OUT}"
import json, sys
from pathlib import Path
src, dst = Path(sys.argv[1]), Path(sys.argv[2])
data = json.loads(src.read_text(encoding="utf-8"))
channels = data.get("channels") or {}
seed = []
for name, meta in channels.items():
    if not str(name).startswith("#"):
        name = "#" + name
    seed.append({
        "name": name.lstrip("#"),
        "topic": (meta or {}).get("topic") or "",
        "kind": (meta or {}).get("kind") or "product",
        "title": (meta or {}).get("title") or name,
        "repo": (meta or {}).get("repo"),
        "theme": (meta or {}).get("theme"),
    })
dst.parent.mkdir(parents=True, exist_ok=True)
dst.write_text(json.dumps({"schema": "relay.irc-channels.seed.v1", "channels": seed}, indent=2) + "\n", encoding="utf-8")
print(f"wrote {dst} ({len(seed)} channels)")
PY

# Merge into chat-edge runtime index if present
if [[ -f "${CHAT_ROOT}/chat-edge/server.mjs" ]]; then
  export RELAY_IRC_SEED_JSON="${SEED_OUT}"
  echo "[ensure-irc-channels] seed at ${SEED_OUT} (chat-edge reads RELAY_IRC_SEED_JSON when set)"
fi

# Optional: oper SAJOIN via ergo when credentials + binary available
if [[ -n "${ERGO_OPER_NICK:-}" && -n "${ERGO_OPER_PASS:-}" && -x "${CHAT_ROOT}/ergo/bin/ergo" ]]; then
  echo "[ensure-irc-channels] oper ensure skipped in script — join via chat-edge logger on start"
fi

echo "[ensure-irc-channels] ok"

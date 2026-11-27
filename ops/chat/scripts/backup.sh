#!/usr/bin/env bash
# Backup /opt/relay/chat hot data to peer fleet nodes + local retention prune.
#
# Chat history lives in ergo/ergo_history.db — mirror that as a *single*
# replaceable file via rsync. Do NOT stuff it into dated tar.gz archives
# (that was how /opt/relay/chat/backups grew to multi‑GB of duplicate DBs).
set -euo pipefail

CHAT_ROOT="${CHAT_ROOT:-/opt/relay/chat}"
# Dated archives are logs/config only — keep a short window.
RETENTION_DAYS="${CHAT_RETENTION_DAYS:-7}"
# Operational #logs channel JSONL (relay INFO spam), not user history.
LOGS_CHANNEL_RETENTION_DAYS="${CHAT_LOGS_CHANNEL_RETENTION_DAYS:-3}"
# JSONL under logs/pt-* is PT import history — keep much longer.
PT_RETENTION_DAYS="${CHAT_PT_RETENTION_DAYS:-3650}"
HOST="$(hostname -f 2>/dev/null || hostname)"
PEERS_DEFAULT="mesh1.relaygateway.net mesh2.relaygateway.net"
PEERS="${CHAT_BACKUP_PEERS:-}"
# Optional laptop/local mirror, e.g. CHAT_BACKUP_LOCAL=/home/ari/backups/relay-chat
LOCAL_DIR="${CHAT_BACKUP_LOCAL:-}"
HUB_LABEL="${CHAT_PRIMARY_FQDN:-${RELAY_CHAT_PRIMARY_FQDN:-pub1.relaygateway.net}}"
HUB_SHORT="${HUB_LABEL%%.*}"

if [[ -z "${PEERS}" ]]; then
  case "${HOST}" in
    "${HUB_LABEL}"|"${HUB_SHORT}".*|"${HUB_SHORT}") PEERS="${PEERS_DEFAULT}" ;;
    pub1.*|pub1) PEERS="${PEERS_DEFAULT}" ;;
    *) PEERS="" ;;
  esac
fi

mkdir -p "${CHAT_ROOT}/backups"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
ARCHIVE="${CHAT_ROOT}/backups/chat-${STAMP}.tar.gz"

# Snapshot edge JSONL + channel index + tiny ergo config — NOT ergo_history.db.
tar -C "${CHAT_ROOT}" -czf "${ARCHIVE}" \
  --exclude='backups' \
  --exclude='backups-mirror' \
  --exclude='logs-mirror' \
  --exclude='ergo/bin' \
  --exclude='ergo/ergo_history.db' \
  --exclude='ergo/ergo_history.db-wal' \
  --exclude='ergo/ergo_history.db-shm' \
  --exclude='chat-edge/node_modules' \
  logs channels.json ergo/ircd.db ergo/ircd.yaml 2>/dev/null || \
tar -C "${CHAT_ROOT}" -czf "${ARCHIVE}" \
  --exclude='backups' \
  --exclude='backups-mirror' \
  --exclude='logs-mirror' \
  --exclude='ergo' \
  --exclude='chat-edge/node_modules' \
  logs channels.json 2>/dev/null || true

# Prune dated archives
find "${CHAT_ROOT}/backups" -type f -name 'chat-*.tar.gz' -mtime "+${RETENTION_DAYS}" -delete 2>/dev/null || true

# Prune JSONL: short window for operational #logs; long for pt-* imports
if [[ -d "${CHAT_ROOT}/logs" ]]; then
  if [[ -d "${CHAT_ROOT}/logs/logs" ]]; then
    find "${CHAT_ROOT}/logs/logs" -type f -name '*.jsonl' \
      -mtime "+${LOGS_CHANNEL_RETENTION_DAYS}" -delete 2>/dev/null || true
  fi
  find "${CHAT_ROOT}/logs" -type f -name '*.jsonl' -mtime "+${RETENTION_DAYS}" \
    ! -path '*/pt-*/*' ! -path '*/logs/*' -delete 2>/dev/null || true
  find "${CHAT_ROOT}/logs" -type f -name '*.jsonl' -path '*/pt-*/*' \
    -mtime "+${PT_RETENTION_DAYS}" -delete 2>/dev/null || true
fi

rsync_history_db() {
  local dest="$1"
  [[ -f "${CHAT_ROOT}/ergo/ergo_history.db" ]] || return 0
  mkdir -p "$(dirname "${dest}")"
  # Single replaceable copy (no dated pile).
  rsync -az --timeout=120 \
    "${CHAT_ROOT}/ergo/ergo_history.db" "${dest}" || \
    echo "[backup] warn: rsync ergo_history → ${dest} failed"
}

rsync_peer() {
  local peer="$1"
  echo "[backup] rsync → ${peer}"
  rsync -az --timeout=60 \
    "${CHAT_ROOT}/logs/" "root@${peer}:/opt/relay/chat/logs-mirror/${HUB_SHORT}/" || \
    echo "[backup] warn: rsync logs ${peer} failed"
  rsync -az --timeout=60 \
    "${ARCHIVE}" "root@${peer}:/opt/relay/chat/backups-mirror/" || \
    echo "[backup] warn: rsync archive ${peer} failed"
  rsync_history_db "root@${peer}:/opt/relay/chat/logs-mirror/${HUB_SHORT}-ergo/ergo_history.db"
}

for peer in ${PEERS}; do
  [[ -z "${peer}" ]] && continue
  if [[ "${peer}" == "${HOST}" ]]; then
    continue
  fi
  rsync_peer "${peer}"
done

if [[ -n "${LOCAL_DIR}" ]]; then
  mkdir -p "${LOCAL_DIR}/logs" "${LOCAL_DIR}/backups" "${LOCAL_DIR}/ergo"
  echo "[backup] local → ${LOCAL_DIR}"
  rsync -az --timeout=120 "${CHAT_ROOT}/logs/" "${LOCAL_DIR}/logs/" || \
    echo "[backup] warn: local logs failed"
  rsync -az --timeout=120 "${ARCHIVE}" "${LOCAL_DIR}/backups/" || \
    echo "[backup] warn: local archive failed"
  rsync_history_db "${LOCAL_DIR}/ergo/ergo_history.db"
fi

echo "[backup] done ${ARCHIVE} (ergo_history.db excluded from tar; mirrored separately if peers/local set)"

#!/usr/bin/env bash
# Install Flashback chat sidecar (Ergo + chat-edge) on a fleet node.
# Usage:
#   sudo CHAT_PRIMARY_FQDN=pub1.relaygateway.net ./install.sh              # primary (pub1)
#   sudo CHAT_PRIMARY_FQDN=pub1.relaygateway.net ./install.sh --edge-only  # mesh1/mesh2
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
EDGE_ONLY=0
for a in "$@"; do
  case "$a" in
    --edge-only) EDGE_ONLY=1 ;;
    -h|--help)
      echo "Usage: sudo CHAT_PRIMARY_FQDN=pub1.relaygateway.net $0 [--edge-only]"
      exit 0
      ;;
  esac
done

if [[ "$(id -u)" -ne 0 ]]; then
  echo "run as root" >&2
  exit 1
fi

CHAT_ROOT=/opt/relay/chat
CHAT_PRIMARY_FQDN="${CHAT_PRIMARY_FQDN:-${RELAY_CHAT_PRIMARY_FQDN:-pub1.relaygateway.net}}"
export CHAT_PRIMARY_FQDN
ERGO_VER="${ERGO_VER:-2.19.1}"
ERGO_URL="https://github.com/ergochat/ergo/releases/download/v${ERGO_VER}/ergo-${ERGO_VER}-linux-x86_64.tar.gz"

id relay-chat >/dev/null 2>&1 || useradd --system --home "${CHAT_ROOT}" --shell /usr/sbin/nologin relay-chat

mkdir -p "${CHAT_ROOT}"/{ergo/bin,chat-edge,irc-agent,logs,scripts,backups,logs-mirror,backups-mirror}
chown -R relay-chat:relay-chat "${CHAT_ROOT}"

install -m 0755 "${ROOT}/scripts/backup.sh" "${CHAT_ROOT}/scripts/backup.sh"
install -m 0755 "${ROOT}/scripts/patch-caddy.sh" "${CHAT_ROOT}/scripts/patch-caddy.sh"

# irc-agent (warn/error journal + emit) — primary and edge nodes
if [[ -d "${ROOT}/irc-agent" ]]; then
  rsync -a --delete \
    --exclude node_modules \
    "${ROOT}/irc-agent/" "${CHAT_ROOT}/irc-agent/"
fi

mkdir -p "${CHAT_ROOT}/caddy"
if [[ "${EDGE_ONLY}" -eq 1 ]]; then
  install -m 0644 "${ROOT}/caddy/Caddyfile.flashback-remote" "${CHAT_ROOT}/caddy/Caddyfile.flashback"
else
  install -m 0644 "${ROOT}/caddy/Caddyfile.flashback-local" "${CHAT_ROOT}/caddy/Caddyfile.flashback"
fi
# Prefer park-tls patch when flashback is already a parked site (avoids ambiguous Caddy site).
# Only import the snippet when the park file has no flashbackrepository.org block.
if grep -q 'flashbackrepository.org' /opt/relay/state/park-tls/Caddyfile.parked 2>/dev/null; then
  :
else
  if ! grep -q 'Caddyfile.flashback' /etc/caddy/Caddyfile 2>/dev/null; then
    printf '\n# Flashback live chat sidecar\nimport /opt/relay/chat/caddy/Caddyfile.flashback\n' >> /etc/caddy/Caddyfile
  fi
fi


if [[ "${EDGE_ONLY}" -eq 1 ]]; then
  echo "[install] edge-only: Caddy remote proxy + mirror dirs + irc-agent → ${CHAT_PRIMARY_FQDN}"
  if [[ -f "${ROOT}/systemd/flashback-irc-proxy@.service" ]]; then
    if ! command -v socat >/dev/null 2>&1; then
      apt-get update -qq
      DEBIAN_FRONTEND=noninteractive apt-get install -y -qq socat
    fi
    install -m 0644 "${ROOT}/systemd/flashback-irc-proxy@.service" /etc/systemd/system/flashback-irc-proxy@.service
    printf 'CHAT_PRIMARY_FQDN=%s\n' "${CHAT_PRIMARY_FQDN}" >/etc/default/flashback-irc-proxy
    systemctl daemon-reload
    systemctl enable --now flashback-irc-proxy@6667.service || true
  fi
  if [[ -f "${ROOT}/systemd/flashback-irc-agent.service" ]]; then
    install -m 0644 "${ROOT}/systemd/flashback-irc-agent.service" /etc/systemd/system/flashback-irc-agent.service
    # Edge nodes talk to chat primary Ergo via local socat proxy on :6667
    NODE_NICK="$(hostname -s 2>/dev/null || hostname | cut -d. -f1)"
    NODE_FQDN="$(hostname -f 2>/dev/null || hostname)"
    case "${NODE_FQDN}" in
      pub1.*) NODE_NICK=pub1 ;;
      mesh1.*) NODE_NICK=mesh1 ;;
      mesh2.*) NODE_NICK=mesh2 ;;
    esac
    mkdir -p /etc/systemd/system/flashback-irc-agent.service.d
    cat >/etc/systemd/system/flashback-irc-agent.service.d/node.conf <<EOF
[Service]
Environment=RELAY_NODE_NICK=${NODE_NICK}
Environment=RELAY_NODE_FQDN=${NODE_FQDN}
Environment=RELAY_IRC_HOST=127.0.0.1
Environment=RELAY_IRC_PORT=6667
Environment=RELAY_IRC_JOURNAL_UNITS=relay-gateway,caddy,flashback-ergo
Environment=RELAY_IRC_CHANNELS=#logs,#relay,#relay-stats
EOF
    systemctl daemon-reload
    systemctl enable --now flashback-irc-agent.service || true
  fi
  CHAT_CADDY_MODE=remote CHAT_PRIMARY_FQDN="${CHAT_PRIMARY_FQDN}" "${CHAT_ROOT}/scripts/patch-caddy.sh"
  echo "[install] edge-only done"
  exit 0
fi

# --- Ergo binary ---
TMP="$(mktemp -d)"
trap 'rm -rf "${TMP}"' EXIT
curl -fsSL -o "${TMP}/ergo.tgz" "${ERGO_URL}"
tar -xzf "${TMP}/ergo.tgz" -C "${TMP}"
ERGO_DIR="$(find "${TMP}" -maxdepth 1 -type d -name 'ergo-*' | head -1)"
install -m 0755 "${ERGO_DIR}/ergo" "${CHAT_ROOT}/ergo/bin/ergo"
# Prefer repo ircd.yaml (already patched listeners); fall back to shipping default
if [[ -f "${ROOT}/ergo/ircd.yaml" ]]; then
  install -m 0644 "${ROOT}/ergo/ircd.yaml" "${CHAT_ROOT}/ergo/ircd.yaml"
else
  install -m 0644 "${ERGO_DIR}/default.yaml" "${CHAT_ROOT}/ergo/ircd.yaml"
fi
# motd + languages (Ergo requires languages/ relative to WorkingDirectory)
[[ -f "${ERGO_DIR}/ergo.motd" ]] && install -m 0644 "${ERGO_DIR}/ergo.motd" "${CHAT_ROOT}/ergo/ergo.motd" || true
if [[ -d "${ERGO_DIR}/languages" ]]; then
  rsync -a "${ERGO_DIR}/languages/" "${CHAT_ROOT}/ergo/languages/"
fi

# --- chat-edge ---
rsync -a --delete \
  --exclude node_modules \
  "${ROOT}/chat-edge/" "${CHAT_ROOT}/chat-edge/"
# Prefer vendored node_modules from this checkout when npm is unavailable on the host
if [[ -d "${ROOT}/chat-edge/node_modules" ]]; then
  rsync -a --delete "${ROOT}/chat-edge/node_modules/" "${CHAT_ROOT}/chat-edge/node_modules/"
fi
chown -R relay-chat:relay-chat "${CHAT_ROOT}/chat-edge"
if command -v npm >/dev/null 2>&1; then
  sudo -u relay-chat bash -lc "cd ${CHAT_ROOT}/chat-edge && npm install --omit=dev"
elif [[ ! -d "${CHAT_ROOT}/chat-edge/node_modules/ws" ]]; then
  echo "npm missing and node_modules/ws not vendored" >&2
  exit 1
fi

# --- systemd ---
install -m 0644 "${ROOT}/systemd/flashback-ergo.service" /etc/systemd/system/flashback-ergo.service
install -m 0644 "${ROOT}/systemd/flashback-chat-edge.service" /etc/systemd/system/flashback-chat-edge.service
install -m 0644 "${ROOT}/systemd/flashback-chat-backup.service" /etc/systemd/system/flashback-chat-backup.service
install -m 0644 "${ROOT}/systemd/flashback-chat-backup.timer" /etc/systemd/system/flashback-chat-backup.timer
if [[ -f "${ROOT}/systemd/flashback-irc-agent.service" ]]; then
  install -m 0644 "${ROOT}/systemd/flashback-irc-agent.service" /etc/systemd/system/flashback-irc-agent.service
  NODE_NICK="$(hostname -s 2>/dev/null || hostname | cut -d. -f1)"
  NODE_FQDN="$(hostname -f 2>/dev/null || hostname)"
  case "${NODE_FQDN}" in
    pub1.*) NODE_NICK=pub1 ;;
    mesh1.*) NODE_NICK=mesh1 ;;
    mesh2.*) NODE_NICK=mesh2 ;;
  esac
  # Prefer explicit FQDN for the chat hub.
  if [[ "${NODE_FQDN}" != *.* ]]; then
    NODE_FQDN="${CHAT_PRIMARY_FQDN}"
    NODE_NICK=pub1
  fi
  mkdir -p /etc/systemd/system/flashback-irc-agent.service.d
  cat >/etc/systemd/system/flashback-irc-agent.service.d/node.conf <<EOF
[Service]
Environment=RELAY_NODE_NICK=${NODE_NICK}
Environment=RELAY_NODE_FQDN=${NODE_FQDN}
Environment=RELAY_CHAT_PRIMARY_FQDN=${CHAT_PRIMARY_FQDN}
EOF
fi

# Catalog IRC inventory → seed for chat-edge (SoT for ensure-exists)
install -m 0755 "${ROOT}/scripts/ensure-irc-channels.sh" "${CHAT_ROOT}/scripts/ensure-irc-channels.sh"
if [[ -d /opt/relay/src/relay-master/catalog ]]; then
  RELAY_MASTER_CATALOG_PATH=/opt/relay/src/relay-master \
    CHAT_ROOT="${CHAT_ROOT}" \
    "${CHAT_ROOT}/scripts/ensure-irc-channels.sh" || true
fi
mkdir -p /etc/systemd/system/flashback-chat-edge.service.d
cat >/etc/systemd/system/flashback-chat-edge.service.d/catalog-irc.conf <<EOF
[Service]
Environment=RELAY_MASTER_CATALOG_PATH=/opt/relay/src/relay-master
Environment=RELAY_IRC_SEED_JSON=${CHAT_ROOT}/channels.seed.json
EOF

systemctl daemon-reload
systemctl enable --now flashback-ergo.service
sleep 2
systemctl enable --now flashback-chat-edge.service
systemctl enable --now flashback-chat-backup.timer
systemctl enable --now flashback-irc-agent.service 2>/dev/null || true

CHAT_CADDY_MODE=local "${CHAT_ROOT}/scripts/patch-caddy.sh"

echo "[install] health:"
curl -fsS "http://127.0.0.1:8098/chat/api/health" || true
echo
echo "[install] primary complete"

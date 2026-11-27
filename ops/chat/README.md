# Flashback / Relay chat sidecar (Ergo + chat-edge)

Off-repo live chat for parked apexes (e.g. [flashbackrepository.org](https://flashbackrepository.org)).  
**Chat primary (Linode):** `pub1.relaygateway.net` — data under `/opt/relay/chat/`.  
**Edges:** `mesh1` / `mesh2` reverse-proxy `/chat/*` and socat local `:6667` → pub1.  
Do **not** reuse Rackspace names (`iad1` / `ord1` / `hkg1`) for this fleet.

**IRC channel SoT:** `relay-master/catalog/irc-channels.json` via `scripts/ensure-irc-channels.sh` (seed for chat-edge). Flashback web UI uses **Clevertree Chat** (`api.clevertree.chat`, `#flashback`); this sidecar remains the Ergo mesh.

## Components

| Piece | Role |
|-------|------|
| **Ergo** | IRCv3 on `127.0.0.1:6667` + `0.0.0.0:6667` (mesh proxy) + optional WS `8097` |
| **chat-edge** | `GET /chat/api/{health,history,channels,name}` + JSON `WS /chat/ws` bridged to IRC |
| **Logger** | Inside chat-edge — appends PRIVMSG to `/opt/relay/chat/logs/<channel>/<date>.jsonl` (skips `#logs*` / `#relay*`) |
| **irc-agent** | Per-node warn/error journal + `/emit` + `#relay-stats` heartbeats |
| **Backup timer** | Daily tar + rsync mirrors to mesh peers |

## Install

Set hub (default is already pub1):

```bash
export CHAT_PRIMARY_FQDN=pub1.relaygateway.net
```

On **pub1** (from this directory or a rsync’d copy):

```bash
sudo CHAT_PRIMARY_FQDN=pub1.relaygateway.net ./install.sh
```

On **mesh1** / **mesh2**:

```bash
sudo CHAT_PRIMARY_FQDN=pub1.relaygateway.net ./install.sh --edge-only
```

## Public paths (same-origin via park Caddy)

- `GET /chat/api/health`
- `GET /chat/api/history?channel=movie-slug&limit=50` (debug / ops; web UI does not use this)
- `GET /chat/api/channels?q=`
- `GET /chat/api/name?mode=theater|cut-room`
- `WS /chat/ws` — JSON `{type:join|privmsg|nick|part|ping,…}`
  - On `join`, chat-edge pushes backlog as `type:message` (`history: true`) then `history_done`

## Channels

- `#flashback` lobby, `#movie-*`, `#page-*`, `#pt-*`, …
- Fleet ops: `#relay`, `#relay-stats`, `#logs` (warn/error journal only)

## Ops note

Never `POST /load` an empty body to Caddy admin — it drops :443 listeners. Prefer `systemctl restart caddy` after ensuring `/tmp` exists (1777). On nodes where park-tls already defines `flashbackrepository.org`, use `patch-caddy.sh` only — do not also `import` `Caddyfile.flashback` (ambiguous site).

Gateway: `RELAY_IRC_EVENTS=1` + `RELAY_MESH_EVENT_CHANNEL=#relay` (emit to local irc-agent `:8099`).

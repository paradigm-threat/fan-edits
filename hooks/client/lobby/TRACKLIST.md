# Flashback lobby OST — tracklists

**Single library:** audio and playlist SoT live in [`clevos-music`](https://gitlab.com/clevertree/clevos-music). Bytes are on `https://clevos-music.b-cdn.net/` (never `flashbackrepository.b-cdn.net/lobby`).

Published M3Us (also under `hooks/client/playlists/` in that repo):

| File | Role |
|------|------|
| [`lobby.m3u`](https://clevos-music.b-cdn.net/playlists/lobby.m3u) | Master — nests album playlists |
| [`public-domain.m3u`](https://clevos-music.b-cdn.net/playlists/public-domain.m3u) | Classical album (`Flashback Classical`) |
| [`christmas.m3u`](https://clevos-music.b-cdn.net/playlists/christmas.m3u) | YTM takeout **Christmas** playlist (canonical) |
| [`somafm.m3u`](https://clevos-music.b-cdn.net/playlists/somafm.m3u) | SomaFM Icecast stations (live) |

Tip files in this folder are **stubs** that nest those absolute URLs so local relative links cannot drift back to the Flashback music CDN.

SI: `<ct-music src="https://clevos-music.b-cdn.net/playlists/lobby.m3u" catalog="https://clevos-music.b-cdn.net/catalog/browse.jsonl" open="popup" autoplay="1">`. Nested `.m3u` entries are stacked (finish album → resume master). `#EXT-RANDOM` shuffles that playlist’s entries once when entered. No loop — playback stops when the master finishes.

Rebuild classical with `python3 clevos/scripts/music/build-lobby-m3u.py` (`Flashback Classical` on `meta.yaml` rows). Rebuild Christmas with `python3 clevos/scripts/music/build-schedule-m3u.py` (catalog facet `Christmas` from the YTM takeout playlist).

## Public domain (`public-domain.m3u`)

Harkins-style classical lobby (Mozart-era + common PD staples). Catalog path: `Music/Library/Public Domain/Lobby Classical/`. Tag: `Flashback Classical`.

## Christmas (`christmas.m3u`)

Canonical list: YouTube Music playlist **Christmas** (`PLdYCrt6hIRKYgbsx8E_ipVS10ES2CEMWf`) via the clevos-music catalog facet `Christmas`. Playable rows only (local/Bunny/mirror). No separate Flashback Christmas list.

## SomaFM (`somafm.m3u`)

Public Icecast MP3 (128k). Primary mirror `ice2.somafm.com` — Deep Space One, Secret Agent, Christmas Lounge, Illinois Street Lounge, Groove Salad (+2 / Classic), Suburbs of Goa.

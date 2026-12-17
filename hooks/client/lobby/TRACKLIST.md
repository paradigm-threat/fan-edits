# Flashback lobby OST — tracklists

**Single library:** audio and playlist SoT live in [`clevos-music`](https://gitlab.com/clevertree/clevos-music). Bytes are on `https://clevos-music.b-cdn.net/` (never `flashbackrepository.b-cdn.net/lobby`).

Published M3Us (also under `hooks/client/playlists/` in that repo):

| File | Role |
|------|------|
| [`lobby.m3u`](https://clevos-music.b-cdn.net/playlists/lobby.m3u) | Master — nests album playlists |
| [`public-domain.m3u`](https://clevos-music.b-cdn.net/playlists/public-domain.m3u) | Classical album |
| [`christmas.m3u`](https://clevos-music.b-cdn.net/playlists/christmas.m3u) | Christmas / winter album |
| [`somafm.m3u`](https://clevos-music.b-cdn.net/playlists/somafm.m3u) | SomaFM Icecast stations (live) |

Tip files in this folder are **stubs** that nest those absolute URLs so local relative links cannot drift back to the Flashback music CDN.

SI: `<ct-music src="https://clevos-music.b-cdn.net/playlists/lobby.m3u" catalog="https://clevos-music.b-cdn.net/catalog/browse.jsonl" open="popup" autoplay="1">`. Nested `.m3u` entries are stacked (finish album → resume master). `#EXT-RANDOM` shuffles that playlist’s entries once when entered. No loop — playback stops when the master finishes.

Rebuild album M3Us from catalog tags with `python3 clevos/scripts/music/build-lobby-m3u.py` (`Flashback Classical` / `Flashback Christmas` on `meta.yaml` rows).

## Public domain (`public-domain.m3u`)

Harkins-style classical lobby (Mozart-era + common PD staples). Catalog path: `Music/Library/Public Domain/Lobby Classical/`. Tag: `Flashback Classical`.

## Christmas (`christmas.m3u`)

Canonical target: **Mannheim Steamroller — Christmas Symphony II** (2013).

Bridge until that rip is available: overlapping tracks from *A Fresh Aire Christmas* + *Christmas Extraordinaire* in the music library, plus Westwind Ensemble tribute covers for titles missing from those albums. Tag: `Flashback Christmas`.

## SomaFM (`somafm.m3u`)

Public Icecast MP3 (128k). Primary mirror `ice2.somafm.com` — Deep Space One, Secret Agent, Christmas Lounge, Illinois Street Lounge, Groove Salad (+2 / Classic), Suburbs of Goa.

# Flashback SI Markdown + showing list

## Files

| Path | Role |
|------|------|
| [`hooks/client/si/panel.md`](../hooks/client/si/panel.md) | SI Browse chrome (prose + carousel + playlist). **Only** SI-owned markdown. |
| [`hooks/client/si/showing.json`](../hooks/client/si/showing.json) | Curated publish list (nav only): `title`, `year`, `readme`, `poster`. **No** Bunny URLs. |
| `FanMixes/<slug>/README.md` | Title meta + editorial body + optional `<ct-video>` play tags (Bunny HTTPS). |
| `FanMixes/<slug>/poster.jpg` | Poster art. |

Root `now-showing.json` is **retired**. Play URLs exist only as `<ct-video src="…">` in READMEs. Missing tags ⇒ title is not playable in-app.

## Built-in components (CleverTree)

- `<ct-carousel open="tab" mode="grid" src="/hooks/client/si/showing.json">` — loads the publish list as a wrapping grid (default horizontal strip if `mode` omitted); click opens an SI detail tab for that README.
- `<ct-video label="…" src="https://….b-cdn.net/…">` — play via MediaController (gesture unlock if autoplay blocked).
- `<ct-playlist src="/hooks/client/lobby/lobby.m3u" autoplay="1" theme="system">` — lobby music in SI only (nested M3U + `#EXT-RANDOM`). `theme` is `light` | `dark` | `system` (OS `prefers-color-scheme`); omit to follow the room theme.

CleverScript-in-SI is **future only**. Chat messages never autoplay media.

## Folder slugs

FanMixes directories use minimal unique slugs (`psychosomatic`, `alien-unjossed`, …). Display titles stay in README H1. Legacy long URL slugs redirect in `get.jsx`.

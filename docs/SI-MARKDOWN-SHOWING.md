# Flashback SI Markdown + showing list

## Files

| Path | Role |
|------|------|
| [`hooks/client/si/panel.md`](../hooks/client/si/panel.md) | SI Browse chrome (prose + calendar pick + carousel + playlist). **Only** SI-owned markdown. |
| [`hooks/client/si/calendar.json`](../hooks/client/si/calendar.json) | Calendar-day schedule: one movie per `MM-DD` (device-local). Sparse OK. |
| [`hooks/client/si/showing.json`](../hooks/client/si/showing.json) | Curated publish list (nav only): `title`, `year`, `readme`, `poster`. **No** Bunny URLs. |
| `FanMixes/<slug>/README.md` | Title meta + editorial body + optional `<ct-video>` play tags (Bunny HTTPS). |
| `FanMixes/<slug>/poster.jpg` | Poster art. |

Root `now-showing.json` is **retired**. Play URLs exist only as `<ct-video src="…">` in READMEs. Missing tags ⇒ title is not playable in-app.

## Calendar schedule (`calendar.json`)

Predetermined **one title per calendar date**. Keys are `MM-DD` (leap day optional as `02-29`). Values use the same nav fields as `showing.json` — no Bunny URLs in the calendar file.

```json
{
  "schema": "flashback.calendar.v1",
  "tz": "local",
  "days": {
    "12-17": {
      "title": "Boogie Nights (1997) — The Dream",
      "readme": "/FanMixes/the-dream/README.md",
      "poster": "/FanMixes/the-dream/poster.jpg",
      "year": 1997
    }
  }
}
```

- Edit the tip → publish → SI reloads the file. Filling all year days is editorial over time; missing keys show **“No calendar pick for today yet.”**
- This is **not** music wall-clock `ct-schedule` (`at="HH:MM"` in `hooks/client/schedules/day.md`). Calendar date is a separate axis.
- Future app runners may read the same `calendar.json`. **This run does not** register OS alarms or autoplay video.

## Built-in components (CleverTree)

- `<ct-day-feature src="/hooks/client/si/calendar.json" open="auto">` — resolves today’s `MM-DD` locally; empty state or featured poster. `open="auto"` opens the FanMix README detail tab once per session (full write-up + `<ct-video>`); `open="tab"` waits for a click.
- `<ct-carousel open="tab" mode="grid" src="/hooks/client/si/showing.json">` — loads the publish list as a wrapping grid (default horizontal strip if `mode` omitted); click opens an SI detail tab for that README.
- `<ct-video label="…" src="https://….b-cdn.net/…">` — play via MediaController (gesture unlock if autoplay blocked).
- `<ct-playlist src="/hooks/client/lobby/lobby.m3u" autoplay="1" theme="system">` — lobby music in SI only (nested M3U + `#EXT-RANDOM`). `theme` is `light` | `dark` | `system` (OS `prefers-color-scheme`); omit to follow the room theme.

CleverScript-in-SI is **future only**. Chat messages never autoplay media.

## Folder slugs

FanMixes directories use minimal unique slugs (`psychosomatic`, `alien-unjossed`, …). Display titles stay in README H1. Legacy long URL slugs redirect in `get.jsx`.

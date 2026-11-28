# Flashback lobby OST — tracklists

Playlists are **M3U** (tip):

| File | Role |
|------|------|
| [`lobby.m3u`](./lobby.m3u) | Master — nests album playlists |
| [`public-domain.m3u`](./public-domain.m3u) | Classical album |
| [`christmas.m3u`](./christmas.m3u) | Christmas / winter album |
| [`somafm.m3u`](./somafm.m3u) | SomaFM Icecast stations (live) |

Local album audio lives on Bunny CDN (`lobby/public-domain/`, `lobby/christmas/`) — not in git. SomaFM entries are live `ice*.somafm.com` MP3 streams (never fire `ended`; use Next to change station).

SI: `<ct-playlist src="/hooks/client/lobby/lobby.m3u" autoplay="1">`. Nested `.m3u` entries are stacked (finish album → resume master). `#EXT-RANDOM` shuffles that playlist’s entries once when entered. No loop — playback stops when the master finishes.

## Public domain (`public-domain.m3u`)

Harkins-style classical lobby (Mozart-era + common PD staples). Prefer PD/CC0/CC-BY **recordings**.

| Id | Title | Expected file | Source / license |
|----|-------|---------------|------------------|
| pd-01 | Mozart — Eine kleine Nachtmusik, I. Allegro | `01-mozart-eine-kleine-nachtmusik-i.mp3` | Internet Archive classical upload (composition PD; recording treated as free reuse for lobby seed) |
| pd-02 | Mozart — Eine kleine Nachtmusik, II. Romanze | `02-mozart-eine-kleine-nachtmusik-ii.mp3` | same set as pd-01 |
| pd-03 | Mozart — Eine kleine Nachtmusik, III. Menuetto | `03-mozart-eine-kleine-nachtmusik-iii.mp3` | same set as pd-01 |
| pd-04 | Mozart — Eine kleine Nachtmusik, IV. Rondo | `04-mozart-eine-kleine-nachtmusik-iv.mp3` | same set as pd-01 |
| pd-05 | Mozart — Symphony No. 40, I. Molto allegro | `05-mozart-symphony-40-i.mp3` | [IA 78](https://archive.org/details/78_symphony-no-40-in-g-minor-k550_mozart-vienna-philharmonic-orchestra-wilhelm-furt_gbia7013241b) — George Blood / 78rpm |
| pd-06 | Mozart — Piano Concerto No. 21, II. Andante | `08-mozart-piano-concerto-21-ii.mp3` | [IA](https://archive.org/details/MozartPianoConcertoNo.212ndMvmtandaSalzburgMozarteum-dg) — Anda / Salzburg Mozarteum (composition PD; Folksoundomy upload, no explicit CC on item) |
| pd-07 | Mozart — Clarinet Concerto, II. Adagio | `09-mozart-clarinet-concerto-ii.mp3` | [IA](https://archive.org/details/WolfgangAmadeusMozartClarinetConcertoInAMajorK.622II.Adagio) — composition PD; Folksoundomy upload, no explicit CC on item |
| pd-08 | Mozart — Ave verum corpus, K. 618 | `10-mozart-ave-verum-corpus.mp3` | [IA 78](https://archive.org/details/78_ave-verum_c-warwick-evans-mozart-squire_gbia0085457a) — George Blood / 78rpm |
| pd-09 | Bach — Air on the G String | `11-bach-air-on-the-g-string.mp3` | [IA](https://archive.org/details/AirOnTheGStringviolincello) |
| pd-10 | Bach — Brandenburg Concerto No. 3, I | `12-bach-brandenburg-3-i.mp3` | [IA 78](https://archive.org/details/78_brandenburg-concerto-no-3-in-g-major_j-s-bach_gbia0479750b) — George Blood / 78rpm |
| pd-11 | Handel — Water Music, Alla Hornpipe | `13-handel-water-music-hornpipe.mp3` | [IA 78](https://archive.org/details/78_hornpipe_philharmonia-orchestra-of-hamburg-george-frederick-handel-hans-jrgen-walt_gbia0268936) — George Blood / 78rpm |

**Ingested:** 11 tracks. Removed: Figaro Overture, Magic Flute Overture, Messiah Hallelujah, Vivaldi Spring.

## Christmas (`christmas.m3u`)

Canonical target: **Mannheim Steamroller — Christmas Symphony II** (2013).

Bridge until that rip is available: overlapping tracks from *A Fresh Aire Christmas* + *Christmas Extraordinaire* in `~/Music`, plus Westwind Ensemble tribute covers for titles missing from those albums. Bunny path remains `lobby/christmas/` for now.

| # | Symphony II title | Bridge source (local) | Bunny file |
|---|-------------------|------------------------|------------|
| 1 | Carol of the Bells | Fresh Aire 10 | `01-carol-of-the-bells.mp3` |
| 2 | Veni Veni | Fresh Aire 03 | `02-veni-veni.mp3` |
| 3 | Away in a Manger | Extraordinaire 03 | `03-away-in-a-manger.mp3` |
| 4 | Joy to the World | Westwind Ensemble tribute 11 | `04-joy-to-the-world.mp3` |
| 5 | Christmas Lullaby | Fresh Aire 06 (*Still, Still, Still*) as lullaby stand-in | `05-christmas-lullaby.mp3` |
| 6 | Hallelujah | Extraordinaire 01 | `06-hallelujah.mp3` |
| 7 | Do You Hear What I Hear? | Extraordinaire 05 | `07-do-you-hear-what-i-hear.mp3` |
| 8 | Lo How a Rose E'er Blooming | Fresh Aire 07 | `08-lo-how-a-rose.mp3` |
| 9 | Traditions of Christmas | Fresh Aire 11 | `09-traditions-of-christmas.mp3` |
| 10 | Good King Wenceslas | Westwind Ensemble tribute 07 | `10-good-king-wenceslas.mp3` |
| 11 | We Three Kings | Westwind Ensemble tribute 09 | `11-we-three-kings.mp3` |
| 12 | Pat a Pan/Fum, Fum, Fum Medley | Extraordinaire 08 (Fum, Fum, Fum only) | `12-fum-fum-fum.mp3` |
| 13 | Auld Lang Syne | Extraordinaire 12 | `13-auld-lang-syne.mp3` |

**Bridge note:** private CD rips / tribute covers for lobby CDN only — replace with *Christmas Symphony II* when available. Not redistributed in git.

## SomaFM (`somafm.m3u`)

Public Icecast MP3 (128k). Primary mirror `ice2.somafm.com`.

| Station | Stream |
|---------|--------|
| Deep Space One | `…/deepspaceone-128-mp3` |
| Secret Agent | `…/secretagent-128-mp3` |
| Christmas Lounge | `…/christmas-128-mp3` |
| Illinois Street Lounge | `…/illstreet-128-mp3` |
| Groove Salad | `…/groovesalad-128-mp3` |
| Groove Salad 2 | `…/groovesalad2-128-mp3` |
| Groove Salad Classic | `…/gsclassic-128-mp3` |
| Suburbs of Goa | `…/suburbsofgoa-128-mp3` |

# IA and journeys
## Surfaces, not rooms
| Surface | Route example (proposed) | Room | SI context | Launcher |
|---|---|---|---|---|
| Lobby | `/` | #flashback | site | expanded |
| Movie discovered from ask | `/` | #flashback | movie(titleId) | expanded |
| Movie deep link | `/movie/:id` | #flashback | movie(titleId) | expanded initially |
| Auditorium | `/movie/:id` | #flashback | movie(titleId), retained | minimized |
| Fullscreen | same route | #flashback | retained, hidden | hidden |
| Universal entry | host's #web UI → Flashback | join #flashback once | site or linked title | expanded |

SI never joins another channel. On the lobby site context, show site stats, Now showing, watchers, activity; selecting a title or resolving an ask explicitly enters movie SI context without navigation. A direct movie route defaults to its own title SI. Back to lobby returns `/`, site context and the same scroll anchor/draft. During inline playback, opening chat preserves video state and the movie context; no simultaneous second player.

```mermaid
flowchart TD
  A[Flashback URL or universal Clevertree entry] --> B[Join #flashback once]
  B --> C[Expanded lobby / site SI]
  C --> D[Ask for a film]
  D --> E[Resolve title and edition]
  E -->|Ambiguous| F[Choose title in chat]
  F --> E
  E --> G[Movie info / movie SI]
  G --> H{Authorized and playable?}
  H -->|Yes| I[Play]
  H -->|Missing| J[Request]
  H -->|Unverified or unavailable| K[Explain / retry if transient]
  J --> L[Confirm request / receipt]
  L --> C
  I --> M{Own original?}
  M -->|No or cancel| G
  M -->|Affirm| N[Minimize chat / navigate movie]
  N --> O[Start inline player]
  O -->|Gesture blocked| P[Tap to start]
  P --> O
  O -->|Explicit fullscreen| Q[Fullscreen player; chat hidden]
  Q -->|Exit| O
  O -->|Open dock| R[Expanded chat / movie SI]
  R -->|Minimize| O
  O -->|Return to lobby| C
```

## Core numbered journey
1. First open: initialize preferences and one room connection; show site SI and message history. If disconnected, retain local draft, show reconnect and no fabricated live counts.
2. Ask: default composer “I'd like to watch …”. Starter chips populate the composer (do not send automatically). Accept movie-title mentions and ordinary chat; classify only intended asks. Resolve title/year and optional edition; if ambiguous ask for choice. Bot replies include movie facts first, then availability from server, then appropriate CTA. SI updates only for the local viewer's deliberate action/request, not every other person's message.
3. Available: a playable, authorized edition gets Play in chat and SI. Selecting Play opens ownership affirmation if not valid for that title/edition. Cancel stays in context; confirm authorizes request to prepare media, not legal rights. Disable double activation. If auth/rights changed, report and keep context.
4. Play: collapse chat launcher, route behind dock, reserve safe-area dock space, mount one player, start inline from user intent if browser permits; otherwise show a large Tap to start. Never request fullscreen automatically. Prevent a brief duplicate player on route transition. On failed route or media preparation, restore expanded movie context, keep draft, show Retry. On runtime stream error, retain inline error screen and dock; Retry or return to lobby.
5. Fullscreen: user selects explicit player control; hide dock; native/DOM fullscreen where supported, otherwise immersive in-page mode clearly labeled. Exit restores inline state, focus on fullscreen control, same playback position. Back/Esc must not exit app or room unexpectedly.
6. Missing: show Request, confirm edition/notes, enqueue one idempotent review request, show receipt. Duplicate requests show existing status. No upload/download links, no assurance of delivery. Rights-restricted title shows explanation; request review only if permitted, not an action to evade restrictions.
7. Finish: after genuine ended event (not seek-to-end), update session status; optionally show “Finished [title]” in lobby activity for opted-in users. Return to lobby or replay; no forced navigation. Selecting a watcher/event opens the movie SI locally; never changes chat channel or starts another person's movie.

## State machine / routing invariants
Chat: `expanded | minimized | hidden(fullscreen only)`; SI: `site | movie(titleId)`, with `idle/loading/ready/empty/error`; playback: `none | preparing | ready-to-start | playing | paused | buffering | ended | error`. Ownership: `unknown | affirmed | declined` keyed to viewer/title/edition/policyVersion; availability: `checking | playable | missing | restricted | unknown`. Network: `connecting | connected | reconnecting | offline`. Model them independently, not a combinatorial list of routes. Preserve chat draft, scroll anchor, connection and stable message IDs across transitions. Title changes cancel stale requests via contextId; last deliberate selection wins. Movie deep link never auto-plays. On reload restore route, expand chat, never silently resume audio; optionally offer Resume.

## Lobby activity and privacy
Site SI hierarchy: live status → aggregate watching/lobby counts → Now showing → Who's watching → Recent activity. Presence is opt-in per user, off or anonymous by default; name + title only with explicit consent. Never expose timestamps precise enough to infer behavior outside the service; show relative times, no progress or watch history on public list. Aggregate only counts allowed by privacy policy, suppress tiny cohorts if needed. Start event after actual playing; finish after verified ended; server idempotency on sessionId+eventType. Coalesce/retry; no chat message per heartbeat. Site activity lives in SI; optionally emit a quiet single system summary in the one room, not a flood. Reconnect refreshes snapshots and cursors, marks stale data explicitly. No claims of synchronized playback: watching together means concurrent viewers, not synced playhead.

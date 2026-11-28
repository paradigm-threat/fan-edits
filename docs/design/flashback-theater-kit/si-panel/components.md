# Structured Intelligence panel — component contracts
SI is a structured projection of site/movie context, not a second chat transcript. Desktop aside 352px; mobile sheet with summary in chat header. Context title and back/close remain stable. Render typed data and escaped user strings, no raw HTML or arbitrary CSS. All actions dispatch through shared orchestration so chat Play and SI Play are identical.

| Component | Hierarchy / fields | Interaction | Empty / loading / error |
|---|---|---|---|
| Site header | The lobby; connection label; updated timestamp if stale | Refresh on reconnect; settings | Connecting…; Offline — last updated…; no false live badge |
| Stat tiles | In lobby, watching now; optional playable titles count; labels after numbers | Counts are aggregate, not clickable unless meaningful | — while unknown, 0 only verified; skeleton with aria-busy; Couldn’t refresh |
| Now showing | title/year, edition, art optional, availability | Select opens movie SI; Play only for authorized playable edition | Nothing showing right now; skeleton 2 rows; Retry |
| Who's watching | opted-in names + title; anonymous aggregate; total | Select title locally; privacy settings | No shared viewing activity; unknown count —; error Retry |
| Recent activity | Started/Finished, title, relative time, optional opted-in name | Open title, no auto-play; bounded list | No recent activity; skeleton; activity temporarily unavailable |
| Movie header | Back to lobby context, title, year, duration, edit type | Return clears local selection, not room | Title unknown fallback; resolving; not found/choose again |
| Art | 16:9 abstract fallback; meaningful alt only if informative | Not a play trigger | Neutral branded frame; no broken img |
| Movie info | short synopsis, edition notes, creator/credits, source/provenance, captions/audio availability if known | Expand edition notes | Details not yet provided; skeleton; retry metadata independently |
| Availability label | icon + text: Available to play / Not currently available / Availability unknown / Not available for playback | No action on badge | Checking…; Couldn’t check availability; no color-only labels |
| Primary action | Play or Request, 48px high, full width | Play ownership gate, Request confirmation, same handler as chat | Disabled Checking… / Preparing… / Sending…; retry specific failed operation |
| Ownership | concise policy + unchecked confirmation for title/edition | Cancel or Confirm & play; trap/restore focus | Invalid/stale affirmation requires renewed check; no prechecked boxes |
| Request receipt | status Requested / In review / Closed; ID optional | View status; permitted cancellation if backend supports | Request not sent; Retry keeps note; duplicate existing status |
| Audience | Watching this film (or Watching with you only when actually playing); opted-in names, anonymous count | View privacy settings | No shared viewing activity; count unknown; Retry |
| Inline alert | brief actionable explanation near failed module | Retry, choose again, return to lobby | Non-blocking errors independent; critical rights failure blocks Play |

## Availability/action matrix
- `checking`: no Play/Request, announce once when settled.
- `playable`: Play if rights authorization and stream readiness are verified server-side; recheck on activation. Unknown ownership still allows opening gate, not playback.
- `missing`: Request if service accepts this kind of request; no speculative ETA or unauthorized links.
- `restricted`: no Play; review request only if explicitly permitted by policy; otherwise no action except Return.
- `unknown/error`: Retry or return; never treat error as missing.
- request already submitted: receipt and status instead of duplicated CTA.

## Data/interaction expectations
Stable keys titleId + editionId, source revision, timestamps, availability reasonCode, permission state, allowedActions, metadata provenance, watcher counts (nullable), opt-in audience entries (pseudonymous display name), activity summary (bounded/cursor), request id/status. Treat response payload as untrusted; server owns authorization, client derives presentation. Render numbers as locale-aware; unknown ≠ zero. Use a single accessible status announcement after state change; aria-busy while fetching, avoid announcing every skeleton or chat heartbeat. Avoid repeating the entire bot message in SI; SI supplies structured details and actions, chat supplies conversational summary. On mobile sticky action and safe area must not cover scroll content. For loading keep last stable title only if clearly marked stale and disable actions until revalidated.

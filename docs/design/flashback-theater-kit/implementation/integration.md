# Implementation handoff (proposed, verify against Clevertree)
## Ownership boundaries
- Host shell: resolve route, theme preference, safe-area and player lifecycle. At Flashback entry ensure #flashback; universal #web is entry only. Reuse a single connection and existing auth; do not create per-title channels.
- `CleverTreeRoom`: existing history, composer, message IDs, transport, moderation, connection. Inject starter prompts, trusted structured action payloads, and bot intent configuration through supported extension points.
- `ClevertreeChatLauncher`: expanded fullscreen dock by default, minimized dock on play, hidden only in fullscreen. Use existing controls rather than replacing chat. SI is existing presentation extension with site/movie renderers.
- Player: single instance, route/title/edition scoped, own playback state; use platform controls and explicit fullscreen. Never embed video in a chat message.
- Server: title resolver and provenance, authorization, readiness, affirmation policy, signed media preparation where applicable, request dedupe, opted-in presence and event aggregation. Client must not infer availability from public catalog existence. No rights bypass.

Pseudo-contract (illustrative names, not imports or verified API):
```ts
type MovieContext = { kind: 'movie'; titleId: string; editionId?: string };
type SIContext = { kind: 'site' } | MovieContext;
type Availability = 'checking' | 'playable' | 'missing' | 'restricted' | 'unknown';
type Intent = { kind: 'movieAsk'; text: string; contextId: string } | {kind: 'lobbyStats'};
type Action = { kind: 'play' | 'request' | 'details'; titleId: string; editionId?: string };
// Shared action dispatcher used by trusted bot actions and SI.
// 1. resolve/validate action; 2. recheck policy and readiness; 3. affirmation;
// 4. collapse launcher; 5. route + prepare single inline player; 6. attempt play;
// 7. show tap-to-start if platform denies autoplay. Never request fullscreen here.
```
Guard stale async responses using a context revision; cancel lookups on new intent, not chat transport. Deduplicate player starts and requests by idempotency key. Server-generated action identifiers bind to title and edition; sanitize markdown and display strings, disallow HTML, validate links. Use rate limiting for bot and requests, audit authorization separately, apply moderation and reporting. Avoid sending private prompts to public chat without clear user intent: composer sends to the room, as labeled; ownership, consent and request notes may be private service actions, never public chat by default. Preserve draft/scroll on route and SI swaps; avoid reconnect storms; restore site context on explicit lobby return. Request status and ownership affirmation are account/session-bound, not public events.

## Accessibility
Target WCAG 2.2 AA; use actual contrast and assistive technology testing. Text ≥4.5:1 normal, ≥3:1 large; controls/focus ≥3:1 against adjacent surfaces. Strong control border and focus tokens are distinct from decorative separators. All actions keyboard accessible, visible focus, meaningful label, stable tab order (header → messages → composer → SI; mobile sheet focus contained and restored). Chat history uses polite incremental announcement with pause/disable control; don't announce every presence heartbeat. Keep composer label, no color-only statuses, no hover-only actions. Reflow at 320 CSS px / 400% desktop zoom, font scaling to 200% mobile; horizontally scroll chips, not whole page. No scroll hijacking; when reading history, new messages show “New messages” affordance instead of jumping. Captions, transcripts if available, audio tracks, accessible native controls; captions must never be covered by dock. Support contrast/forced colors, reduced motion, system dark/light. Use safe areas, 44 CSS px/pt or 48dp hit targets. Keyboard back/Esc resolves topmost context. Test with VoiceOver, TalkBack, NVDA, external keyboard, switch access.

## Performance and resilience
- Design target: added channel theme + SVG <20KB compressed; no webfonts by default; no background video, textures, or autoplay previews. Lazy-load art with fixed aspect ratio, use 1–2x sized WebP/AVIF where appropriate, placeholder on error. Cache metadata but revalidate availability before play.
- Virtualize long histories with stable IDs and accessible reading order; batch presence updates (e.g. every 15–30s), bounded activity list (e.g. latest 10), no high-frequency UI updates from playhead. SI refresh independent from chat transport. Use server snapshots on reconnect.
- Delay loading media until affirmed Play; do not prefetch streams for site lists. Single player; adaptive bitrate if available; only emit session start on real play, finish on ended, pause/stop on lifecycle as applicable. Respect data saver, low-memory devices, background and visibility events. Avoid expensive backdrop blur on video.
- Target p75 LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 on representative mobile web; measure actual host, not claimed from this prototype. No unbounded posters/activity polling. Privacy: retention and aggregation set by policy, consent revocable, no public playback progress.

## Acceptance tests
1. Open via Flashback and universal entry; exactly one join for #flashback and zero title channels; site SI visible/accessible. 2. Available/missing/ambiguous/restricted/unknown asks yield correct info and actions. 3. Cancel ownership keeps expanded context; confirmation collapses and loads inline; no automatic fullscreen; blocked autoplay offers tap. 4. Fullscreen explicit and exit returns same playhead/dock; open dock preserves player and pauses by default; draft retained. 5. Request sends once, duplicates return status, errors preserve notes. 6. Deep link stays expanded and non-playing; no duplicate join/player on reload, rotation or resume. 7. Site stats/finish/watcher events reflect real sessions, opt-out respected, no false live count. 8. Light/dark/system preference stack applies only #flashback including portals; reject arbitrary CSS. 9. Mobile safe areas, IME, captions, 200% font, keyboard, screen readers, reduced motion and forced colors. 10. Offline, rights revoked, player error, auth expiry, server reconnect, denied fullscreen and interrupted audio all recover safely. 11. Verify platform store policy, permissions and media rights before release; no legacy sideloaded install prompts.

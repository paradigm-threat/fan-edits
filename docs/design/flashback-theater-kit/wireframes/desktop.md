# Desktop web — 1440 × 900 reference
Expanded launcher occupies viewport (or host-defined fullscreen dock), not a custom replacement chat. At ≥1024px, SI is 352px (clamp 320–400), chat fills remaining width; center message measure max 720px. Header 72px, composer 72–96px, footer not separately fixed. Main chat and SI scroll independently; composer and header remain visible. 24px column padding, 16px SI. At 768–1023 use mobile sheet behavior if chat measure <480px.

## D1 Lobby / site SI
```
┌──────────────────────────────────────────────────────────────────────────────┐
│ [mark] Flashback   #flashback • Live                 [Appearance] [Minimize]  │ 72
├──────────────────────────────────────────┬───────────────────────────────────┤
│                                          │ THE LOBBY                  Live   │
│   Come for the film.                     │  24 in lobby    8 watching       │
│   Stay for the conversation.             │ ─────────────────────────────── │
│   A shared lobby for personal edits.     │ Now showing            View all │
│                                          │ [art] The Glass Horizon   Play   │
│   TODAY                                  │ [art] Lantern City       Play   │
│   Morgan  Has anyone seen Lantern City?  │                                  │
│   Flashback  I can look up a title.       │ Who's watching                   │
│                                          │ ◉ Morgan · Lantern City          │
│   [I'd like to watch…] [Now showing]      │ 5 anonymous viewers              │
│   [Who's watching?]                      │ Recent activity                  │
│                                          │ Started · Lantern City · 2m      │
│                                          │ Finished · Glass Horizon · 8m   │
├──────────────────────────────────────────┤                                  │
│ [ I'd like to watch …              ] [↑] │                                  │
│ Everyone is in #flashback                │ [Presence settings]              │
└──────────────────────────────────────────┴───────────────────────────────────┘
```
## D2 Movie context, available
```
┌──────────────────────────────────────────┬───────────────────────────────────┐
│ [mark] Flashback / #flashback             │ [‹ Lobby]  Film                  │
│ You: I'd like to watch The Glass Horizon │ [abstract art 16:9]              │
│ Flashback · film info                    │ The Glass Horizon                │
│ The Glass Horizon (1984), 104 min.       │ 1984 • 104 min • Personal edit   │
│ An atmospheric science-fiction story.    │ ● Available to play              │
│ The restoration edit is available.       │ Restored color and audio.         │
│ [Play] [View details]                    │ [       Play       ]              │
│                                          │ Own the original before viewing. │
│                                          │ Watching this film · 3           │
│                                          │ ◉ Alex · 2 anonymous             │
│ [ composer                          ] ↑  │ Edition notes / credits          │
└──────────────────────────────────────────┴───────────────────────────────────┘
```
D3 Missing: same structure, “Not currently available”; replace Play with Request, no watcher count as zero unless verified, show “No playable edition yet.” D4 Restricted: “Not available for playback”; neutral explanation and optional permitted review action, no Play. D5 Resolving: preserve panel width; title/CTA skeleton and label “Looking up your film…”; CTA disabled. D6 Ambiguous: list title/year candidates in chat, SI retains last valid context until choice. D7 Error: “Couldn't check availability” + Retry, no Play or Request inferred. D8 Empty site: no films currently showing / no shared presence / no recent activity, each independent; offline stale counts explicitly labeled.

## D9 Ownership confirmation (dialog above expanded chat)
Centered 440px max, 24px padding; title “Before the film”; explicit original/title/edition, required unchecked checkbox, Cancel and Confirm & play. Confirm disabled until checked; Esc cancels, focus trapped and restored. If no authenticated session, resolve session using host's existing flow, return to same movie. Do not minimize prematurely.

## D10 Inline player + minimized dock
```
┌──────────────────────────────────────────────────────────────────────────────┐
│ [‹ Lobby] The Glass Horizon                Personal edit • Edition notes    │ 64
│                                                                              │
│         ┌──────────────────── 16:9 screen ────────────────────┐              │
│         │                                                     │              │
│         │                  VIDEO / CAPTIONS                   │              │
│         │                                                     │              │
│         ├─────────────────────────────────────────────────────┤              │
│         │ [⏯] 00:18 ━━━━━━━━━━━ 1:44:00   [CC] [Audio] [⛶]  │ 56           │
│         └─────────────────────────────────────────────────────┘              │
│           Title / edition attribution / Return to lobby                      │
│                                         ┌──────────────────────────────────┐ │
│                                         │ [mark] #flashback  [2] [Open ↑] │ │ 64
└─────────────────────────────────────────┴──────────────────────────────────┴─┘
```
Player centered max 1120px, fit available height with letterbox, never crop video. Dock bottom-right 24px inset, 320–400px width, 64px high; reserve 88px viewport space so controls never overlap. Unread count is accessible and capped 99+, no animated message toast over video. Open dock expands standard launcher and retains player/time; on expansion, pause by default (do not auto-resume); explicit user action resumes. Minimize while no player returns to a quiet lobby host with persistent dock and “Open lobby” control, not a catalog homepage. Player states: preparing spinner + cancel; tap-to-start fallback; playing/paused/buffering; error Retry/Return; ended Replay/Return, dock remains. D11 fullscreen: full viewport black, only native or accessible player controls, no chat or SI; Escape restores D10 at same playhead, including dock. D12 Request dialog: title/year, optional note, Cancel / Send request; pending and receipt in SI, duplicate returns existing receipt, network retry preserves note.

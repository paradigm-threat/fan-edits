# Mobile web — 390 × 844 CSS px reference
Viewport uses 100dvh with fallback; safe areas via env(safe-area-inset-*), zero where unsupported. Header 56px + top inset, composer min 64px + bottom inset; keyboard uses visual viewport / normal layout reflow, never hides send. One column; SI sheet is a presentation layer, not a different room. On narrow screens, header contains compact mark, #flashback, SI button and minimize. 16px gutters, 12px inner cards, 44px targets.

## M1 Expanded lobby / site SI closed (initial)
```
┌───────────────────────────────┐
│ ▣ #flashback ●   [Lobby info] │ 56
│ Come for the film.            │
│ Stay for the conversation.    │
│ [24 in lobby · 8 watching ↗]  │ opens site SI
│                               │
│ Morgan                        │
│ Anyone seen Lantern City?     │
│ Flashback                     │
│ Ask me for a movie.            │
│                               │
│ [I'd like to watch…] [Now…] → │ horizontal chip scroll
├───────────────────────────────┤
│ [I'd like to watch …     ] ↑  │ 64 + inset
└───────────────────────────────┘
```
Initial site SI has a visible summary and explicit button, no automatic modal at first open. M2 Site SI sheet: top 12px grab handle, header “The lobby” + Close, scrollable site modules in desktop order, max 85dvh / top safe area + 24px, full-height at very short screens. Focus inside modal, background inert, Close/Esc/back dismisses. No gesture-only dismissal.

## M3 Movie SI sheet (available)
```
┌───────────────────────────────┐
│ #flashback      [Film info]   │ dim behind
│ You: The Glass Horizon        │
│ Flashback: Available. [Play]  │ inline actions remain in chat
├───────────────────────────────┤
│ ─────   Film            [×]   │ sheet
│ [art 16:9, max h 132]         │
│ The Glass Horizon             │
│ 1984 · 104 min · Personal edit│
│ ● Available to play           │
│ Restored color and audio.      │
│ Watching with you · 3         │
│ Alex · 2 anonymous            │
│                               │
│ [           Play            ] │ sticky action / min 48
│ Own the original before play.  │ + safe inset
└───────────────────────────────┘
```
After a deliberate ask resolves, show inline result and a “Film info” button; do not automatically interrupt typing or screen reader. Tap title/card opens sheet. M4 Missing: sticky Request, notes and receipt states; M5 Restricted: explanatory text, no Play; M6 loading/error/ambiguous: same content rules as D5–D7, never fake availability. M7 Empty site: same module-level empty copy as desktop. M8 Ownership: replace sheet with focused dialog/full sheet (not stacked modals), required checkbox, confirm sticky, cancel returns to prior state. M9 Request: same sheet treatment; preserve note on error, close receipt back to chat.

## M10 Inline auditorium (portrait)
```
┌───────────────────────────────┐
│ [‹] The Glass Horizon         │ 56 + top inset
│                               │
│ ┌───────────────────────────┐ │
│ │       16:9 VIDEO          │ │ width - 24 = 366
│ │         captions          │ │ approx 206 high
│ └───────────────────────────┘ │
│ [⏯] [seek] [CC] [⛶]          │ 48–56 high
│ Personal edit · 104 min        │
│ [Edition notes]                │
│                               │
│                               │
│ [▣ #flashback  2   Open chat]  │ 56 + bottom inset
└───────────────────────────────┘
```
Dock fixed in bottom layout region, 12px sides, 56px height, reserve 80px + inset. Keep native captions unobscured. Landscape inline fits screen vertically with dock below or beside it if sufficient width; no forced rotation. Expanded chat retains player paused; minimize preserves time. Player statuses preparing/blocked/buffering/paused/ended/error as desktop; visible tap-to-start if autoplay blocked. M11 Fullscreen: explicit button; standard media controls only, dock hidden; if native fullscreen unavailable label “Immersive view” and keep exit control. On exit return to exact prior layout/state. Browser back closes sheet/ownership first, then returns from movie route to lobby; it must not create extra rooms or automatically play.

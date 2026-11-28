# Android shell — 412 × 915 dp reference
One Clevertree Chat activity/shell, one #flashback connection, no legacy sideloaded APK experience. Android 48dp targets; edge-to-edge with WindowInsets for status/nav/cutout/IME; no hardcoded system bar heights. 56dp header, 16dp gutters, 64dp composer, 56–64dp dock plus bottom inset.

```
A1 Lobby                A2 SI sheet                A3 Inline auditorium
┌──────────────────┐    ┌──────────────────┐       ┌──────────────────┐
│ status / cutout  │    │ status / cutout  │       │ status / cutout  │
│ ▣ #flashback  SI │    │ dimmed lobby     │       │ ← Film title     │
│ Welcome + stats  │    │ ┌─ Film / Lobby ┐│       │ ┌──────────────┐ │
│ shared messages  │    │ │ title / stats ││       │ │ 16:9 player  │ │
│ result [Play]    │    │ │ watchers      ││       │ └──────────────┘ │
│                  │    │ │ info/activity ││       │ ⏯ seek CC  ⛶   │
│ chips            │    │ │ [Play/Request]││       │ Edition notes    │
│ composer     ↑   │    │ └─ safe footer ─┘│       │ #flashback Open  │
│ navigation inset │    │ navigation inset │       │ navigation inset │
└──────────────────┘    └──────────────────┘       └──────────────────┘
```
A1–A3 mirror M1–M10, all core and exception states; SI modal bottom sheet with expanded detent and explicit close, no independent activity per title. Back priority: IME → dialog/sheet → fullscreen → expanded chat over player (minimize) → movie route (lobby) → host exit. Predictive back where supported, state remains intact. On rotation save titleId, sessionId, draft, scroll anchor, playhead; avoid player recreation or duplicate presence. A4 Fullscreen: explicit immersive media UI, respect system gestures and display cutouts, allow back/exit, no chat. Use shell-supported media engine (e.g. Media3 only if confirmed), native captions, audio focus, noisy-device handling, pause on background by default. Never request install unknown apps permission; migration routes users to approved new shell distribution after store policy review. TalkBack live region only for relevant result/status, not every message; font scaling 200% with scroll. Support both gesture and three-button navigation. No forced landscape.

# iOS shell — 393 × 852 pt reference
Use Clevertree Chat shell as root, same room, same SI states as mobile web. Native safe-area insets from device (not assumed 59/34 on every model); 44pt minimum actions, Dynamic Type, VoiceOver labels, reduce motion. Navigation bar 56pt content excluding top safe inset. No separate film tab/chat room. Existing native launcher and embedded player integration must be confirmed.

```
I1 Lobby                I2 SI site/movie           I3 Inline auditorium
┌──────────────────┐    ┌──────────────────┐       ┌──────────────────┐
│ system safe area │    │ system safe area │       │ system safe area │
│ ▣ #flashback  SI │    │ dimmed lobby     │       │ ‹ Film title     │
│ Welcome          │    │ ┌─ Film / Lobby ┐│       │ ┌──────────────┐ │
│ chat messages    │    │ │ title / stats ││       │ │ 16:9 player  │ │
│ result [Play]    │    │ │ watchers      ││       │ └──────────────┘ │
│                  │    │ │ info/activity ││       │ ⏯ seek CC  ⛶   │
│ chips            │    │ │ [Play/Request]││       │ Edition notes    │
│ composer     ↑   │    │ └─ safe footer ─┘│       │                  │
│ home indicator   │    │ home indicator   │       │ #flashback Open  │
└──────────────────┘    └──────────────────┘       └──────────────────┘
```
I1–I3 mirror M1–M10 including empty/loading/retry, ambiguity, missing/restricted, request pending/receipt, ownership checkbox and cancellation. SI is host-native sheet or equivalent with medium/large detents; large when Dynamic Type requires; close control always visible. Use one modal at a time. Keyboard inset via native keyboard layout guide or shell bridge, preserve draft and visible send. No synthetic extra bottom tab bar. Confirm ownership then collapse launcher and present inline AVPlayer/host player; `playsinline` where web view, do not assume autoplay across async boundaries. On interruptions/background pause audio unless an explicit supported policy says otherwise, refresh presence on foreground; do not automatically resume audio. I4 Fullscreen: explicit native fullscreen, hide chat and SI, landscape supported not forced, Done returns to I3. Picture-in-picture is later and must respect rights/platform policy; no chat overlay on native video. Back/dismiss gestures close sheet first and never leave room when dismissing movie. Native shell must expose accessible captions/audio selection, external keyboard support, and handle audio interruptions.

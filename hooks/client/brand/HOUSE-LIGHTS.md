# Brand direction — House Lights
## Positioning
A shared cinema for film enthusiasts, where discussion, restoration and personal creative interpretation belong together. **Flashback** is the public wordmark; **Repository** is the descriptor, retained in full lockups and institutional contexts. Product voice: warm usher, informed film club, never a download broker. Use “Now showing”, “In the lobby”, “Ask for a film”, “Return to lobby”, “Personal edit”, and “Original edition”. Avoid “unlock”, “free movies”, “grab”, “vault”, “leak” or legal guarantees.

Tagline: **Come for the film. Stay for the conversation.** Supporting copy: “A shared lobby for film lovers and personal edits. Own the original before watching; availability is subject to permission.”

## Four logo concepts (original vector exports)
| Concept | Construction (24-unit grid) | Rationale | Application |
|---|---|---|---|
| 01 House Lights (selected) | Rounded cinema aperture; two left perforations and a gold beam forming an F-like edge. Dark open screen, no play triangle. | A doorway, film edge and light cue in one sign; unmistakably theater-first. | Main lockup, app, dock, small favicon |
| 02 Frame / Forward | Two offset crop frames with a diagonal negative opening. | Editorial restoration and the next frame; more technical, less social. | Alternative compact brand |
| 03 Marquee | Three warm lights under a clean horizontal marquee, open doorway below. | Arrival and public gathering; strongest venue metaphor. | Alternative event/community mark |
| 04 Echo Reel | Two concentric partial rings with four cut apertures and central dot. | Memory and analog film, without a literal vintage reel. | Alternative preservation-led mark |

All four are distinct alternatives, not four subbrands. Use only House Lights in product UI. Mark geometry uses a 64×64 viewBox, minimum 24 CSS px for details, 16px simplified favicon; lockup clear space = 1/4 mark height, min width 180px. App artwork uses a 512 canvas; important artwork fits the central 60%, dark background extends edge-to-edge, no baked OS corner radius. iOS uses opaque icon; Android adaptive exports use independent foreground/background. Do not add another play triangle to the logo; Play is an action, not identity. Check trademark similarity before release.

## Color: theater, not ornament
| Role | Dark | Light |
|---|---|---|
| Lobby canvas | #121419 | #F7F4EE |
| Raised surface | #1B1E24 | #FFFFFF |
| SI / second surface | #23272E | #EEEAE1 |
| Text | #F4F0E8 | #20252C |
| Secondary text | #B9B7B0 | #555D66 |
| Accent / focus | #E7BC70 | #805014 |
| Primary button fill | #E7BC70 | #805014 |
| Primary button text | #21180C | #FFFFFF |
| Divider | #3B414B | #D6D0C4 |
| Strong control border | #777E89 | #7A746B |
| Available | #9ED7B2 | #28643F |
| Request / pending | #F0C987 | #805014 |
| Error | #FFB4B0 | #9B2928 |
| Auditorium | #090A0D | #090A0D |

Gold is an usher light: selected action, focus, logo, current tab. Not body text everywhere. Green indicates verified availability plus label; muted warm neutral indicates missing/request; red indicates actionable errors. Player stage stays dark even in light mode. No gold gradients except optional marketing art; no textures on interactive surfaces. See actual token values for complete palette.

## Type and layout
Use system font stack (system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif). Suggested future brand face: self-hosted Manrope or similar, after licensing and load-budget review. No fonts are bundled or fetched. Wordmark SVG text uses Arial fallback, editable; outline on final production export after choosing brand font. Wordmark letter spacing +0.5–1px. Display 32/38 desktop, 26/32 mobile; title 24/30; section 18/24; chat 15–16/24; metadata 13/18; labels 12/16 with sentence case. Avoid all-caps paragraphs. Numbers use tabular figures. Chat line length 52–72 chars; SI max text width 45 chars. Spacing 4/8/12/16/24/32/48; radii 10 controls, 14 cards, 18 dock; borders 1px; 2px focus + 2px offset. Minimum targets 44×44 CSS px (48dp Android; 44pt iOS).

## Motion: cue the lights
- Chat open/collapse: 180–220ms ease-out; opacity + 8px translation, never full-screen sweeping or flashing. Reserve dock space immediately; focus follows the destination only after state commit.
- SI context swap: 120ms fade; keep heading and action locations stable. Loading skeleton static or subtle opacity; no shimmering required.
- Enter auditorium: 180ms dim of backdrop, do not animate video scale. Playback begins when route/player is ready and gesture constraints allow. Fullscreen only by explicit control.
- Reduced motion: instant states; no animated counters, shimmer or animated presence. No sounds except the film itself by user action.

## Do / don't
Do: screen aperture, warm directional light, real labels, approachable chat, quiet dark stage, lawful discussion and original-edit attribution. Don't: velvet curtains, ticket-stub clutter, filmstrip tiled backgrounds, piracy symbolism, auto-playing previews, glowing neon, dashboard-first catalog, fake scarcity, chat overlays covering captions, rights claims based solely on ownership.

## Asset list
`assets/house-lights-mark.svg`, `wordmark-dark.svg`, `wordmark-light.svg`, `compact-mark.svg`, `favicon.svg`, `app-icon.svg`, `android-adaptive-foreground.svg`, `android-adaptive-background.svg`, `concept-frame-forward.svg`, `concept-marquee.svg`, `concept-echo-reel.svg`, `logo-sheet.svg`. Dark/light wordmarks contain editable text; compact mark is pure path geometry. Export 16/32/48 favicon PNGs, 180 Apple touch icon, 192/512 PWA, 1024 iOS opaque, Android adaptive XML wrappers/48–192dp legacy icons in actual platform build. SVGs are master assets, PNG raster derivatives included for the main app icon and favicon. No third-party logos or fonts.

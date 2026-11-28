# FLASHBACK / The shared theater
**Design kit v1.0 · 27 November 2026 · Design proposal, not a production build**

> Come for the film. Stay for the conversation.

Flashback becomes one shared cinema lobby, with a quiet, dedicated auditorium for each viewing session. The hero is the conversation, not a catalog grid. The gold of a film perforation becomes a modern luminous screen-edge mark. The rest is warm graphite, paper, and restrained light.

## Start here
1. Open `preview/standalone.html` in a browser (one self-contained file, no install or network needed). The split-source version is `preview/index.html`. Nine rendered examples are in `preview/screenshots/`. Use the demo toolbar to switch light/dark, platform and states. Try a starter ask, Play, the ownership confirmation, the dock and fullscreen. All names, titles, counts and events are fictional demo data; the player is a simulated screen, not a media stream. The fullscreen button changes the preview state, not the OS/browser fullscreen API.
2. Read `brand/brand-system.md` and open `brand/assets/logo-sheet.svg`. The selected concept is **House Lights**, not an existing Flashback logo.
3. Use `flows/architecture-and-journeys.md` as the behavior contract and `wireframes/` for implementation dimensions.
4. Map `tokens/flashback.css` into the host's existing approved variable registry. `tokens/manifest.json` is a proposed portable schema, not a verified Clevertree API. Do not load `preview/preview.css` as a channel theme; that is standalone demo CSS.
5. Implement `si-panel/components.md`, `chat-copy/scripts.md`, and `implementation/integration.md`, then follow `mvp-backlog.md`.

## Kit map
- `brand/`: four distinct SVG concepts, production-oriented primary/compact/app variants, usage, palette, typography, motion.
- `flows/`: IA, state transitions, entry and playback flows, event policy.
- `wireframes/`: desktop, mobile web, iOS, Android, all core and exception states.
- `si-panel/`: content hierarchy, actions, behavior, error/loading/empty contracts.
- `chat-copy/`: prompts, replies, ownership, requests, errors, privacy and moderation.
- `tokens/`: channel-specific allowlisted CSS variables and proposed registry manifest.
- `preview/`: interactive, dependency-free HTML/CSS/JS reference prototype.
- `implementation/`: integration mapping, accessibility, performance and QA checklist.
- `mvp-backlog.md`: sequenced delivery and acceptance criteria.

## Non-negotiables
Exactly one Flashback chat room: `#flashback`. `#web` is a universal entry surface, not a second Flashback room. A title is a local SI context and player route, never a room or IRC target. Clevertree's `CleverTreeRoom` and `ClevertreeChatLauncher` own chat and the fullscreen chat dock; the theater adds a host route, SI renderer, state orchestration and approved token values. No replacement messaging system, no arbitrary channel CSS. Open chat by default. Play collapses the launcher, then starts inline playback behind it; fullscreen is always an explicit subsequent action. Do not spawn a duplicate room on route changes or app resume.

## Scope and assumptions
This is an independent design kit based on the supplied architecture, not a patch to a checked-out codebase. The live Flashback and myproblem.app pages were not accessible during public review; the public Paradigm Threat page confirms Flashback's personal-edit framing and a distinction between now-showing and other catalog items (https://paradigmthreat.net/). Actual Clevertree props, theme registry, routes, auth, player and event APIs were not inspected; names beyond the user-supplied components/channel are illustrative. Confirm them before integrating. No actual media, real posters, user data, credentials or live backend calls are included.

The ownership affirmation expresses the site's policy; it is not a copyright license or proof of lawful distribution. Only expose Play for media the service is authorized to make available; rights-review and availability are separate gates. Do not promise that ownership alone establishes permission, fair use or First Amendment protection. Counsel should review the actual distribution and terms. The tone supports lawful creative expression, preservation and respectful discussion.

# Delivery priorities
## P0 — MVP (release gates)
| Workstream | Deliverable | Acceptance |
|---|---|---|
| Architecture | Existing launcher + single #flashback room, universal entry | Exactly one join, title contexts never rooms, chat expanded by default |
| Brand/theme | House Lights marks, approved light/dark token pack | No arbitrary CSS; host preference/contrast stack; old theme removed |
| Chat intent | Starter asks, title resolution, movie facts, availability | Correct available/missing/unknown/ambiguous/restricted paths |
| SI | Site stats, now showing, audience, recent activity; movie card | Stable local context, independent states, accessible sheet/aside |
| Viewing | Affirmation, authorized readiness, inline play, dock, fullscreen | No auto fullscreen; explicit play fallback; single player; rights gate server-side |
| Requests | Confirmation, dedupe, receipt, error recovery | No unauthorized links, no promised availability; notes preserved |
| Presence | Consent, aggregate counts, start/finish events | No public progress, no false live count, no duplicate events |
| Platform | Responsive web and Clevertree-based iOS/Android shells | Same experience, safe area/IME/back, no legacy APK prompts |
| Release quality | Rights and policy review, moderation, accessibility, performance, migration | Real-device QA, legal review, documented support path and rollback |

## P1 — immediately after MVP
Resume prompt and private continue-watching (explicit audio action); richer edition provenance and accessibility metadata; request status notifications (opt-in); aggregate daily activity; user preference for pause/continue when expanding chat (captions never obscured); richer title disambiguation; verified PWA/native deep links; privacy settings enhancements; public policy pages and creator credits. Migration notices for old APK users, app-store policy approval, redirect old paths to lobby/title context without duplicate rooms.

## P2 — later, only if justified
Optional watch-party synchronization within the same room (never per-film chat); editorial collections surfaced in site SI rather than replacing lobby; accessible picture-in-picture subject to rights/platform policies; richer presence aggregation; localization; curated screenings/events; typography upgrade after licensing/performance check. Never add arbitrary channel CSS, unauthorized playback paths, auto fullscreen, or a catalog-first default.

## Rollout / measurement
Feature flag on #flashback only, compare first-open → meaningful ask → resolved title → Play/Request → actual play. Measure abandonment at affirmation and autoplay fallback without weakening the gate. Track chat reconnects, duplicate requests, time to first frame, caption usage, error recovery, privacy opt-out, and mobile layout regressions; no public individual watch history. Roll back theme and presentation independently of room transport. Production launch requires verified rights, moderation, app-store and accessibility acceptance.

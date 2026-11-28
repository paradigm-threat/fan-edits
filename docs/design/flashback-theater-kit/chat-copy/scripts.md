# Chat UX writing
Default composer placeholder: **I'd like to watch …**. Accessible label: “Message #flashback”. Helper: “Ask for a movie, or talk with the lobby.” Placeholder is not the only label.

## Six starter asks (populate draft; never auto-send)
1. I'd like to watch …
2. Where can I find …?
3. What's showing tonight?
4. Who's watching right now?
5. Tell me about the edit of …
6. Can I request …?

First-open system welcome: “Welcome to Flashback. This is our shared movie lobby. Ask for a film or join the conversation. We celebrate personal edits and restoration; please own the original before watching.” Link to viewing policy and community guidelines. Empty history: “The lobby is quiet. Ask for a film to start the conversation.” Offline: “You're offline. Your draft is safe. Reconnect to send.” Loading history: “Opening the lobby…” Send failure: “Message not sent. Retry.” Moderation: “Keep discussion about films respectful. Don't post unauthorized download links or personal information.”

## Example conversations (fictional titles, illustrative only)
**Available**
You: I'd like to watch The Glass Horizon.
Flashback: “The Glass Horizon (1984) is an atmospheric science-fiction film, 104 minutes. A personal restoration edit is available to play here. Want to see it?” [Play] [Film info]
SI: title, edition, availability, audience, Play. Ownership: “Before the film” / “Please confirm you own a lawful copy of the original edition of The Glass Horizon. This is our viewing policy; it does not replace rights permissions.” Checkbox: “I own a lawful copy of the original.” [Cancel] [Confirm & play]. Declined: “No problem. You can still discuss the film in the lobby.”
Preparing: “Preparing the auditorium…” Blocked autoplay: “Your film is ready. Tap to start.” Runtime error: “The film couldn't load. Retry or return to the lobby.”

**Missing**
You: Where can I find Midnight Orchard?
Flashback: “Midnight Orchard (1992) is a mystery drama, 97 minutes. There isn't a playable edition in Flashback right now. Would you like to request a review?” [Request] [Film info]
Request: “Request Midnight Orchard” / “Tell us which edition you're interested in (optional). Requests are reviewed; availability isn't guaranteed.” [Cancel] [Send request]. Receipt: “Request received. We'll review whether an edition can be made available. You can continue chatting.” Duplicate: “A request for this edition already exists. Status: In review.” Failed: “Request not sent. Your note is still here. Try again.”

**Restricted / unknown**
Flashback: “I found the film information, but this edition isn't available for playback.” No unsupported claims about rights details. If transient: “I found the film, but couldn't check availability. Try again.” [Retry]. No false missing response.

**Ambiguous**
Flashback: “I found more than one film with that title. Which one did you mean?” [The Glass Horizon (1984)] [The Glass Horizon (2016)] [Something else]. If metadata unavailable: “I couldn't verify the film details. Can you share the year or director?”

**Presence & activity**
You: Who's watching right now?
Flashback: “There are 8 viewers watching, with 3 watching The Glass Horizon. People can choose whether to share their name and film.” [Open lobby info]. Counts only if actually available. No shared presence: “No one has shared viewing activity yet.” If user is actually playing: “Watching with you” means concurrent viewers, not synced playback. Activity rows: “Started · Lantern City · 2 min ago”; “Finished · The Glass Horizon · 8 min ago” (name only with opt-in). Finish screen: “That's the end. See you in the lobby?” [Return to lobby] [Replay]. No automatic posting of named activity by default.

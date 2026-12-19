# Feature: Room voice memos

Author: Vrishin. Date: 2026-11-15. Format version: 2.

*The author's text from "In one sentence" to the end, unchanged. This first section is the lead's (2026-12-19): the author's answers, and what was chosen where the spec leaves something open.*

## What was settled before it was built

The author's answers (2026-12-19, in the thread):

- **Locking the phone or switching apps keeps the memos a member has.** "Closes the app" in rule 9 means the app was shut or the page reloaded.
- **At a merge the ended room's memos are gone,** and a recording in progress is discarded with its sentence (rule 10).
- **Off unless it is switched on,** with a limit of 100 MB of audio for the whole server. `VOICE_NOTES=on` switches it on; `npm run dev:start` sets it, and a published server does not (`docs/DEPLOY.md`).
- **A browser plays memos and does not record them,** at first.

The lead's defaults, each open to the author:

- **The app put away while it records** stops the recording, which waits to be sent or discarded. Playing stops when the app is put away.
- **A memo that reached nobody for certain** (no answer before it was whole, the limit, a full server) waits, and can be sent again. One whose last answer never came is let go, and the member is told it may or may not have been sent.
- **A second press on a memo pauses it, and a third plays on from there.** Another memo pressed, or a recording started, sends it back to its start.
- **A press on a part of the waveform, while the memo plays or is paused, plays it on from that part** (Vrishin, 2026-12-19). On a memo that does neither, a press anywhere plays it from its start (the lead). A screen reader is offered play and pause only (the lead).
- **A press on a memo while recording does nothing,** so the microphone never hears the app.
- **The bytes one memo may have are 600,000,** which is 30 seconds at 128 kbit/s with room for the file around it. The app records at 32 kbit/s, about 120 KB for 30 seconds, and at the library's own preset, 128 kbit/s, only on a phone that refuses the first.
- **An upload may stay open for 60 seconds.** A member has at most one.
- **A memo counts for the limit of rule 7 when it is sent.** A recording discarded, or refused, does not.
- **A memo's line that reads as gone stays in the conversation** until the reader leaves the room, as the spec's "Reveals" says. A tab's kept conversation leaves memos out, so a reload loses them (case 8).
- **The old page at `/plain`** says a voice note came and does not play it.

Who may play a memo is held by the server: the members of its room as it was sent, less everyone who has left the room since. Anyone else is answered as if the memo did not exist. A member whose app was closed as it was sent, or who has reloaded, is kept from it by its id alone: 128 random bits, told once, to the phones connected then.

**What nobody can be protected from:** a voice is recognised from room to room, where a nickname is not. And the cuss filter reads words, so it does nothing to a memo.

## In one sentence

A member can send a voice memo as a message to the room they are currently in.

## Why it belongs in this app

A voice memo is shared with the members who are together in the sender’s current room, and follows that room’s conversation.

## Rules

1. A member who has a room can record a voice memo and send it to that room’s conversation.
2. A recording stops at the maximum length in Settings and waits for the member to send or discard it; it is never sent automatically.
3. Before sending, a member can cancel and discard a recording. They cannot listen to it before sending.
4. When sent, a memo appears as a separate message in the current room’s conversation. It is available only to members whose app was open in that room when it was sent, and only for as long as they stay in that conversation.
5. A member can tap to play any memo they can access, including one they sent, and can replay it while it remains available.
6. Each member can play only one memo at a time. If they tap a second memo, the current playback stops and the selected memo plays. Memos sent at the same time remain separate messages and are not queued automatically.
7. A member can send at most the number of memos in Settings during any rolling time window in Settings. A new recording cannot start if the member has already sent that many in the current window. If the limit is reached before a recording is sent, the app prevents sending and tells the member the limit has been reached.
8. A memo remains playable for the time in Settings after it is sent, or until its room ends or the server restarts, whichever comes first. When its playback time expires, its message line says the memo is gone.
9. A member who arrives after a memo was sent does not receive or see that earlier memo, including after a room merge. A member who closes or reloads the app, leaves the room, or is moved to another room loses access and does not regain it by returning. If they are playing a memo when they lose their room, playback stops.
10. If a member’s room changes before a recording is sent, the app discards the recording and tells them. A memo already sent stays with the room where it was sent and is not carried into another room.
12. A member with no room cannot record or send a voice memo.
13. If microphone access is unavailable, recording is unavailable but playback remains available.

## What a person can do, and what they are told

- Can do: Record, cancel, send, tap to play, and replay.
- Is told: When a recording is discarded because their room changed; when a recording stops at its maximum length; when they reach the sending limit; and when a memo has expired.

## Cases

1. Given Ana and Ben are in a room of 2, when Ana records a 30-second memo, then recording stops and waits for her to send or discard it; it is not sent automatically.
2. Given a room has 200 members, when Ana sends a 12-second memo, then it appears as one message for members whose app was open in that room at send time.
3. Given Ana has sent 4 memos during the previous 5 minutes, when she tries to start another recording, then the app tells her the limit is reached and does not start it. If she reaches the limit while recording, the app prevents her from sending that recording.
4. Given Ana cancels a 9-second recording before sending, when she cancels it, then no memo message appears in the room.
5. Given Ana and Ben send separate memos at the same time, when Cara receives both, then both appear as separate messages and Cara chooses which to play; neither plays automatically.
6. Given Cara is playing Ana’s memo when she taps Ben’s memo, then Ana’s memo stops and Ben’s memo plays.
7. Given Ana sends a memo and Dev’s app was closed at that time, when Dev opens the app in the same room, then the earlier memo is not shown or playable to Dev.
8. Given Ana receives a memo and then reloads the app, when she returns to the same room, then she cannot access that memo.
9. Given Ana receives a memo, leaves the room, and later returns, when she opens the room conversation, then she cannot access that earlier memo.
10. Given Ana records in a room with Ben, then Ben leaves and Carla joins, and existing room rules move Ana to a different room before she sends, when the room changes, then Ana’s recording is discarded and she is told it was discarded.
11. Given Ana is playing a memo when existing room rules move her to a different room, when her membership changes, then playback stops.
12. Given a memo was sent 15 minutes ago and its room is still active, when a member opens its message line, then the line says the memo is gone and it cannot be played.
13. Given Ana sends a memo and the room ends before its 15-minute playback period expires, when a former member tries to play it, then it is unavailable.
14. Given Ana has no room, when she tries to record a memo, then no recording can be sent.
15. Given Ana’s microphone access is unavailable, when she opens the voice memo actions, then recording is unavailable and she can still play a received memo.
16. Given a memo remains available in a room, when the server restarts, then the memo can no longer be played.

## Must not happen

- A memo must not play without the recipient tapping it.
- A memo must not be shown to a member who was not present in the room when it was sent, or who later leaves, reloads, or rejoins.
- A memo must not follow a member into a different room.
- A memo must not be sent automatically when recording stops at its maximum length.
- A memo must not remain playable after its time limit, its room ends, or the server restarts.

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| Maximum memo length | 30 seconds | Longest recording a member can send |
| Memos per member | 4 | Maximum sent memos in a rolling window |
| Memo send window | 5 minutes | Window used to limit each member’s sent memos |
| Memo playback period | 15 minutes | How long after sending a memo can be played |
| Playback start | Tap by recipient | Whether playback starts automatically or by user action |
| Replay | Allowed while the memo is available | Whether a recipient can play it again |
| Simultaneous playback per member | 1 memo | How many memos one member can hear at once |

## What it uses, keeps and reveals

- Uses: Room membership and the room conversation.
- Keeps: Memos in server memory only, until 15 minutes after sending, the room ends, or the server restarts, whichever comes first. A member’s access ends earlier if they close or reload the app, leave the room, or are moved to another room. Unsent recordings are discarded if canceled or if the member changes rooms.
- Reveals: A memo and its sender only to members whose app was open in the room when it was sent and who remain in that conversation; the message line remains for them after the audio expires and says the memo is gone.

## Limits check

Yes: the server must hold audio temporarily in memory for delivery and replay. The per-member send limit and playback period bound how much can be held. Audio is never written to a file or log and is lost when the server restarts. No AI, outside service, login, profile, push notification, or background activity is needed.

## Cut line

Rules 1–10, 12, and 13 are the smallest useful version; Rule 11, sender muting, is excluded and belongs to the shared member-reporting control.

## Demo

Use three real phones. Ana records a memo, sends it to Ben and Cara, and Ben taps to play it. Have Ana reach the sending limit, then move her to another room while recording and show that recording discarded.

## Not in this spec

- Live calls or walkie-talkie transmission.
- Automatic playback or automatic playback queues.
- Sender muting, which belongs to the shared member-reporting control.
- Voice memo access for members whose app was closed at send time or who later reload, leave, or rejoin.
- Playback after the memo expires, its room ends, or the server restarts.

## Open questions

None. The server-memory limit, recipient access, and retention limits are set above.

## Depends on

Current room membership, room conversation messages, and the member name shown with messages.

## Hand-in checklist

1. It is not on the brief’s list of what is built or being built. Yes; voice memos are not listed.
2. The one sentence covers the whole feature, and it is one feature. Yes.
3. Every rule can be checked without judgement, and every number a rule uses is in Settings. Yes.
4. Nothing about screens, layout, colours, wording or technology. Yes.
5. Every case has real values and one result a test can check, and the cases cover a room of 2, a large room, the room changing in the middle, and a person with no room. Yes.
6. It does not change who ends up in which room, and it tells nobody how far away or which way another person is. Yes.
7. It needs nothing from the “cannot do today” list, and no AI or outside service. Yes; audio is held in memory only under the stated limits.
8. The cut line leaves something out. Yes; sender muting is left to the shared member-reporting control.
9. Every guess is marked, and the ones that were mine to decide are decided. Yes; there are no guesses.

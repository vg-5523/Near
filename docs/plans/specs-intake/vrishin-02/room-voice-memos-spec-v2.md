# Feature: Room voice memos

Author: Vrishin. Date: 2026-11-14. Format version: 2.

## In one sentence

A member can send a voice memo as a message to the room they are currently in.

## Why it belongs in this app

A voice memo is shared with the members who are together in the sender’s current room, and follows that room’s conversation.

## Rules

1. A member who has a room can record a voice memo and send it to that room’s conversation.
2. A voice memo cannot exceed the maximum length in Settings. When it reaches that limit, recording stops and the memo is sent automatically.
3. Before it is sent, a member can cancel and discard a recording. They cannot listen to it before sending.
4. When sent, a memo appears as a separate message in the current room’s conversation and is available to the members in that room at that time.
5. A member can tap to play any available memo in their room, including a memo they sent, and can replay it while it remains available.
6. Each member can play only one memo at a time. If they tap a second memo, the current playback stops and the selected memo plays. Memos sent at the same time remain separate messages and are not queued automatically.
7. A memo remains available until its room ends or the server restarts. It is then discarded.
8. A member who arrives in a room after a memo was sent does not receive or see that earlier memo, including after a room merge.
9. If a member’s room changes before a recording is sent, the app discards the recording and tells them. A memo already sent stays with the room where it was sent and is not carried into another room.
10. If a member loses their room while playing a memo, playback stops.
11. If a member locally mutes another member, that sender’s memo and its message cue are hidden from the muting member only. If they unmute that sender while the memo remains available, the memo and cue reappear.
12. A member with no room cannot record or send a voice memo.
13. If microphone access is unavailable, recording and playback are both disabled.

## What a person can do, and what they are told

- Can do: Record, cancel, send, tap to play, replay, and locally mute a member.
- Is told: When a recording is discarded because their room changed; when a memo is sent automatically at the maximum length.

## Cases

1. Given Ana and Ben are in a room of 2, when Ana sends an 18-second memo, then it appears as a room message and Ben can tap to play and replay it.
2. Given a room has 200 members, when Ana sends a 12-second memo, then it appears as one message for the members in that room at send time.
3. Given Ana records for 30 seconds, when the maximum length is reached, then the memo is sent automatically.
4. Given Ana records a 9-second memo and taps cancel before the limit, when the recording is canceled, then no memo message appears in the room.
5. Given Ana and Ben send separate memos at the same time, when Cara receives both, then both appear as separate messages and Cara chooses which to play; neither plays automatically.
6. Given Cara is playing Ana’s memo when she taps Ben’s memo, then Ana’s memo stops and Ben’s memo plays.
7. Given Ana sends a memo and Dev joins the room afterward, when Dev opens the room conversation, then the earlier memo is not shown or playable to Dev.
8. Given Ana records in a room with Ben, then Ben leaves and Carla joins, and existing room rules move Ana to a different room before she sends, when the room changes, then Ana’s recording is discarded and she is told it was discarded.
9. Given Ana has sent a memo and is later moved to another room, when she opens the new room conversation, then the old memo is not carried into it.
10. Given Ben is playing Ana’s memo when he loses his room, when his membership changes, then playback stops.
11. Given Ben mutes Ana after she sends a memo, when Ben views the room conversation, then Ana’s memo and its cue are hidden for Ben while other members can still see it; if Ben unmutes Ana before the memo expires, both reappear for him.
12. Given Ana has no room, when she tries to record a memo, then recording is unavailable and no memo is sent.
13. Given Ana’s microphone access is unavailable, when she opens the voice memo actions, then both recording and playback are disabled.
14. Given a memo is available in a room, when that room ends or the server restarts, then the memo can no longer be played.

## Must not happen

- A memo must not play without the recipient tapping it.
- A memo must not be shown to a member who arrives after it was sent.
- A memo must not follow a member into a different room.
- Muting a member must not hide their memo from other members.
- A memo must not remain available after its room ends or the server restarts.

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| Maximum memo length | 30 seconds | Longest recording a member can send |
| Memo availability | Until the room ends or the server restarts | How long sent audio remains playable |
| Playback start | Tap by recipient | Whether playback starts automatically or by user action |
| Replay | Allowed while the memo is available | Whether a recipient can play it again |
| Simultaneous playback per member | 1 memo | How many memos one member can hear at once |

## What it uses, keeps and reveals

- Uses: Room membership and the room conversation.
- Keeps: Sent audio and its message cue until the room ends or the server restarts; an unsent recording is discarded if canceled or if its member changes rooms.
- Reveals: The memo and its sender to members who were in the room when it was sent, except members who have locally muted that sender.

## Limits check

Yes: the server must hold audio temporarily for delivery and replay while the room exists. It is discarded when the room ends or the server restarts. This is not permanent storage and needs no AI or outside service, but the current server does not keep audio messages.

## Cut line

Rules 1–10, 12, and 13 are the smallest useful version. Local muting (Rule 11) can follow.

## Demo

Use three real phones. Ana sends a memo to Ben and Cara; Ben taps and replays it, Cara mutes Ana, then Ana changes rooms while recording another memo and sees that recording discarded.

## Not in this spec

- Live calls or walkie-talkie transmission.
- Automatic playback or automatic playback queues.
- Voice memo history for members who arrive later.
- Playback after the room ends or the server restarts.

## Open questions

- Can the current server hold audio temporarily for delivery and replay? Lean: keep it only until the room ends or the server restarts; no permanent history.

## Depends on

Current room membership, room conversation messages, and the member name shown with messages.

## Hand-in checklist

1. It is not on the brief’s list of what is built or being built. Yes; voice memos are not listed.
2. The one sentence covers the whole feature, and it is one feature. Yes.
3. Every rule can be checked without judgement, and every number a rule uses is in Settings. Yes.
4. Nothing about screens, layout, colours, wording or technology. Yes.
5. Every case has real values and one result a test can check, and the cases cover a room of 2, a large room, the room changing in the middle, and a person with no room. Yes.
6. It does not change who ends up in which room, and it tells nobody how far away or which way another person is. Yes.
7. It needs nothing from the “cannot do today” list, and no AI or outside service. Yes; it needs temporary room-scoped audio retention but no permanent storage.
8. The cut line leaves something out. Yes.
9. Every guess is marked, and the ones that were mine to decide are decided. Yes; there are no guesses.

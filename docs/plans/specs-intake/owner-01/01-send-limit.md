# Feature: Send limit

**Its least version is being built. The corrected spec is `docs/specs/007-send-limit.md` on the builder's branch; this file is the first draft, kept as it was read by reviewer A.** (The lead, 2026-11-14.)

Author: the lead, for the owner. Date: 2026-11-14. Format version: 2.

The owner chose this for a spec on 2026-11-14 and said no more. It was put to them as: "Today nothing limits it, so one person can flood a room." Every rule and number here is the lead's default, open to the owner.

## In one sentence

A member can have only so many messages delivered in a short time, and one more is refused with the wait.

## Why it belongs in this app

A room is whoever is near, up to 200 people nobody chose, and nobody can leave it for another channel. Reporting, as Ethan specifies it, mutes a member after three reports, which a room of 2 or 3 can never reach. This stops a flood first, in any room.

## Rules

1. When a member has had `SEND_LIMIT` messages delivered less than `SEND_WINDOW` ago, their next message is refused as "too fast" and delivered to nobody.
2. The refusal goes to the sender only.
3. It says how many whole seconds, rounded up, until a message of theirs would be delivered.
4. Only delivered messages count. A refused one does not, whatever the reason.
5. A message that would be refused for another reason (no room, wrong room, empty, too long) is refused for that reason.
6. The count is the person's: it carries on when their room changes, and nobody else's sending touches it.
7. A refused message is never sent again by itself. Its sender sees it as not sent, with the reason, like any refused message.

## What a person can do, and what they are told

- Can do: send again once the wait is over.
- Is told: that the message was not sent because they are sending too fast, and how many seconds to wait. Nobody else is told anything.

## Cases

`SEND_LIMIT` is 10 and `SEND_WINDOW` 30 seconds.

1. Ana, in a room of 12, sends one message a second from 12:00:00 to 12:00:09: all 10 are delivered. Her message at 12:00:12 is refused as too fast with a wait of 18 seconds, and the other 11 receive nothing.
2. After case 1, her message at 12:00:31 is delivered.
3. A room of 2: Ana is refused at 12:00:12. Ben's message at 12:00:13 is delivered.
4. A room of 200: every member sends one message in the same second. All 200 are delivered.
5. The room changes: Ana has 10 delivered by 12:00:09 and is moved into another room at 12:00:15. Her message there at 12:00:20 is refused with a wait of 10 seconds.
6. No room: Cy sends 15 times in 5 seconds. Each is refused because he has no room, as today, and none as too fast.
7. Ana sends 9 messages, then 5 of 501 characters, then 1 more, within 10 seconds. The 9 and the last are delivered; the 5 are refused as too long.
8. Ana has 9 delivered, and two more of hers reach the server in the same instant. The first to arrive is delivered and the second refused.
9. After case 1, Ana presses Send 20 more times by 12:00:20. Each is refused, and the wait told at 12:00:20 is 10 seconds.

## Must not happen

- A member refused because of what other members sent.
- A refused message delivered later without the person sending it again.
- A message dropped with no reason told.
- A wait that grows because the person kept trying.

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| `SEND_LIMIT` | 10 messages (guess) | The most messages of one member delivered within `SEND_WINDOW` |
| `SEND_WINDOW` | 30 seconds (guess) | The time over which they are counted |

## What it uses, keeps and reveals

- Uses: messages, and of those only when each of a member's own was delivered.
- Keeps: for each person, the times of their last `SEND_LIMIT` delivered messages, for `SEND_WINDOW`. Gone at a restart.
- Reveals: nothing. Other members are not told that someone was refused.

## Limits check

No.

## Where it meets the decisions

(Added to the template: the lead's brief asked for it.)

- Reporting is the vote plus a block one person applies alone (the owner, 2026-11-14): this needs neither and acts first, in a room of 2 as in a room of 200.
- A person stopped by a limit is told which limit and for how long: Ethan's rule for his own features (2026-11-14), taken here as the lead's default.
- A message made only of spaces is sent (the lead's default, which the owner let stand, 2026-11-14): so it counts.
- An account is the identity the phone has, and one person can make several (accepted by the owner, 2026-11-14): three browser tabs are three limits. Not cured here.
- Nothing spans two rooms, and nothing needs an account, points or a paid service.

## Cut line

Rules 1, 2, 4, 5, 6 and 7. It leaves out rule 3: the person is told "too fast" without the seconds.

## Demo

Two phones in one room. On one, send 11 short messages as fast as you can: the other shows 10, and the first shows the eleventh as not sent, with the seconds to wait. About 30 seconds.

## Not in this spec

- Slowing a whole room when it floods: Ethan's Crowd pulse asks for that as a spec of its own.
- Limits on other things a member sends: a shout has its own wait, a poll its own count, and voice memos will need a ceiling.
- Repeated or identical messages.
- One person using several identities.

## Open questions

None is the owner's alone.

- The numbers are guesses: 10 in 30 seconds allows a burst of short lines and holds a steady sender to one every 3 seconds. Lean: tune at the first trial with people.
- Whether a refused attempt should count, so that hammering costs something. Lean no: the wait can then be told exactly.

## Depends on

Rooms and messages (built). As the app stands, nothing outside the message rules can stop a message, and a feature that follows rooms hears of one only after it is delivered: so this is one more refusal in spec 002's list.

## Hand-in checklist

1. Not built or being built: yes. The record says "Nothing limits how often a person may send."
2. One sentence, one feature: yes.
3. Every rule checkable, every number in Settings: yes.
4. No screens or technology: yes.
5. Cases cover a room of 2 (3), a large room (4), the room changing (5), no room (6): yes.
6. Doesn't change rooms or tell a distance: yes.
7. Nothing from "cannot do today": yes.
8. Cut line leaves something out: yes.
9. Guesses marked, and the lead's decided: yes.

Read for it: `docs/specs/002-core-loop.md` (rules 11 to 14); `docs/zones/rooms.md`; `apps/server/src/rooms/messageRefusal.ts` and `packages/shared/src/protocol/messages.ts` (today's refusals and their order); `apps/server/src/featureRooms.ts` (what a feature hears of a message); the note on floods in `docs/plans/specs-intake/ethan-01/review-d-safety.md`.

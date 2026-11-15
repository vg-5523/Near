# Feature: Send limit

Author: the lead, for the owner. Date: 2026-11-14. Format version: 2.

The owner chose this for a spec on 2026-11-14 and said no more. It was put to them as: "Today nothing limits it, so one person can flood a room." Every rule and number here is the lead's default, open to the owner.

*Revised 2026-11-14 from the intake review (`C:\Users\leofo\plans\proximity-chat\specs-intake\owner-01\review-a-send-limit-room-names.md`, "01 Send limit") and the lead's answers to its two questions. A line with no note after it is the lead's original text. A note in brackets after a line says whose the change is. This file is what gets built.*

**What is built:** rules 1, 2 and 4 to 7, the cut line. A refusal says "too fast" and no number. Rule 3 is not built (see the rule).

## In one sentence

A member can have only so many messages delivered in a short time, and one more is refused as too fast.

## Why it belongs in this app

A room is whoever is near, up to 200 people nobody chose, and nobody can leave it for another channel. Reporting, as Ethan specifies it, mutes a member after three reports, which a room of 2 or 3 can never reach.

This caps a flood, in any room; it does not end one. Ten in 30 seconds, sustained, is 20 messages a minute, and that is the intended ceiling for the hackathon. What ends one person hounding another is the block a person applies alone, decided and not built. *[The reviewer's finding; the lead's answer to question 2, 2026-11-14.]*

## Rules

1. When a member has had `SEND_LIMIT` messages delivered less than `SEND_WINDOW` ago, their next message is refused as "too fast" and delivered to nobody.
2. The refusal goes to the sender only.
3. It says how many whole seconds, rounded up, until a message of theirs would be delivered. The number told stays as it was at the refusal and does not count down. *[The lead's answer to question 1, 2026-11-14.]* **Not built in this change:** a refusal carries a code and nothing else today, and the way a refusal tells a number is still to be designed. It waited for the change to merges, which rewrote the app's message log and has now landed. *[The lead, 2026-11-14; the builder, 2026-11-14, as that change landed.]*
4. Only delivered messages count. A refused one does not, whatever the reason.
5. A message that would be refused for another reason (no room, wrong room, empty, too long) is refused for that reason.
6. The count is the person's: it carries on when their room changes, and nobody else's sending touches it. It belongs to a person, not to a room, which is the lead's reading of the owner's rule that an activity lives in one room (`docs/DECISIONS.md`, "An activity cannot span more than one room"). *[The reviewer's finding; the lead's reading, 2026-11-14.]*
7. A refused message is never sent again by itself. Its sender sees it as not sent, with the reason, like any refused message.

## What a person can do, and what they are told

- Can do: send again once the wait is over.
- Is told: that the message was not sent because they are sending too fast. Nobody else is told anything. How many seconds to wait waits for rule 3. *[The lead, 2026-11-14.]*

## Cases

`SEND_LIMIT` is 10 and `SEND_WINDOW` 30 seconds. The wait each case gives is rule 3's, and is not built. *[The lead, 2026-11-14.]*

1. Ana, in a room of 12, sends one message a second from 12:00:00 to 12:00:09: all 10 are delivered. Her message at 12:00:12 is refused as too fast with a wait of 18 seconds, and the other 11 receive nothing.
2. After case 1, her message at 12:00:31 is delivered.
3. A room of 2: Ana is refused at 12:00:12. Ben's message at 12:00:13 is delivered.
4. A room of 200: every member sends one message in the same second. All 200 are delivered.
5. The room changes: Ana has 10 delivered, one a second from 12:00:00 to 12:00:09 as in case 1, and is moved into another room at 12:00:15. Her message there at 12:00:20 is refused with a wait of 10 seconds. *[The reviewer's finding, 2026-11-14.]*
6. No room: Cy sends 15 times in 5 seconds. Each is refused because he has no room, as today, and none as too fast.
7. Ana sends 9 messages, then 5 of 501 characters, then 1 more, within 10 seconds. The 9 and the last are delivered; the 5 are refused as too long.
8. Ana has 9 delivered, and two more of hers reach the server in the same instant. The first to arrive is delivered and the second refused.
9. After case 1, Ana presses Send 20 more times by 12:00:20. Each is refused, and the wait told at 12:00:20 is 10 seconds.
10. The order of the checks: after case 1, at 12:00:12, a message of 501 characters is refused as too long, and one carrying another room's id as the wrong room. *[The reviewer's finding, 2026-11-14.]*
11. The boundary: after case 1, her message at exactly 12:00:30, 30 seconds after her first, is delivered, since that first was delivered not less than `SEND_WINDOW` ago. *[The reviewer's finding, 2026-11-14.]*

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

The server refuses to start outside these bounds: `SEND_LIMIT` a whole number from 1 to 1,000 (the most times it keeps for one person); `SEND_WINDOW` a whole number of milliseconds from 1 to one hour. The lower bounds make the rule mean something; the 1,000 and the hour are the builder's defaults, 2026-11-14, which nobody decided: each bounds how much the server keeps for each person who sends. *[The builder, 2026-11-14, from the re-check.]*

## What it uses, keeps and reveals

- Uses: messages, and of those only when each of a member's own was delivered.
- Keeps: for each person, the times of their last `SEND_LIMIT` delivered messages, until their newest is `SEND_WINDOW` old, and then nothing (dropped at their next check or the next tick). So a person who sends one message just under `SEND_WINDOW` apart keeps times up to about `SEND_LIMIT` windows old, which the rule never reads past the window. Gone at a restart. *[The reviewer's finding, 2026-11-14.]*
- Reveals: nothing. Other members are not told that someone was refused.

## Limits check

No.

## Where it meets the decisions

(Added to the template: the lead's brief asked for it.)

- Reporting is the vote plus a block one person applies alone (the owner, 2026-11-14): this needs neither and acts first, in a room of 2 as in a room of 200.
- A person stopped by a limit is told which limit and for how long: Ethan's proposal for his own features (2026-11-14), not a decision, taken here as the lead's default. *[The reviewer's finding, 2026-11-14.]*
- A message made only of spaces is sent (the lead's default, which the owner let stand, 2026-11-14): so it counts.
- An account is the identity the phone has, and one person can make several (accepted by the owner, 2026-11-14): three browser tabs opened with three different identities are three limits. Plain tabs share one stored identity, and the second replaces the first. Not cured here. *[The reviewer's finding, 2026-11-14.]*
- Nothing here needs an account, points or a paid service. The count follows a person across rooms (rule 6), which the lead reads as allowed by the owner's rule that an activity lives in one room. *[The reviewer's finding, 2026-11-14.]*

## Accepted for now

- One person with several identities has a limit for each. *[The lead, 2026-11-14.]*
- A member can still open and close polls in a loop, with no pause. Opening and closing a poll is not a message and is not counted: Room polls (`docs/specs/005-room-polls.md`) has its own requests, which never pass through the message check. So each round still makes every phone in the room receive three sends (the new poll, the final count, the poll gone), and spec 005 sets no limit on it. Likewise a vote neither counts toward this limit nor is refused by it. *[The lead, 2026-11-14, from the reviewer's finding; read against spec 005 as it landed.]*
- The refusal says "send it again", but the refused text has already left the writing place, so the person types it again or copies the refused line. The new look's way to try a failed line again is the cure. *[The lead, 2026-11-14.]*
- An honest fast typist can be refused: ten short lines in 30 seconds is a burst some people send. The numbers are tuned at the first trial with people. *[The reviewer's finding, 2026-11-14.]*

## Cut line

Rules 1, 2, 4, 5, 6 and 7. It leaves out rule 3: the person is told "too fast" without the seconds.

## Demo

Two phones in one room. On one, send 11 short messages as fast as you can: the other shows 10, and the first shows the eleventh as not sent, too fast. About 30 seconds later the next one is delivered. *[The lead, 2026-11-14, for the cut line.]*

## Not in this spec

- Slowing a whole room when it floods: Ethan's Crowd pulse asks for that as a spec of its own.
- Limits on other things a member sends: a shout has its own wait, a poll its own count, and voice memos will need a ceiling.
- Repeated or identical messages.
- One person using several identities.
- A second, longer window. *[The lead's answer to question 2, 2026-11-14.]*

## Open questions

None is the owner's alone.

- The numbers are guesses: 10 in 30 seconds allows a burst of short lines and holds a steady sender to one every 3 seconds. Lean: tune at the first trial with people.
- Whether a refused attempt should count, so that hammering costs something. Lean no: the wait can then be told exactly.

## Depends on

Rooms and messages (built). As the app stands, nothing outside the message rules can stop a message, and a feature that follows rooms hears of one only after it is delivered: so this is one more refusal in spec 002's list. Rule 3 waited for the change to merges, which rewrote the app's message log and has now landed. *[The reviewer's finding, 2026-11-14; the builder, 2026-11-14, as that change landed.]*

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

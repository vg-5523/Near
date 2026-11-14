## What is built

Written by the builder, 2026-11-14, from the lead's brief. Vrishin's spec follows it below, exactly as he handed it in.

**Built:** rules 1, 2, 6, 7 and 8, as the room's size.

- Every room state a member is sent, the answer to a report and every push alike, carries `reachM`: how far their room reaches from where they stand, in metres. The app shows it on the line that counts the room's members, framed as the room's size and not as anyone's distance: "In a room of 12 that reaches about 150 m from you, since …". At the cap it says "1 km or more". A user with no room, and a member alone in their room, are told no number, and the line says nothing about size.
- The number is worked out by the server, for each reader on their own: the largest distance from the reader's position to the centre of the grid square each other member's position falls in, rounded up to the next whole multiple of the step, never less than one step and never more than the cap. Another member's position is never measured to, only the centre of its square, so no phone, or set of phones working together, can learn from the number where another member is more finely than one square. What is left, and accepted: when a member's square changes, an observer learns they were near a square's edge at that moment.
- The member count is the room's member list, which spec 002 already sends (rule 1).
- There is no welcome message and no new push. The number rides on the room states a phone already receives, the one pushed when a member's nickname changes (`docs/specs/004-room-names.md`) included, which carries the last calculation's number like the others; so a member whose room changes is told the new room's number in the state that names the new room (rule 7), and one whose room's members change is told the new number in that push (rule 6).

**What is accepted:**

- A member standing at the edge of a square whose reported position wobbles across it flips between two squares for as long as they stand there, and that places them within the wobble of the edge. A rule with memory, which kept a member in their square until they had moved well past its edge, would remove it; it is not built.
- Who is in a room is still worked out from true positions, and changes at exact distances. That belongs to spec 002's core, and is with the owner.
- The number is rough. Measured to a square's centre, it can be under the true distance to the farthest member by up to about 70 m (half a square's diagonal), and over it by about that plus one step.

**How fresh the number is:** it is the last calculation's. It trails a member's own movement by up to two report intervals and a tick. An away member counts, and their position can be as old as `ACTIVE_WINDOW`. A member who has walked off counts, from where they now are, until their hold ends. When another member moves within the room and nobody's membership or liveness changes, nobody is pushed: the reader learns the new number in the answer to their next report.

**Not built:** rules 3, 4 and 5, the summary of unread messages, and cases 3, 4 and 7, which test it. The owner dropped it (2026-11-14): it needs an AI service and kept messages, and messages are not kept.

**Not tested:** case 2's room of 200 is tested on the server's room view and on the pure function, with no sockets. 200 phones through the server were not tested.

**Defaults** (the lead's, 2026-11-14, each open to the owner and to Vrishin):

- The number is the farthest member's square centre from the reader, rounded up to the next 50 m (`REACH_STEP_M`), never less than 50 m.
- The grid's squares are 100 m on a side (`PRIVACY_CELL_M`).
- The largest number told is 1,000 m, shown as "1 km or more". It is `REACH_CAP_M`, a constant of the protocol shared by the server and the app, not a setting: unlike `REACH_STEP_M` and `PRIVACY_CELL_M`, it is not read from the server's environment, and a `REACH_CAP_M` set there is ignored.
- Every member of the room counts, live or not.
- The positions used are the ones the last calculation used, so the number is as fresh as the room itself.
- In the app the number is framed as the size of the room (the owner asked for this framing, 2026-11-14).

---

# Feature: Room welcome and activity summary

Author: Vrishin. Date: 2026-11-14. Format version: 1.

## In one sentence

When a user joins a room, the app welcomes them with its current member count and approximate radius from their position; when an existing member returns, it summarizes that member's unread messages since their last view.

## Why it belongs in this app

The welcome helps a person understand the room they have just reached. The summary helps members catch up on discussion among the people currently around them.

## Rules

1. When a user joins a room, the welcome reports the room's current member count, including that user.
2. The welcome reports the approximate distance from that user to the farthest member in the room, without direction or exact positions.
3. When an existing member returns, the app summarizes unread messages in that room since they last viewed it during the current server run.
4. The summary prioritizes events, plans, decisions, requests, and useful factual updates, and omits spam, irrelevant repetition, and off-topic chatter.
5. A newcomer receives the welcome, not a summary of messages sent before they joined.
6. While the user remains in the room, the welcome member count and approximate radius update as the room changes.
7. If the user's room changes while a welcome or summary is available, the app switches to the new room's information and clears the previous room's welcome or summary from view.
8. A user with no room receives no welcome or activity summary from this feature.

## What a person can do, and what they are told

- Can do: Read the welcome or summary.
- Is told: A newcomer is told the current room count and approximate distance to its farthest member. A returning member is told the main points and notable events from unread messages.

## Cases

1. Given a newcomer joins a room that will have 2 members in total, when the welcome is provided, then it reports 2 members, including the newcomer, and their approximate distance to the farthest member.
2. Given a newcomer joins a room that will have 200 members in total, when the welcome is provided, then it reports 200 members, including the newcomer, and their approximate distance to the farthest member.
3. Given an existing member has unread messages about an event, a plan, a decision, a request, a factual update, spam, and off-topic chatter, when they return to the room, then the summary includes the useful items and omits spam and off-topic chatter.
4. Given a newcomer joins after messages were sent, when the welcome is provided, then it does not summarize those earlier messages.
5. Given a member changes rooms while a summary is available, when the membership changes, then the old room summary is cleared and the new room welcome is provided.
6. Given a user has no room, when they open the app, then this feature provides no welcome or activity summary.
7. Given two existing members return to the same room at the same time, when summaries are prepared, then each summary covers their unread messages.

## Must not happen

- The welcome or summary must not reveal any member's exact position.
- A newcomer must not receive a summary of messages sent before they joined.
- Messages from another room must not appear in the welcome or summary.

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| Small-room example size | 2 members | Room size used to check the newcomer welcome |
| Large-room example size | 200 members | Room size used to check the newcomer welcome |
| Radius basis | Approximate distance from the user to the farthest room member | How the room radius is described |
| Summary scope | Messages since the member last viewed that room during the current server run | Which messages the summary covers |
| Summary topics | Events, plans, decisions, requests, useful factual updates | Which content the summary prioritizes |
| Excluded summary content | Spam, irrelevant repetition, off-topic chatter | Which content the summary omits |

## What it uses, keeps and reveals

- Uses: Room membership, rough positions, and room messages.
- Keeps: Room messages and per-member last-view markers during the current server run; this data is lost after a restart, as specified in the brief.
- Reveals: Current member count and approximate radius to a newcomer; a summary of unread room messages to an existing member. No exact positions are revealed.

## Limits check

No push notifications, background activity, logins, profiles, hardware add-ons, or information retained after a server restart are needed. Tracking each member's last-view point in memory during a run, consistent with the no-permanent-storage limit in the brief.

## Cut line

Rules 1, 2, 3, 4, 5, 7, and 8 are the smallest useful version.

## Demo

Use three phones. Two members exchange an event message and some unrelated repetition; show the summary to one returning member, then have the third phone join and show its room welcome.

## Not in this spec

- Showing earlier messages or their summary to a newcomer.
- Identifying or locating individual members.
- Summaries across rooms.
- Deciding what conversation history remains accessible after a room change; the owner is deciding core room-change behavior.

## Open questions

- Does previous room conversation remain accessible after a room change? That is part of core room-change behavior assigned to the owner.

## Depends on

Room membership and live text messaging.

## Hand-in checklist

1. The one sentence covers the whole feature. Yes.
2. Every rule can be checked, and every number is in Settings. Yes.
3. Nothing about screens, layout, colours, wording or technology. Yes.
4. The cases cover a room of 2, a large room, the room changing in the middle, and a person with no room. Yes.
5. It does not change who ends up in which room. Yes.
6. It needs nothing from the "cannot do today" list. Yes.
7. The cut line names the least that is worth having. Yes.
8. Every guess is marked. Yes.

---
title: "Feature specs: the full set"
subtitle: "Written in SPEC-FORMAT version 2, one spec per feature"
date: "2026-11-14"
---

# Read this first

The format allows one feature per spec, so this file holds 20 separate specs. Hand each one to the build agent on its own. They're grouped by what they need: specs 1 to 12 work in the app as it runs today, and 13 to 20 need accounts for anything with points.

| # | Feature | Needs accounts | Depends on |
|---|---|---|---|
| 1 | Room polls | No | None |
| 2 | Shout | No | None |
| 3 | Message tags | No | None |
| 4 | Room collision | No | None |
| 5 | Welcome card | No | None (shows polls if 1 is built) |
| 6 | Regulars | No | None |
| 7 | Crowd pulse | No | None |
| 8 | Question of the day | No | None |
| 9 | No-room radar | No | None |
| 10 | Cuss filter | No | None |
| 11 | Reporting a member | No | None |
| 12 | Reaction race | No | None (prize needs 14) |
| 13 | Accounts | Is the account | An SMS service |
| 14 | Points | Yes | 13 |
| 15 | Betting on poll results | Yes | 1, 14 |
| 16 | Two-player games | Yes, for stakes | 14 for stakes |
| 17 | Private threads | Yes | 11, 14 |
| 18 | Badges | Yes | 13, 14 |
| 19 | Room leaderboards | Yes | 13, 14, 16 |
| 20 | Blackjack table | Yes, for stakes | 14 for stakes |

**Notes for the owner**

- **Update the brief before you hand these out.** It still says there are no accounts and that direct messages don't fit. Specs 13 to 19 contradict both, so teammates reading the brief will be confused.
- **The radar look isn't specced.** It's about how the app looks, and the format leaves looks for a later round.
- **Spec 11 (Reporting) was added** because Crush tags and private threads both rely on "you can report bad behavior," and reporting isn't built yet.
- **Blackjack is its own spec (20),** a table of up to 6 members against the app as dealer, played for points. The owner has accepted that this will likely make the app rated 18+.
- **Points are 10 times bigger** than the first draft, because people like big numbers: 1,000 at signup, 200 a day, and every cost and prize scaled to match.
- **The order to build in:** 1, 2, 4, 5 first. They're small, they demo well, and they need nothing else.

\newpage

# Feature: Room polls

Author: Ethan Sisitsky (owner). Date: 2026-11-14. Format version: 2.

## In one sentence

A member asks the room a question with a few answers, and members currently in the room vote on it.

## Why it belongs in this app

The people answering are the people standing around you, so "is the dining hall line worth it?" gets a real answer from people who can see it.

## Rules

1. When a member creates a poll, it has a question and between 2 and `max_options` answers.
2. When a room already has `max_open_polls` open polls, no member of it can create another.
3. When a member votes, they have one vote per poll and can change it until the poll closes.
4. When a poll has been open for `poll_length`, or its creator closes it, it closes and voting stops.
5. When a member leaves the room, their votes on its open polls are removed.
6. When a member joins a room, they can vote on its open polls.
7. When two rooms merge, the open polls of both stay open in the merged room.
8. When a room splits, its open polls stay with the part that keeps the room's chat. Members who split off lose them.
9. When the creator leaves the room, their poll stays open until `poll_length` is up.

## What a person can do, and what they are told

- Can do: create a poll, vote, change their vote, close a poll they created.
- Is told: each open poll in their room, with its vote count per answer, as it changes; the final count when a poll closes.

## Cases

1. Given Ana and Ben are in a room of 2, when Ana asks "Pizza or tacos?" and Ben votes pizza, then both are told pizza 1, tacos 0.
2. Given a room of 180, when 120 members vote within 2 minutes, then every member is told a count that totals 120.
3. Given Cal voted "yes" in a poll, when Cal walks off and ends up in another room, then the "yes" count drops by 1 within one update.
4. Given Dee arrives in a room with a poll open for 3 minutes, when she votes, then her vote is counted.
5. Given a room has 3 open polls, when Eli tries to create a fourth, then he cannot.
6. Given rooms A (poll "Movie tonight?") and B (poll "Best burger?") merge, then all members of the merged room can vote on both.
7. Given Fay has no room, then she cannot create or vote on any poll.
8. Given Gus and Hal vote on the same answer at the same moment, then the count rises by 2.

## Must not happen

- A member who has left still has a vote counted.
- One member's vote counting twice on the same poll.
- A poll from one room reaching a room it was never in.

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| max_options | 4 (guess) | Most answers a poll can have |
| max_open_polls | 3 (guess) | Most open polls in one room |
| poll_length | 5 minutes (guess) | How long a poll stays open |

## What it uses, keeps and reveals

- Uses: room membership.
- Keeps: each poll and its votes, until it closes plus `poll_length`, or until the room is empty.
- Reveals: who created a poll. Not who voted for what.

## Limits check

No.

## Cut line

Rules 1, 3, 4, 5. Leaves out merges, splits and the open-poll limit.

## Demo

Three phones in one room. One asks a question, two vote, all three see the count change, and one walks off so the count drops.

## Not in this spec

Betting on results (spec 15). Showing who voted for what. Polls that reach other rooms.

## Open questions

- Should members see live counts before they vote? Lean yes.

## Depends on

None.

## Hand-in checklist

1. Not built or being built: yes.
2. One sentence, one feature: yes.
3. Every rule checkable, every number in Settings: yes.
4. No screens or technology: yes.
5. Cases cover 2, large, change, no room: yes.
6. Doesn't change rooms or reveal distance: yes.
7. Nothing from "cannot do today": yes.
8. Cut line leaves something out: yes.
9. Guesses marked and mine decided: yes, the settings are guesses to tune.

\newpage

# Feature: Shout

Author: Ethan Sisitsky (owner). Date: 2026-11-14. Format version: 2.

## In one sentence

A member sends a short message that reaches their own room and every room nearby for a few minutes.

## Why it belongs in this app

"Anyone have a charger?" or "lost a blue hoodie by the gym" only works because the rooms around you are the people physically nearby.

## Rules

1. When a member sends a shout, it reaches their room and every room with at least one member within `shout_radius` of the sender's position.
2. When a shout has been out for `shout_life`, members are no longer told it.
3. When a member has sent a shout, they cannot send another for `shout_cooldown`.
4. When a shout is longer than `shout_max_length` characters, it cannot be sent.
5. When a member joins a room while a shout that reached it is still within `shout_life`, they are told it.
6. When points exist (spec 14), a shout costs `shout_cost` points, and a member without enough cannot send one.

## What a person can do, and what they are told

- Can do: send a shout.
- Is told: each shout that reached their room, that it is a shout, and the sender's app-given name. Not which room it came from or how far.

## Cases

1. Given Ana's room is 600 m from Ben's room, when Ana shouts "anyone have a charger?", then Ben's room is told it within one update.
2. Given Cal's room is 1.5 km from Ana, then Cal's room is not told Ana's shout.
3. Given Ana shouted at 2:00, when she tries again at 2:05, then she cannot. At 2:11 she can.
4. Given Dee joins Ben's room at 2:02 and Ana's shout went out at 2:00, then Dee is told it. If she joins at 2:04, she is not.
5. Given a room of 2 and a room of 200 are both within 1 km, when Ana shouts, then all 202 members are told it.
6. Given Eli has no room, then he cannot shout.
7. Given Fay and Gus shout at the same moment, then both shouts reach every room within range.

## Must not happen

- A shout telling anyone which direction or how far the sender is.
- One member flooding nearby rooms with shouts.

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| shout_radius | 1 km (guess) | How far a shout reaches |
| shout_life | 3 minutes (guess) | How long members are told a shout |
| shout_cooldown | 10 minutes (guess) | Wait between one member's shouts |
| shout_max_length | 140 characters (guess) | Longest shout |
| shout_cost | 100 points (guess) | Points a shout costs, once points exist |

## What it uses, keeps and reveals

- Uses: position, room membership, messages.
- Keeps: each shout until `shout_life` is up.
- Reveals: the sender's app-given name to people in nearby rooms, and that they are within `shout_radius`.

## Limits check

No.

## Cut line

Rules 1, 2, 3. Leaves out late joiners, the length limit and the points cost.

## Demo

Two phones about 300 m apart in different rooms. One shouts, the other gets it, and a third phone in the first room sees it too.

## Not in this spec

Replies to a shout. Shouting from no room.

## Open questions

- None. A person with no room cannot shout (owner's decision).

## Depends on

None. Rule 6 applies only once spec 14 is built.

## Hand-in checklist

1. Not built or being built: yes.
2. One sentence, one feature: yes.
3. Every rule checkable, every number in Settings: yes.
4. No screens or technology: yes.
5. Cases cover 2, large, change, no room: yes.
6. Doesn't change rooms or reveal distance: yes. The sender is known only to be within 1 km.
7. Nothing from "cannot do today": yes.
8. Cut line leaves something out: yes.
9. Guesses marked and mine decided: yes.

\newpage

# Feature: Message tags

Author: Ethan Sisitsky (owner). Date: 2026-11-14. Format version: 2.

## In one sentence

A member can label a message they send with one tag from a fixed list of 16, such as Local rec, Crush, Lost item or Hot take.

## Why it belongs in this app

Most tags only make sense among people in the same place: a local rec, a lost item, something happening nearby, a crush who might be in the room.

## Rules

1. When a member sends a message, they can add at most one tag from the list in `tag_list`.
2. When a message has a tag, every member who is told the message is told its tag.
3. When a Crush message names a person, it is sent like any other message. Names are allowed (owner's decision).
4. When a member reports a tagged message, it is handled by spec 11 like any other message.

## What a person can do, and what they are told

- Can do: add a tag to a message they send.
- Is told: the tag on each tagged message.

## Cases

1. Given Ana is in a room of 2 with Ben, when she sends "the deli down the street is great" tagged Local rec, then Ben is told the message and the tag Local rec.
2. Given a room of 150, when Cal sends "Crush: Ethan Sisitsky", then all 149 other members are told the message tagged Crush.
3. Given Dee sends a Crush message, when she leaves the room a minute later, then members who were there still have the message and its tag.
4. Given Eli tries to add two tags to one message, then only one is allowed.
5. Given Fay has no room, then she cannot send a message, so she cannot tag one.

## Must not happen

- A tag that is not on the list.
- A tagged message reaching anyone an untagged message wouldn't.

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| tag_list | Lost item, Props, Ask, Drip check, Local rec, Confess, Happening, Long story, Heads up, Just in, Hit me up, Hot take, Crush, Spill, W, L (owner, from the inspiration list) | The tags a member can choose |

## What it uses, keeps and reveals

- Uses: messages.
- Keeps: the tag with the message, for as long as the message is kept.
- Reveals: nothing new.

## Limits check

No.

## Cut line

Rules 1 and 2 with five tags: Local rec, Lost item, Ask, Heads up, Crush. Leaves out the other 11.

## Demo

Two phones. One sends a Local rec, a Lost item and a Crush, and the other sees all three tags.

## Not in this spec

Showing only messages with one tag. Shout, which is its own spec (2) because it reaches other rooms; Props is the tag for praising someone, so the two don't share a name.

## Open questions

- Should a person named in a Crush be able to remove it? Lean no, since reporting (spec 11) covers abuse.
- Messages are text only, so a Drip check is a description until photos exist. Keep it anyway? Lean yes.

## Depends on

None. Rule 4 needs spec 11.

## Hand-in checklist

1. Not built or being built: yes.
2. One sentence, one feature: yes.
3. Every rule checkable, every number in Settings: yes.
4. No screens or technology: yes.
5. Cases cover 2, large, change, no room: yes.
6. Doesn't change rooms or reveal distance: yes.
7. Nothing from "cannot do today": yes.
8. Cut line leaves something out: yes.
9. Guesses marked and mine decided: yes.

\newpage

# Feature: Room collision

Author: Ethan Sisitsky (owner). Date: 2026-11-14. Format version: 2.

## In one sentence

When another room merges into yours, every member is told that it happened and how many people each side brought.

## Why it belongs in this app

Rooms only merge because groups of people walked into each other, and right now the phones know about it but nobody is told.

## Rules

1. When two rooms merge, every member of the merged room is told that a merge happened.
2. When a merge happens, each member is told how many members their side had and how many the other side brought.
3. When more than two rooms merge in the same update, members are told once, with the count from each side.
4. When a member joins a room alone, that is not a merge and nobody is told one.

## What a person can do, and what they are told

- Can do: nothing.
- Is told: that their room merged, and the member count from each side, when it happens.

## Cases

1. Given Ana and Ben are a room of 2, when a room of 12 merges into theirs, then all 14 are told: 2 and 12.
2. Given a room of 200 and a room of 40 merge, then all 240 are told: 200 and 40.
3. Given rooms of 5, 6 and 7 merge in one update, then all 18 are told once: 5, 6 and 7.
4. Given Cal walks into a room of 10 alone, then nobody is told a merge.
5. Given Dee has no room, then she is told nothing.

## Must not happen

- Being told about a merge twice.
- A single newcomer being treated as a merge.

## Settings

| Name | Starting value | What it controls |
|---|---|---|

## What it uses, keeps and reveals

- Uses: room membership, and the merge notice the phones already get.
- Keeps: nothing.
- Reveals: nothing about one person.

## Limits check

No.

## Cut line

Rule 1 only. Leaves out the counts.

## Demo

Two pairs of phones in two rooms walk together. Within a minute all four are told the rooms merged, 2 and 2.

## Not in this spec

Splits. An icebreaker question after a merge.

## Open questions

- Should splits get the same treatment? Lean yes, as its own spec.

## Depends on

None.

## Hand-in checklist

1. Not built or being built: yes. The phones are told, but nothing is shown.
2. One sentence, one feature: yes.
3. Every rule checkable, every number in Settings: yes. There are no settings.
4. No screens or technology: yes.
5. Cases cover 2, large, change, no room: yes.
6. Doesn't change rooms or reveal distance: yes.
7. Nothing from "cannot do today": yes.
8. Cut line leaves something out: yes.
9. Guesses marked and mine decided: yes.

\newpage

# Feature: Welcome card

Author: Ethan Sisitsky (owner). Date: 2026-11-14. Format version: 2.

## In one sentence

When a person lands in a room, they're told how long it has been going, how many members it has, and which polls are open.

## Why it belongs in this app

You land in rooms you didn't choose, full of strangers, and nothing said before you arrived is shown, so you need a quick read on what you walked into.

## Rules

1. When a person is placed in a room, or moved to another, they are told how long ago the room began.
2. When they are placed, they are told how many members the room has.
3. When they are placed and the room has open polls (spec 1), they are told each poll's question.
4. When they are told the welcome, they are told it once per arrival in that room.

## What a person can do, and what they are told

- Can do: nothing.
- Is told: room age, member count and open polls, on arrival.

## Cases

1. Given a room began at 7:40 with 2 members, when Ana arrives at 8:00, then she is told 20 minutes and 3 members.
2. Given a room of 220 with a poll "Is the DJ good?", when Ben arrives, then he is told 221 members and that poll.
3. Given Cal leaves a room and joins another at 9:10, then he is told the new room's age and count.
4. Given Dee has no room, then she is told no welcome.
5. Given Eli and Fay arrive in the same update, then each is told the count including both.

## Must not happen

- Telling a newcomer what was said before they arrived.
- Repeating the welcome while the person stays in the same room.

## Settings

| Name | Starting value | What it controls |
|---|---|---|

## What it uses, keeps and reveals

- Uses: room membership and the room's start time, both already built.
- Keeps: nothing.
- Reveals: nothing about one person.

## Limits check

No.

## Cut line

Rules 1, 2. Leaves out polls.

## Demo

Two phones in a room for a few minutes. A third walks up and is told the room's age and that it has 3 members.

## Not in this spec

Showing earlier messages. Telling the room who arrived.

## Open questions

None.

## Depends on

None. Rule 3 needs spec 1.

## Hand-in checklist

1. Not built or being built: yes.
2. One sentence, one feature: no. It joins three facts, but they're one moment and nobody would want them separately.
3. Every rule checkable, every number in Settings: yes.
4. No screens or technology: yes.
5. Cases cover 2, large, change, no room: yes.
6. Doesn't change rooms or reveal distance: yes.
7. Nothing from "cannot do today": yes.
8. Cut line leaves something out: yes.
9. Guesses marked and mine decided: yes.

\newpage

# Feature: Regulars

Author: Ethan Sisitsky (owner). Date: 2026-11-14. Format version: 2.

## In one sentence

The member who has been in the room the longest is marked as its regular, with the time they arrived.

## Why it belongs in this app

In a room of strangers, the person who has been there longest is the one who knows what's going on, and that only exists because rooms are places people stay in.

## Rules

1. When a room has members, the `regular_count` members with the earliest arrival in it are its regulars.
2. When two members arrived in the same update, the one whose name comes first alphabetically ranks earlier.
3. When a regular leaves, the next earliest member becomes a regular.
4. When two rooms merge, each member keeps their arrival time from before the merge.
5. When a room has fewer than `regular_min_room` members, it has no regular.

## What a person can do, and what they are told

- Can do: nothing.
- Is told: which members are regulars and the time each arrived, updated when it changes.

## Cases

1. Given Ana arrived at 7:40, Ben at 7:55 and Cal at 8:10 in a room of 3, then Ana is the regular, arrived 7:40.
2. Given Ana leaves at 8:30, then Ben becomes the regular within one update.
3. Given a room of 2, then it has no regular.
4. Given a room of 300 merges with a room of 20 whose first member arrived earlier than anyone in the 300, then that member is the regular.
5. Given Dee has no room, then she is no one's regular and is told nothing.

## Must not happen

- A member keeping regular status after leaving.
- Two regulars when `regular_count` is 1.

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| regular_count | 1 (guess) | How many regulars a room has |
| regular_min_room | 3 (guess) | Smallest room that has a regular |

## What it uses, keeps and reveals

- Uses: room membership and each member's arrival time.
- Keeps: each member's arrival time, until they leave the room.
- Reveals: when one member arrived in the room. Not where they are.

## Limits check

No.

## Cut line

Rules 1, 3. Leaves out ties, merges and the room-size minimum.

## Demo

Three phones arrive a minute apart. The first is marked. It leaves, and the second is marked.

## Not in this spec

Anything a regular can do that others can't.

## Open questions

None.

## Depends on

None.

## Hand-in checklist

1. Not built or being built: yes.
2. One sentence, one feature: yes.
3. Every rule checkable, every number in Settings: yes.
4. No screens or technology: yes.
5. Cases cover 2, large, change, no room: yes.
6. Doesn't change rooms or reveal distance: yes.
7. Nothing from "cannot do today": yes.
8. Cut line leaves something out: yes.
9. Guesses marked and mine decided: yes.

\newpage

# Feature: Crowd pulse

Author: Ethan Sisitsky (owner). Date: 2026-11-14. Format version: 2.

## In one sentence

Each member is told how busy their room's chat is right now: quiet, busy or flooding.

## Why it belongs in this app

Rooms can be 200 people you didn't pick, so you need to know whether the chat is calm enough to join or moving too fast to follow.

## Rules

1. When fewer than `busy_at` messages were sent in the room in the last `pulse_window`, the pulse is quiet.
2. When at least `busy_at` and fewer than `flooding_at` were sent, the pulse is busy.
3. When at least `flooding_at` were sent, the pulse is flooding.
4. When the pulse changes, every member is told within `pulse_update`.

## What a person can do, and what they are told

- Can do: nothing.
- Is told: the room's pulse, and when it changes.

## Cases

1. Given a room of 2 sent 3 messages in the last minute, then both are told quiet.
2. Given a room of 200 sent 45 messages in the last minute, then all are told flooding.
3. Given a room's pulse is busy at 9:00, when no messages are sent until 9:01, then members are told quiet by 9:01:10.
4. Given a busy room of 50 merges with a quiet room of 5, then all 55 are told the pulse counted over the merged room's messages.
5. Given Ana has no room, then she is told no pulse.

## Must not happen

- The pulse changing back and forth every few seconds when messages hover around a threshold.

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| pulse_window | 1 minute (guess) | Time over which messages are counted |
| busy_at | 5 messages (guess) | Count where quiet becomes busy |
| flooding_at | 30 messages (guess) | Count where busy becomes flooding |
| pulse_update | 10 seconds (guess) | Most delay before a change is told |

## What it uses, keeps and reveals

- Uses: messages (only how many).
- Keeps: the time of each message for `pulse_window`.
- Reveals: nothing about one person.

## Limits check

No.

## Cut line

Rules 1 and 3 with two levels: quiet and flooding. Leaves out busy.

## Demo

Three phones. Nobody types: quiet. All three send messages fast for 30 seconds: busy.

## Not in this spec

What else a flooding room should do.

## Open questions

- Should a flooding room slow down how often each member can send? Lean yes, as a separate spec.

## Depends on

None.

## Hand-in checklist

1. Not built or being built: yes.
2. One sentence, one feature: yes.
3. Every rule checkable, every number in Settings: yes.
4. No screens or technology: yes.
5. Cases cover 2, large, change, no room: yes.
6. Doesn't change rooms or reveal distance: yes.
7. Nothing from "cannot do today": yes.
8. Cut line leaves something out: yes.
9. Guesses marked and mine decided: no. The "Must not happen" line needs a rule to stop flicker. Lean: the pulse can change at most once per `pulse_update`.

\newpage

# Feature: Question of the day

Author: Ethan Sisitsky (owner). Date: 2026-11-14. Format version: 2.

## In one sentence

Every room is given the same question each day, and its members can answer it for the people around them.

## Why it belongs in this app

"Best place to eat near here?" gets a different answer in every room, because each room is a different place.

## Rules

1. When a day starts at `day_start`, the question is the next one in `question_list`, in order, starting again at the top after the last.
2. When a person is placed in a room, they are told the day's question.
3. When a member sends an answer, it is a message to their room marked as an answer to the day's question.
4. When the day changes, answers to the old question stay as ordinary messages, and members are told the new question.

## What a person can do, and what they are told

- Can do: answer the question.
- Is told: the day's question when they land in a room and when it changes; which messages are answers.

## Cases

1. Given today's question is "Best place to eat near here?", when Ana in a room of 2 answers "the deli", then Ben is told her answer, marked as one.
2. Given a room of 150, then all 150 are told the same question as every other room.
3. Given Cal answered in one room, when he moves to another, then his answer is not there.
4. Given the day changes at 6:00 while Dee is in a room, then she is told the new question at 6:00.
5. Given Eli has no room, then he is told the question but cannot answer.

## Must not happen

- Two rooms getting different questions on the same day.

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| question_list | 30 questions the owner writes (guess) | The questions, in order |
| day_start | 6:00 Eastern (guess) | When the question changes |

## What it uses, keeps and reveals

- Uses: room membership, messages.
- Keeps: nothing beyond the messages.
- Reveals: nothing new.

## Limits check

No. The list is fixed and written by hand, so no AI.

## Cut line

Rules 1, 2. Leaves out marked answers: people just reply in chat.

## Demo

Two phones in a room are both told the question. One answers and the other sees it marked as an answer.

## Not in this spec

Votes on answers. Answers shared between rooms.

## Open questions

- Who writes the 30 questions? Lean: the owner, today.

## Depends on

None.

## Hand-in checklist

1. Not built or being built: yes.
2. One sentence, one feature: yes.
3. Every rule checkable, every number in Settings: yes.
4. No screens or technology: yes.
5. Cases cover 2, large, change, no room: yes.
6. Doesn't change rooms or reveal distance: yes.
7. Nothing from "cannot do today": yes.
8. Cut line leaves something out: yes.
9. Guesses marked and mine decided: no. The list itself still has to be written.

\newpage

# Feature: No-room radar

Author: Ethan Sisitsky (owner). Date: 2026-11-14. Format version: 2.

## In one sentence

A person with no room is told roughly how many people are using the app within a few kilometres.

## Why it belongs in this app

Someone with no room sees nothing today, and knowing people are out there, just not close, tells them the app is alive and worth keeping open.

## Rules

1. When a person has no room, they are told a band for how many present users are within `radar_radius` of their position.
2. When the count is under `few_below`, the band is "none or a few".
3. When the count is at least `few_below` and under `lots_from`, the band is "some".
4. When the count is at least `lots_from`, the band is "lots".
5. When the band changes, they are told within `radar_update`.
6. When they are placed in a room, they stop being told the band.

## What a person can do, and what they are told

- Can do: nothing.
- Is told: the band, while they have no room.

## Cases

1. Given Ana has no room and 2 people are within 5 km, then she is told "none or a few".
2. Given Ben has no room and 0 people are within 5 km, then he is told "none or a few", the same as with 2.
3. Given Cal has no room and 60 people are within 5 km, then he is told "lots".
4. Given Dee is told "some", when she walks to within 50 m of another user and is placed in a room of 2, then she stops being told the band.
5. Given Eli is in a room of 200, then he is told no band.

## Must not happen

- Telling 0 apart from 1, which would let someone find a lone person.
- Telling anyone a direction or distance.

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| radar_radius | 5 km (guess) | How far the count reaches |
| few_below | 5 (guess) | Count where "none or a few" ends |
| lots_from | 20 (guess) | Count where "lots" starts |
| radar_update | 30 seconds (guess) | Most delay before a change is told |

## What it uses, keeps and reveals

- Uses: position.
- Keeps: nothing.
- Reveals: nothing about one person, as long as `few_below` stays above 1.

## Limits check

No.

## Cut line

Rules 1, 2, 4, 6. Leaves out the middle band.

## Demo

One phone far from the others is told a band. It walks to the others and stops being told it.

## Not in this spec

Anything a person with no room can do (such as shouting).

## Open questions

- Is 5 km too wide in a city? Lean: tune it after the first try.

## Depends on

None.

## Hand-in checklist

1. Not built or being built: yes.
2. One sentence, one feature: yes.
3. Every rule checkable, every number in Settings: yes.
4. No screens or technology: yes.
5. Cases cover 2, large, change, no room: yes.
6. Doesn't change rooms or reveal distance: yes.
7. Nothing from "cannot do today": yes.
8. Cut line leaves something out: yes.
9. Guesses marked and mine decided: yes.

\newpage

# Feature: Cuss filter

Author: Ethan Sisitsky (owner). Date: 2026-11-14. Format version: 2.

## In one sentence

Each person can choose to have words from a fixed list hidden in the messages they're told.

## Why it belongs in this app

Rooms put 14 year olds in the same chat as whoever is nearby, so each person needs to be able to set what they see.

## Rules

1. When the filter is on for a person, every whole word in a message they are told that matches a word in `cuss_list`, ignoring capitals, is hidden from them.
2. When the filter is off, they are told messages unchanged.
3. When a person first opens the app, the filter is `filter_default`.
4. When a person turns the filter on or off, it changes only what they are told.
5. When a person closes and reopens the app, their choice stays as they left it.

## What a person can do, and what they are told

- Can do: turn the filter on or off.
- Is told: messages with matching words hidden, while it is on.

## Cases

1. Given Ana has the filter on and "damn" is on the list, when Ben sends "DAMN that's loud", then Ana is told it with "DAMN" hidden.
2. Given Ben has the filter off, then he is told his own message unchanged.
3. Given "ass" is on the list, when Cal sends "class starts now", then nothing is hidden.
4. Given a room of 100 where 60 have the filter on, when a message with a listed word is sent, then exactly those 60 have it hidden.
5. Given Dee turns the filter off, closes the app and reopens it, then it is still off.
6. Given Eli has no room, then the filter changes nothing for him.

## Must not happen

- Hiding parts of words (the "class" case).
- One person's choice changing what anyone else is told.

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| cuss_list | A fixed list the owner keeps (guess) | Which words are hidden |
| filter_default | On (guess) | Whether a new person starts with it on |

## What it uses, keeps and reveals

- Uses: messages.
- Keeps: each person's choice, on their own phone, until they change it.
- Reveals: nothing.

## Limits check

No. A fixed list decides, not an AI.

## Cut line

Rules 1, 2, 4. Leaves out remembering the choice.

## Demo

Two phones, one with the filter on. A message with a listed word arrives hidden on one and plain on the other.

## Not in this spec

Hiding words for everyone. Blocking a message from being sent. Points to unhide words.

## Open questions

- Should under-18s be unable to turn it off? Ages aren't known without accounts. Lean: no, leave it to each person.

## Depends on

None.

## Hand-in checklist

1. Not built or being built: yes.
2. One sentence, one feature: yes.
3. Every rule checkable, every number in Settings: yes.
4. No screens or technology: yes.
5. Cases cover 2, large, change, no room: no. A room of 2 behaves like case 1 and room changes don't matter.
6. Doesn't change rooms or reveal distance: yes.
7. Nothing from "cannot do today": yes.
8. Cut line leaves something out: yes.
9. Guesses marked and mine decided: no. The word list has to be written.

\newpage

# Feature: Reporting a member

Author: Ethan Sisitsky (owner). Date: 2026-11-14. Format version: 2.

## In one sentence

Members can report another member, and enough reports from different people mute that member in the room for a while.

## Why it belongs in this app

Rooms are strangers who happen to be nearby, so there's no friend list to fall back on, and the people right there need a way to deal with someone.

## Rules

1. When a member reports another member of their room, the report counts once per reporter.
2. When a member has reports from `mute_reports` different members of their room within `report_window`, they are muted.
3. When a member is muted, they cannot send messages, shouts or polls, or start private threads, for `mute_length`.
4. When a muted member moves to another room, the mute stays until `mute_length` is up.
5. When a muted member closes and reopens the app, signs out, or the server restarts, the mute still ends `mute_length` after it began, in real time (owner's decision). It is tied to the account when they are signed in, and to the phone when they are not.
6. When a member reports someone, the reporter's name is not told to the person reported.

## What a person can do, and what they are told

- Can do: report a member of their room.
- Is told: the reporter is told the report was received; the muted member is told they're muted and for how long.

## Cases

1. Given Ana, Ben and Cal each report Dee within 4 minutes in a room of 10, then Dee is muted for 15 minutes.
2. Given Ana reports Dee 5 times, then it counts as 1 report.
3. Given a room of 2, when Ana reports Ben, then he is not muted (only 1 reporter is possible).
4. Given Dee is muted at 3:00 and walks into another room at 3:05, then she still cannot send until 3:15.
5. Given Dee is muted at 3:00, the server restarts at 3:04 and she reopens the app at 3:06, then she still cannot send until 3:15.
6. Given a room of 200, when 3 members report Eli within 10 minutes, then he is muted.
7. Given Fay has no room, then she cannot report anyone.

## Must not happen

- One person muting someone alone.
- The reported member being told who reported them.
- A mute ending early because of a restart, reopening the app or signing out.

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| mute_reports | 3 (guess) | Different reporters needed to mute |
| report_window | 10 minutes (guess) | Time in which reports count together |
| mute_length | 15 minutes (owner) | How long a mute lasts, in real time |

## What it uses, keeps and reveals

- Uses: room membership.
- Keeps: reports for `report_window`, lost on restart. Mutes until they end, kept through a restart.
- Reveals: nothing about the reporters.

## Limits check

Yes: mutes must survive a server restart, so they need to be stored, through spec 13 for signed-in members.

## Cut line

Rules 1, 2, 3. Leaves out a mute following someone to another room and surviving a restart.

## Demo

Four phones. Three report the fourth, and the fourth can no longer send.

## Not in this spec

Reports reaching the owner. Bans that last after a restart.

## Open questions

- In a room of 2, a person has no way to mute anyone. Lean: that's fine, they can walk away.
- Should reports be kept for the owner to read? Lean yes, until the server restarts.

## Depends on

None.

## Hand-in checklist

1. Not built or being built: yes.
2. One sentence, one feature: no. "And" joins reporting and muting, but reporting does nothing without muting.
3. Every rule checkable, every number in Settings: yes.
4. No screens or technology: yes.
5. Cases cover 2, large, change, no room: yes.
6. Doesn't change rooms or reveal distance: yes.
7. Nothing from "cannot do today": yes.
8. Cut line leaves something out: yes.
9. Guesses marked and mine decided: yes.

\newpage

# Feature: Reaction race

Author: Ethan Sisitsky (owner). Date: 2026-11-14. Format version: 2.

## In one sentence

A member starts a quick race in the room, and whoever reacts first after the go signal wins.

## Why it belongs in this app

It's a game for whoever is standing around right now, with no turns and no fixed group, so it works for 2 people or 200.

## Rules

1. When a member starts a race, members of the room can join it for `join_window`.
2. When `join_window` ends with fewer than 2 players, the race is cancelled.
3. When `join_window` ends with 2 or more players, the go signal comes after a random wait between `wait_min` and `wait_max`.
4. When a player taps before the go signal, they are out.
5. When the first remaining player taps after the go signal, they win.
6. When a player leaves the room during a race, they are out.
7. When the room has a race running, no member can start another.
8. When points exist (spec 14), the winner gets `race_prize` points.

## What a person can do, and what they are told

- Can do: start a race, join one, tap.
- Is told: that a race is open, who joined, the go signal, and who won.

## Cases

1. Given Ana and Ben in a room of 2, when Ana starts a race and Ben joins, and Ben taps first after go, then both are told Ben won.
2. Given a race with 80 players in a room of 200, when Cal taps before go, then Cal is out and the race goes on.
3. Given Dee starts a race and nobody joins in 15 seconds, then it is cancelled.
4. Given Eli joins and then walks off into another room, then he is out.
5. Given Fay has no room, then she cannot start or join.
6. Given Gus and Hal tap after go in the same instant, then the tap the server receives first wins.

## Must not happen

- Two races at once in one room.
- A tap before go counting as a win.

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| join_window | 15 seconds (guess) | Time to join a race |
| wait_min | 2 seconds (guess) | Shortest wait before go |
| wait_max | 6 seconds (guess) | Longest wait before go |
| race_prize | 50 points (guess) | Points to the winner, once points exist |

## What it uses, keeps and reveals

- Uses: room membership.
- Keeps: the race, until it ends.
- Reveals: who won.

## Limits check

No.

## Cut line

Rules 1, 2, 3, 5. Leaves out early taps and the points prize.

## Demo

Three phones: one starts, two join, go, and everyone sees the winner.

## Not in this spec

Trivia rounds. Betting on races.

## Open questions

None.

## Depends on

None. Rule 8 needs spec 14.

## Hand-in checklist

1. Not built or being built: yes.
2. One sentence, one feature: yes.
3. Every rule checkable, every number in Settings: yes.
4. No screens or technology: yes.
5. Cases cover 2, large, change, no room: yes.
6. Doesn't change rooms or reveal distance: yes.
7. Nothing from "cannot do today": yes.
8. Cut line leaves something out: yes.
9. Guesses marked and mine decided: yes.

\newpage

# Feature: Accounts

Author: Ethan Sisitsky (owner). Date: 2026-11-14. Format version: 2.

## In one sentence

A person makes an account with their phone number and a password, confirmed by a code texted to that number, so their points, badges and wins are kept across rooms, phones and server restarts.

## Why it belongs in this app

Names change in every room, so an account is the only thing that lets progress follow a person from place to place.

## Rules

1. When a person makes an account, they give a phone number and a password, and a code is texted to that number.
2. When they enter the code within `code_life`, the account is made. Otherwise it isn't.
3. When a phone number already has an account, no second account can be made with it.
4. When a password is shorter than `password_min` characters, it is refused.
5. When a person signs in on a new phone, they give their number and password, and must also enter a code texted to that number (two-step sign-in).
6. When a person has forgotten their password, they can ask for a code texted to their number, and entering it within `code_life` lets them set a new password.
7. When a code is entered wrong `code_tries` times, that code stops working and a new one must be asked for.
8. When a person asks for more than `codes_per_hour` codes in an hour, no more are sent until the hour is up.
9. When a person is signed in on a phone, they stay signed in there until they sign out.
10. When a person is in a room, other members are told their app-given name, never their phone number.
11. When a person has no account, the app works as it does today, without anything specs 14 to 20 add.

## What a person can do, and what they are told

- Can do: make an account, sign in, sign out, reset their password.
- Is told: when a code has been texted, and whether a code, number or password was refused, and why.

## Cases

1. Given Ana signs up with 555-0101 and enters the texted code within 5 minutes, then her account is made.
2. Given Ben enters his code after 6 minutes, then the account is not made.
3. Given Ana's number already has an account, when Cal tries to sign up with it, then he cannot.
4. Given Ana signs in on a new phone, then she must enter a texted code as well as her password.
5. Given Ana forgot her password, when she enters the texted reset code, then she can set a new one.
6. Given Dee enters a wrong code 5 times, then that code stops working.
7. Given the server restarts, when Ana signs in, then her account is still there.
8. Given Ana is in a room of 2, then Ben is told her app-given name, never her number.
9. Given Eli has no account and no room, then he sees the app as it is today.
10. Given Fay and Gus try to sign up with the same number at the same moment, then at most one account is made.

## Must not happen

- A phone number being shown to other members.
- Two accounts on one phone number.
- A password reset without the texted code.

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| code_life | 5 minutes (guess) | How long a texted code works |
| code_tries | 5 (guess) | Wrong entries before a code stops working |
| codes_per_hour | 5 (guess) | Most codes one number can be sent in an hour |
| password_min | 8 characters (guess) | Shortest password |

## What it uses, keeps and reveals

- Uses: the person's phone number.
- Keeps: the phone number and password, permanently.
- Reveals: nothing to other members.

## Limits check

Yes, twice. It needs logins and permanent storage, which the brief rules out; the owner has decided they're worth it. And texting codes needs an outside SMS service, which costs money per text and needs a key. The owner must sign up for one before this can be built.

## Cut line

Rules 1, 2, 3, 9, 10, 11. Leaves out two-step sign-in, password reset and code limits.

## Demo

Sign up on one phone, get the text, enter the code, then sign in on a second phone with a new code.

## Not in this spec

Usernames. Profiles. Birth year (owner's decision: people would lie). Email.

## Open questions

- Which SMS service, and who pays for it? This is the owner's call before building.
- What if someone loses their phone number? Lean: they make a new account.

## Depends on

None, apart from an SMS service.

## Hand-in checklist

1. Not built or being built: yes.
2. One sentence, one feature: yes.
3. Every rule checkable, every number in Settings: yes.
4. No screens or technology: yes.
5. Cases cover 2, large, change, no room: no. Rooms don't matter to accounts.
6. Doesn't change rooms or reveal distance: yes.
7. Nothing from "cannot do today": no. It needs logins, permanent storage and an outside SMS service, approved by the owner.
8. Cut line leaves something out: yes.
9. Guesses marked and mine decided: no. The SMS service is still to be picked.

\newpage

# Feature: Points

Author: Ethan Sisitsky (owner). Date: 2026-11-14. Format version: 2.

## In one sentence

Each account has a points balance that it earns by signing up, opening the app each day and winning, and that can never be bought.

## Why it belongs in this app

Points are what people play for and spend on things that only exist here: shouts, bets on what the room thinks, and private threads with people nearby.

## Rules

1. When an account is made, it gets `signup_points`.
2. When an account opens the app for the first time after `day_start` on a given day, it gets `daily_points`.
3. When another spec awards or charges points, the balance changes by that amount.
4. When a charge would take the balance below 0, it is refused and nothing changes.
5. When anyone tries to get points with money, they can't. There is no way to buy points (owner's decision).

## What a person can do, and what they are told

- Can do: nothing directly. Other specs spend and award points.
- Is told: their own balance, and each change with the reason.

## Cases

1. Given Ana makes an account, then her balance is 100.
2. Given Ana opens the app at 7:00 and again at 9:00, then she gets 200 points once.
3. Given Ben has 80 points, when he tries to shout for 100, then it is refused and he still has 80.
4. Given the server restarts, then Ana's balance is unchanged.
5. Given Cal has no account, then he has no balance.
6. Given Dee is charged 100 by two features at the same moment with 150 points, then one charge goes through and the other is refused.

## Must not happen

- A balance below 0.
- The daily points paid twice in one day.

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| signup_points | 1,000 (owner) | Points for a new account |
| daily_points | 200 (owner) | Points for the first open each day |
| day_start | 6:00 Eastern (guess) | When a new day starts |

## What it uses, keeps and reveals

- Uses: the account.
- Keeps: each balance, permanently.
- Reveals: nothing (leaderboards, spec 19, show ranks).

## Limits check

Yes: needs permanent storage, through spec 13.

## Cut line

Rules 1, 3, 4. Leaves out daily points.

## Demo

Make an account and see 1,000. Send a shout and see it drop to 900.

## Not in this spec

Buying points. Sending points to another person. Ads.

## Open questions

- None. Points are not earned for talking (owner's decision: it rewards spam).

## Depends on

Spec 13.

## Hand-in checklist

1. Not built or being built: yes.
2. One sentence, one feature: yes.
3. Every rule checkable, every number in Settings: yes.
4. No screens or technology: yes.
5. Cases cover 2, large, change, no room: no. Rooms don't affect the balance.
6. Doesn't change rooms or reveal distance: yes.
7. Nothing from "cannot do today": no. It needs permanent storage.
8. Cut line leaves something out: yes.
9. Guesses marked and mine decided: yes.

\newpage

# Feature: Betting on poll results

Author: Ethan Sisitsky (owner). Date: 2026-11-14. Format version: 2.

## In one sentence

A member can stake points on which answer will win a room poll, and the bets pay out only if the poll gets at least 5 votes.

## Why it belongs in this app

You're betting on what the people around you think, which you can only guess by knowing the crowd you're standing in.

## Rules

1. When a poll is open, a member of its room with an account can stake between `bet_min` and `bet_max` points on one answer.
2. When a member stakes, the points leave their balance at once, and they cannot change or take back the stake.
3. When the poll closes, the stakes on losing answers are shared among the stakes on the winning answer, in proportion to each stake, rounded down. Each winner also gets their own stake back.
4. When a poll closes in a tie, or nobody staked on the winning answer, every stake is returned.
5. When a member who staked leaves the room before the poll closes, their stake is returned and their stake no longer counts.
6. When the poll closes with fewer than `bet_min_votes` votes, every stake is returned.

## What a person can do, and what they are told

- Can do: stake points on one answer of an open poll.
- Is told: their own stake; when the poll closes, what they won or got back.

## Cases

1. Given a room of 6 where all 6 vote, Ana stakes 100 on "yes", Ben stakes 300 on "yes" and Cal stakes 200 on "no", when "yes" wins, then Ana gets 150 and Ben gets 450.
2. Given a room of 3, Ana stakes 100 on "yes", when the poll closes with 3 votes, then Ana gets her 100 back.
3. Given a room of 300 where the poll ends 150 to 150, then every stake is returned.
4. Given Dee stakes 200 and walks off into another room, then she gets 200 back.
5. Given a room of 2 where a poll gets 2 votes, then every stake is returned.
6. Given Eli has no room, then he cannot stake.

## Must not happen

- Points created out of nothing: the total paid out must not exceed the total staked.
- A stake changing or adding a vote. Stakes and votes are separate.

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| bet_min_votes | 5 (owner) | Fewest votes a poll needs for bets to pay out |
| bet_min | 10 points (guess) | Smallest stake |
| bet_max | 1,000 points (guess) | Largest stake |

## What it uses, keeps and reveals

- Uses: room membership, the account.
- Keeps: stakes until the poll closes.
- Reveals: nothing about who staked what.

## Limits check

Yes: needs accounts (spec 13). No money is involved, since points can't be bought.

## Cut line

Rules 1, 2, 3, 4, 6. Leaves out returns on leaving.

## Demo

Five phones in one room all vote, two stake on each side, the poll closes, and the winners' balances go up.

## Not in this spec

Betting on games. Seeing other people's stakes.

## Open questions

- Should a member be able to stake on a poll they created? Lean no.

## Depends on

Specs 1, 13, 14.

## Hand-in checklist

1. Not built or being built: yes.
2. One sentence, one feature: yes.
3. Every rule checkable, every number in Settings: yes.
4. No screens or technology: yes.
5. Cases cover 2, large, change, no room: yes.
6. Doesn't change rooms or reveal distance: yes.
7. Nothing from "cannot do today": no. It needs accounts.
8. Cut line leaves something out: yes.
9. Guesses marked and mine decided: no. The open question is still open.

\newpage

# Feature: Two-player games

Author: Ethan Sisitsky (owner). Date: 2026-11-14. Format version: 2.

## In one sentence

A member challenges another member of their room to checkers or blitz chess, for an optional points stake, and the game continues even if their rooms change.

## Why it belongs in this app

You can only challenge someone who is physically near you right now.

## Rules

1. When a member challenges another member of their room, they choose a game from `game_list` and a stake from 0 to `stake_max`.
2. When the challenged member accepts within `challenge_life`, the game starts and both stakes leave their balances.
3. When a member is already in a game, they cannot start or accept another.
4. When either player ends up in a different room, the game continues between them. Neither player's room changes because of the game.
5. When a player has had the app closed for `forfeit_after`, they lose.
6. When a player takes longer than `move_limit` for one checkers move, they lose.
7. When chess is played, each player has `chess_clock` in total for all their moves. Their clock runs only on their turn, and when it reaches zero they lose.
8. When a game ends, the winner gets both stakes. A draw returns each stake.
9. When a game is played, it follows the standard rules of that game.

## What a person can do, and what they are told

- Can do: challenge, accept, decline, move, resign.
- Is told: challenges to them, each move, and the result. The room is told who won.

## Cases

1. Given Ana and Ben in a room of 2, when Ana challenges Ben to checkers for 200 and he accepts, and Ana wins, then Ana gets 400.
2. Given Cal and Dee play chess, when Cal has used 5 minutes in total on his moves, then Dee wins.
3. Given a room of 200, when Eve challenges Finn, then only Finn is told the challenge.
4. Given Ana and Ben are playing, when Ben walks off and ends up in a different room, then the game continues.
5. Given Ben closes the app at 4:00 and hasn't reopened it by 4:02, then Ana wins.
6. Given Eli has no room, then he cannot challenge anyone. If he was already in a game, it continues.
7. Given Fay and Gus both challenge Hal at the same moment, then Hal can accept only one.

## Must not happen

- A game moving a player into another room.
- A dropped signal of a few seconds losing the game.

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| game_list | Checkers, chess (guess) | Games that can be chosen |
| stake_max | 1,000 points (guess) | Largest stake |
| challenge_life | 60 seconds (guess) | Time to accept a challenge |
| forfeit_after | 2 minutes (owner) | Time with the app closed before losing |
| move_limit | 5 minutes (guess) | Longest time for one checkers move |
| chess_clock | 5 minutes (owner) | Each player's total time for all their chess moves |

## What it uses, keeps and reveals

- Uses: room membership (only to make a challenge), the account.
- Keeps: each game until it ends.
- Reveals: who played whom and who won, to the room they're in.

## Limits check

Yes for stakes: needs accounts (spec 13). Games without stakes need nothing.

## Cut line

Rules 1 to 4 and 9 with checkers only and no stakes. Leaves out chess, stakes and time limits.

## Demo

Two phones play a blitz chess game. One walks off down the hall and the game keeps going until a clock runs out.

## Not in this spec

Blackjack (spec 20). Watching other people's games. Chat inside a game.

## Open questions

- None. Blackjack is spec 20.

## Depends on

Spec 14 for stakes. Otherwise none.

## Hand-in checklist

1. Not built or being built: yes.
2. One sentence, one feature: yes.
3. Every rule checkable, every number in Settings: yes.
4. No screens or technology: yes.
5. Cases cover 2, large, change, no room: yes.
6. Doesn't change rooms or reveal distance: yes. The game follows the players; their rooms don't change.
7. Nothing from "cannot do today": no. Stakes need accounts.
8. Cut line leaves something out: yes.
9. Guesses marked and mine decided: yes.

\newpage

# Feature: Private threads

Author: Ethan Sisitsky (owner). Date: 2026-11-14. Format version: 2.

## In one sentence

A member spends points to open a private thread with one other member of their room, and it ends once both have left that room.

## Why it belongs in this app

It's a side conversation with someone standing in the same place as you, and it disappears when you both move on.

## Rules

1. When a member opens a thread with another member of their room, it costs `thread_cost` points.
2. When a thread is open, only its two members are told its messages.
3. When both members have left the room the thread began in, the thread ends and its messages are gone. A merge into another room does not count as leaving.
4. When either member closes the thread, it ends at once for both.
5. When a member already started `max_threads` open threads, they cannot start another.
6. When either member is muted (spec 11), they cannot send in the thread.
7. When a member reports the other from inside a thread, it counts as a report under spec 11 and the thread ends.

## What a person can do, and what they are told

- Can do: open a thread, send in it, close it, report the other member.
- Is told: that a thread was opened with them and by whom (app-given name), its messages, and when it ends.

## Cases

1. Given Ana and Ben in a room of 2, when Ana opens a thread for 100 points, then only Ben is told its messages.
2. Given a room of 200, when Cal opens a thread with Dee, then the other 198 are told nothing.
3. Given Ana leaves the room and Ben stays, then the thread stays open. When Ben leaves too, it ends.
4. Given Ben closes the thread, then Ana is told it ended and can't send.
5. Given Eli has 3 threads open, then he cannot start a fourth.
6. Given Fay has no room, then she cannot open a thread.

## Must not happen

- A thread's messages kept after it ends.
- Anyone besides the two members being told a message.

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| thread_cost | 100 points (guess) | Cost to open a thread |
| max_threads | 3 (guess) | Most open threads one member can start |

## What it uses, keeps and reveals

- Uses: room membership, messages, the account.
- Keeps: the thread's messages until it ends.
- Reveals: to the other member, that this person opened a thread with them.

## Limits check

Yes: needs accounts (spec 13) for points. The brief also lists direct messages as "does not fit", which the owner has overruled.

## Cut line

Rules 1 to 4. Leaves out the thread limit, mutes and reporting.

## Demo

Three phones in a room. One opens a thread with another. The third sees nothing. Both walk off and the thread is gone.

## Not in this spec

Keeping adults and under-18s apart (owner's decision: no birth year; reporting, spec 11, is the protection). Sending pictures.

## Open questions

- Should the other member have to accept first? Lean no, since closing is instant.

## Depends on

Specs 11, 13, 14.

## Hand-in checklist

1. Not built or being built: yes.
2. One sentence, one feature: yes.
3. Every rule checkable, every number in Settings: yes.
4. No screens or technology: yes.
5. Cases cover 2, large, change, no room: yes.
6. Doesn't change rooms or reveal distance: yes.
7. Nothing from "cannot do today": no. It needs accounts.
8. Cut line leaves something out: yes.
9. Guesses marked and mine decided: yes.

\newpage

# Feature: Badges

Author: Ethan Sisitsky (owner). Date: 2026-11-14. Format version: 2.

## In one sentence

An account earns badges at fixed milestones, and members of its room are told them next to its app-given name.

## Why it belongs in this app

Names are new in every room, so a badge is the one thing that follows you from place to place.

## Rules

1. When an account's lifetime points earned reach a value in `points_badges`, it earns that badge.
2. When its games won reach a value in `wins_badges`, it earns that badge.
3. When it has earned badges, members of its room are told them with its app-given name.
4. When the account turns badges off, nobody else is told them.
5. When a badge is earned, it is never lost, even if points are spent.

## What a person can do, and what they are told

- Can do: turn showing badges on or off.
- Is told: their own badges and when they earn one; other members' badges.

## Cases

1. Given Ana has earned 4,800 points in total, when she wins 200 more, then she earns the 5,000 badge and her room is told.
2. Given Ana spends 3,000 points, then she keeps the badge.
3. Given Ben has badges off, then the 199 others in his room of 200 are told none of them.
4. Given Ana moves to another room, then its members are told her badges with her new name.
5. Given Cal has no account, then he has no badges.

## Must not happen

- A badge lost by spending points.
- A badge bought.

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| points_badges | 5,000, 20,000, 100,000 (guess) | Lifetime points for each badge |
| wins_badges | 10, 50, 200 (guess) | Games won for each badge |

## What it uses, keeps and reveals

- Uses: the account, room membership.
- Keeps: badges, permanently.
- Reveals: a member's badges to their room, which could let someone recognize the same person in another room.

## Limits check

Yes: needs accounts (spec 13).

## Cut line

Rules 1, 3, 5. Leaves out game badges and turning them off.

## Demo

Give an account 5,000 points, and the other phone in the room sees the badge.

## Not in this spec

Badges for messages sent (they'd reward spam). Badges for private threads.

## Open questions

None.

## Depends on

Specs 13, 14. Rule 2 needs spec 16.

## Hand-in checklist

1. Not built or being built: yes.
2. One sentence, one feature: yes.
3. Every rule checkable, every number in Settings: yes.
4. No screens or technology: yes.
5. Cases cover 2, large, change, no room: yes.
6. Doesn't change rooms or reveal distance: yes.
7. Nothing from "cannot do today": no. It needs accounts.
8. Cut line leaves something out: yes.
9. Guesses marked and mine decided: yes.

\newpage

# Feature: Room leaderboards

Author: Ethan Sisitsky (owner). Date: 2026-11-14. Format version: 2.

## In one sentence

Each member is told the top members of their current room by points, by games won, and by wins at each game.

## Why it belongs in this app

It ranks the people standing around you right now, not strangers across the world.

## Rules

1. When a room has members with accounts, they are ranked by lifetime points earned, by games won, and by wins at each game in `game_list`.
2. When members are told a board, it lists the top `board_size` of each.
3. When two members tie, the one who reached the value first ranks higher.
4. When a member joins or leaves, the boards change within one update.
5. When a member has badges turned off (spec 18), they are left off the boards.

## What a person can do, and what they are told

- Can do: nothing.
- Is told: the boards for their room, and their own rank on each.

## Cases

1. Given a room of 2 where both have accounts, then both are told a board of 2.
2. Given a room of 250 with 90 accounts, then each member is told the top 5 of the 90.
3. Given Ana is first on points and leaves, then the second becomes first within one update.
4. Given Ben has no account, then he is not on any board, but he is told the boards.
5. Given Cal has no room, then he is told no boards.

## Must not happen

- A board that includes people outside the room.
- A board that ranks private threads.

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| board_size | 5 (guess) | How many members each board lists |

## What it uses, keeps and reveals

- Uses: room membership, the account.
- Keeps: nothing beyond what specs 14 and 16 keep.
- Reveals: each ranked member's points earned and games won, to their room.

## Limits check

Yes: needs accounts (spec 13).

## Cut line

Rules 1, 2, 4 with points only. Leaves out the game boards.

## Demo

Three phones with accounts and different points see the same board, ranked.

## Not in this spec

App-wide boards. A "most private threads" board.

## Open questions

None.

## Depends on

Specs 13, 14. The game boards need spec 16.

## Hand-in checklist

1. Not built or being built: yes.
2. One sentence, one feature: yes.
3. Every rule checkable, every number in Settings: yes.
4. No screens or technology: yes.
5. Cases cover 2, large, change, no room: yes.
6. Doesn't change rooms or reveal distance: yes.
7. Nothing from "cannot do today": no. It needs accounts.
8. Cut line leaves something out: yes.
9. Guesses marked and mine decided: yes.

\newpage

# Feature: Blackjack table

Author: Ethan Sisitsky (owner). Date: 2026-11-14. Format version: 2.

## In one sentence

A member opens a blackjack table in their room, and up to 6 members of the room play hands together against the app as dealer.

## Why it belongs in this app

The table is the people standing around you, so a group in the cafeteria plays the same hands together and sees each other win and lose.

## Rules

1. When a member opens a table, members of the same room can take a seat until `max_players` are seated.
2. When a room has a table, no member can open a second one.
3. When a hand is about to start, each seated player has `bet_window` to stake between `bj_bet_min` and `bj_bet_max` points. Anyone who doesn't stake sits out that hand. Any room size can play for points (owner's decision).
4. When the hand is dealt, players act one at a time in seat order and may hit, stand or double. Each has `turn_limit` per turn, after which they stand.
5. When the dealer plays, it hits on 16 or less and stands on every 17.
6. When a player beats the dealer, they get their stake back plus the same again. A blackjack pays `blackjack_pays`. A tie returns the stake. A loss loses it.
7. When each hand starts, the cards are a fresh shuffle of `decks` decks.
8. When a seated player leaves the room, they finish any hand they are in by standing, and lose their seat after that hand.
9. When two rooms merge, the table continues, and members of the merged room can take free seats. When a room splits, the table goes with the part that keeps the room's chat.
10. When no players are seated for `table_idle`, the table closes.

## What a person can do, and what they are told

- Can do: open a table, take or leave a seat, stake, hit, stand, double.
- Is told: who is seated, every card dealt to every player and the dealer, whose turn it is, and each player's result. Members not seated are told that a table is open and how many seats are free.

## Cases

1. Given a room of 2, when Ana opens a table, Ben sits and both stake 100, and Ben beats the dealer, then Ben gets 200 back.
2. Given a room of 40, 6 players are seated, when Cal tries to sit, then he cannot.
3. Given Dee stakes 200 and her hand of 20 beats the dealer's 18, then she gets 400 back.
4. Given Eli stakes 100 and is dealt blackjack, then he gets 250 back.
5. Given Fay doesn't act within 30 seconds, then she stands.
6. Given Gus walks off mid-hand into another room, then his hand stands, the hand finishes, and his seat opens.
7. Given Hal has no room, then he cannot open a table or sit.
8. Given Ivy and Jo try to take the last seat at the same moment, then exactly one gets it.

## Must not happen

- A player acting out of turn.
- Points paid that don't match rule 6.
- A player seeing cards before they're dealt.

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| max_players | 6 (owner) | Seats at a table |
| bet_window | 15 seconds (guess) | Time to stake before a hand |
| bj_bet_min | 10 points (guess) | Smallest stake |
| bj_bet_max | 500 points (guess) | Largest stake |
| turn_limit | 30 seconds (guess) | Time per turn before standing |
| blackjack_pays | 3 to 2 (guess) | Payout on a blackjack |
| decks | 6 (guess) | Decks in each shuffle |
| table_idle | 2 minutes (guess) | Time with no players before the table closes |

## What it uses, keeps and reveals

- Uses: room membership, the account.
- Keeps: the table and the current hand, until the table closes.
- Reveals: each seated player's cards, stakes and results, to the other players.

## Limits check

Yes: stakes need accounts (spec 13). Also, Apple rates frequent simulated gambling 18+, even with points that can't be bought. A blackjack table will very likely push the whole app's rating to 18+, which would shut out the 14 to 17 year olds. The owner has accepted this risk.

## Cut line

Rules 1, 2, 4, 5, 6, 7 with no points. Leaves out stakes, doubles, merges and splits.

## Demo

Three phones in one room sit at a table, play a hand, and each sees everyone's cards and results.

## Not in this spec

Splitting pairs. Insurance. Side bets. Betting on other players' hands.

## Open questions

- Should a player be able to take a seat mid-hand and wait? Lean yes.

## Depends on

Specs 13 and 14 for stakes. Otherwise none.

## Hand-in checklist

1. Not built or being built: yes.
2. One sentence, one feature: yes.
3. Every rule checkable, every number in Settings: yes.
4. No screens or technology: yes.
5. Cases cover 2, large, change, no room: yes.
6. Doesn't change rooms or reveal distance: yes.
7. Nothing from "cannot do today": no. Stakes need accounts.
8. Cut line leaves something out: yes.
9. Guesses marked and mine decided: yes.

# Feature: Oldest rooms board

Author: the lead, for the owner. Date: 2026-11-14. Format version: 2. Revised the same day after intake review C (`review-c-board-location-share.md` in this folder).

**Whose each line is.** "(owner)" is the owner's decision, of 2026-11-14 unless dated. "(lead)" is the lead's answer of 2026-11-14 to the reviewer's questions. "(C)" is reviewer C's finding. A line with no mark stands from the first version, as the lead's default.

The idea is the owner's: "Old rooms will be something of value" (owner), and "a leaderboard of the oldest rooms" is one of the four things they chose for a spec. The sentence the first version gave in quotation marks, about a leaderboard for most points and oldest rooms, is the record's paraphrase and not the owner's words (C).

It needs no account, no points and nothing kept after a restart. It needs a room to have a call sign, which is a spec of its own: `06-room-names.md` in this folder.

## In one sentence

Anyone with the app open can see the oldest rooms alive now, each by its call sign and its age, and nothing about where a room is or who is in it.

## Why it belongs in this app

A room lasts only while people stay together, which is the one thing this app has that no other chat has. The board is where that shows, and a reason to open the app.

## Rules

1. A room's age is the time since the room began, as the room already records it. Nothing else adds to it, and nothing resets it while the room lasts.
2. A room is listed only while it has at least `BOARD_MIN_MEMBERS` live members (lead; C).
3. A room is listed only while a message was delivered in it less than `BOARD_QUIET_LIMIT` ago.
4. The board is the `BOARD_SIZE` oldest listed rooms, oldest first. Two that began at the same moment are in the order the server made them.
5. An entry is a place on the board, the room's call sign, and its age in whole minutes. Nothing else.
6. Anyone with the app open can see the board, with a room or without. What they see is at most `BOARD_REFRESH` old.
7. A member whose room is listed is told which entry is theirs, and its place among all listed rooms when it is below the board.
8. Apart from rule 7, nothing on the board depends on where the reader is.

## What a person can do, and what they are told

- Can do: look at the board.
- Is told: the entries, and rule 7 for their own room. A member is not told when their room enters or leaves the board, and never why it left (C: a pause is never shown as the cause).

## Cases

`BOARD_MIN_MEMBERS` is 5, `BOARD_QUIET_LIMIT` 30 minutes, `BOARD_SIZE` 10, `BOARD_REFRESH` 60 seconds. "Talking" means a message in the last 10 minutes.

1. "Kilo 7", "Echo 42" and "Tango 3" began at 09:00, 10:30 and 11:15. Each has 6 live members and is talking. At 12:00 the board lists them in that order, at 3 h 0 min, 1 h 30 min and 45 min.
2. A room of 2 live members that began at 08:00 and a room of 5 live members that began at 11:00, both talking. At 12:00 the board lists only the room of 5.
3. A room of 200 that began at 11:00 and a room of 5 live members that began at 10:00, both talking. The room of 5 is first, and neither entry holds a count.
4. A talking room has 6 members, of whom 4 closed the app two minutes ago. It is not listed (lead; C).
5. A merge: "Kilo 7" and "Tango 3" become one room at 12:05. At 12:06 the board has "Kilo 7" at 3 h 6 min and no "Tango 3", and the people who were in "Tango 3" are told that entry is theirs.
6. A split: 5 of the 9 live members of "Kilo 7" walk away together for a minute. "Kilo 7" is still listed at its full age. The 4 left behind are in a new room at 0 min, not listed.
7. An even split: "Kilo 7" has 12 live members and becomes two groups of 6 for a minute. One group is "Kilo 7" at its full age, and the other is a new room at 0 min. It holds only once the change to merges has landed (C).
8. The last message in "Echo 42" was at 12:00:00. A board made at 12:30:00 or later does not hold it. A message at 12:40 puts it back, at 2 h 10 min.
9. Six phones are left open in one room from 23:00 to 07:00 and nobody sends anything. At 07:00 the room is alive and 8 hours older, and it has been off the board since 23:30.
10. One phone: at 12:00 every member of a listed room but Ben closes the app. By 12:03 the room is off the board, and by 12:32 it has ended, though Ben's app never closed.
11. Every member of "Tango 3" closes the app at 13:00. By 13:31 the room has ended. Two of them open the app on the same spot at 14:00: they are in a new room at 0 min (C: its call sign is left to that spec's rest).
12. No room: Cy sees the board, and no entry is marked as his.
13. Ana's room is 14th of 40 listed rooms. She sees the 10 oldest, and is told her room is 14th.
14. Two listed rooms began at the same calculation. The one the server made first is above the other (C).
15. "Tango 3" is absorbed at 12:05:00. A board shown to anyone at 12:06:01 or later does not hold it (C: rule 6's second half).
16. Ana, 20 m from a listed room, and Cy, with no room 300 km away, open the board in the same second. Apart from the mark on Ana's own room, they see the same board (rule 8).
17. After a restart the board is empty until a room qualifies again.

## Must not happen

- An entry holding a place, a distance, a count, a member's name or anything a member typed.
- A new room taking the age of a room that ended.
- A person learning from the board that a listed room is near them without being in it.
- Anything won by a place on the board.

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| `BOARD_SIZE` | 10 (guess) | How many rooms the board lists |
| `BOARD_MIN_MEMBERS` | 5 (guess); 2 on the team's server for the hackathon (C) | The fewest live members a listed room has |
| `BOARD_QUIET_LIMIT` | 30 minutes (guess) | How long after its last message a room stays listed |
| `BOARD_REFRESH` | 60 seconds (guess) | The oldest a board shown to a person may be |

## What it uses, keeps and reveals

- Uses: room membership (that a room is alive, when it began, how many live members), a room's call sign, and of messages only when the last one was delivered in each room. No position.
- Keeps: the time of the last message in each living room. Nothing once a room ends or the server restarts.
- Reveals, from the board alone: that a room of that call sign exists somewhere among everyone using the app, how long ago it began, that it has at least `BOARD_MIN_MEMBERS` live members, and that someone spoke in it in the last `BOARD_QUIET_LIMIT`. Not where it is, how many are in it, or who.
- Reveals, to a person who is in a room: its call sign, and so whether it is on the board. A person gets into a room by walking to it, or from anywhere with the made-up-position screen, which is in every build: a new id that reports within 1 km of a room is in it within 5 seconds (C). So a person can look for a listed room by trying spots until the call sign matches. Once inside, the record already says a member can be placed to within metres by watching the room change. The board is a public list of rooms known to hold five or more, to be talking, and to have been together for hours (C).
- Reveals, to a former member: whoever was once in a room knows its call sign and roughly where it was, and can watch from anywhere whether that group is still five or more and still talking (C).
- A room can be matched by its age as well as its call sign, since a member is told when their room began. And a merge shows: one entry stops while another goes on (C).
- Never, from the board: where any one member is.

## Limits check

No. The board is lost at a restart, with every room.

## Where it meets the decisions

All the owner's, 2026-11-14, unless a line says otherwise.

- Rooms should be active, and after that people should be near each other (the record's entry for the owner, 2026-11-13), and a board of the oldest rooms: rule 3 with rule 1 is those two together, so what the board counts is told to the owner and not asked (C).
- The older room survives a merge, and the merged room carries its age: its entry goes on unbroken and the absorbed room's ends (case 5).
- A room whose members all have the app closed no longer loses a merge: it keeps its age for up to 30 minutes, and by rules 2 and 3 it is off the board meanwhile.
- An even split keeps the room with one half at random, when each half has at least two people with the app open: the entry goes with that half (case 7).
- A room cannot be wider than 1 km (the owner's, 2026-11-14 and 2026-11-15): an old room that is full turns people away into a younger room beside it. An old room can no longer grow past 1 km by absorbing others. Rooms that meet become one only when everyone of one is within 900 m of everyone of the other; otherwise they go on side by side, each with its own age. So at a gathering wider than that the oldest room is not the gathering's one room, a younger room beside it never takes its age, and the oldest room can be the small one in the corner (the room width limit, built 2026-11-15).
- A board lists only those who chose to be listed, by order and a rough tier: that was said of a board of people. Rooms are listed here without anyone choosing, because no person is named, with rule 2 as the guard (lead; C).
- From the lead's notes: a member counts for 30 minutes after their phone last reported, and a member left alone leaves after about a minute. So a room ends when it is absorbed, at a restart, or about a minute after it is down to one member who still counts. One phone cannot keep a room. Two left open can, all night.

## Accepted for now

- **The board is empty after a restart,** and the server is restarted after every change to what it and the app say to each other. During the hackathon no room will be older than the last landing (lead; C).
- **The results of the older-room rule are accepted for the team.** The owner accepted them for now, and the lead noted beside that they were to be looked at again when points and leaderboards are designed: this is that look. Size does not count and a room can be brought to a group that never walked to it, so two members of an older room can end a younger listed room's entry by standing in it, from anywhere with a made-up position. A room whose people have all closed the app can also be walked into and walked off with, age and all (the merge design's question 9). Both go on the list of what to settle before real users (lead; C).
- **Rooms are listed without anyone choosing** (lead; C), as above.
- **Pressure to stay.** With five as the least, the fifth live member cannot leave or pause without taking the room off the board, and a room lasts the night only if phones stay open. That is what people will do (C). It stays among the team while the made-up-position screen is in the build.
- **An entry can blink.** Counting live members, a room at exactly the least leaves the board for one refresh when one phone misses a report (C).
- **Whether small rooms are ever on a public board** once there are real users: one line for the list of what to settle before then. The number itself is a setting (C).

## Cut line

Rules 1 to 6 and 8 (lead; C). It leaves out only rule 7: a member's own room is not marked, and its place below the board is not told.

## Demo

On the team's server, where `BOARD_MIN_MEMBERS` is 2: four browser tabs as two pairs 2 km apart, the second pair placed a minute after the first, one message sent in each. The board on any tab shows two call signs, the older first. About 30 seconds once the rooms exist. Moving one pair onto the other leaves one entry, with the older age, a minute later.

## Not in this spec

- A board of people or of points. Ethan's Room leaderboards ranks people in a room, and "only those who chose" applies to it directly (C).
- A record that outlasts a room or a restart: it needs storage that lasts, which points will bring.
- Talk time, where only minutes with conversation count: the real alternative to rules 1 and 3, which waits for points (C).
- A count on an entry, and a board of rooms near you.

## Open questions

None is the owner's, and none blocks a builder.

- A rough size on an entry, such as "over 50". Lean no: it is one more thing to match a room by.

## Depends on

- A room's call sign (`06-room-names.md`, not built).
- The change to merges (`t3/preserve-conversations-on-merge`, not landed), for case 7 and for a room with every app closed keeping its age (C).
- Rooms that last and record when they began (built), and the way a feature follows rooms (landed). By the reviewer's reading, that way need not change: a feature is told of every room that begins and ends and of every delivered message, and can keep its own list.
- Two things a builder should know (C): the board is not one room's state and is shown to a person with no room, so the app's way of keeping a feature's state by room does not serve it; and it is the first screen a person goes to besides the conversation.
- The owner's approval, as for any whole feature.

## Hand-in checklist

1. Not built or being built: yes.
2. One sentence, one feature: yes.
3. Every rule checkable, every number in Settings: yes.
4. No screens or technology: yes.
5. Cases cover a room of 2 (2), a large room (3), the room changing (5, 6, 7, 11), no room (12), the same moment (14, 16): yes.
6. Doesn't change rooms or tell a distance: yes. It gives people a reason to change rooms themselves, which "Accepted for now" says.
7. Nothing from "cannot do today": yes.
8. Cut line leaves something out: yes, rule 7 only.
9. Guesses marked, and the lead's decided: yes.

Length: about 300 words from the one sentence to "Cases", within the format. The whole is long because the reviewer asked for what it gives away and what is accepted to be written down.

Read for it: `review-c-board-location-share.md` in this folder; `docs/DECISIONS.md` (the older-room rule lands; the six merge defaults; recognisable only by choice); `docs/specs/002-core-loop.md` (rules 6c, 6f and 15, cases 11, 12 and 14 to 20b, "Accepted for now"); `docs/zones/rooms.md`; `apps/server/src/featureRooms.ts`; `docs/plans/merge-joins-design.md` (sections 2, 7 and 13).

# Structure

Phase 2 of the app's redesign. Written by the lead, 2026-11-14, from the inventory (`..\phase1\inventory.md`), the brief (`..\phase1\brief.md`) and the specs. The stack is already settled (the lead's choice of 2026-11-13, under the owner's delegation), so this phase is only the structure: what a person comes to do, in order of importance, and the one page laid out state by state. It says what the page must tell and allow in each state. It does not say where anything sits or what it looks like: that is what phase 3's directions are for.

## What a person comes to do

Ranked by what the app is for, not by today's screen. Numbers in brackets are inventory entries.

1. **Find out whether they are with anyone.** In a room or not, how many, who. It is the answer the app exists to give, and it changes without the person doing anything (34 to 49, 50 to 53).
2. **Read what the people around them are saying** (88 to 97).
3. **Say something,** and know it went (80 to 87).
4. **Know who they are here.** Their name is given, and changes with the room (54, 71 to 79).
5. **Notice when things change under them:** moved to another room, another room merged in, people came or went, the room ended (39 to 46, 60 to 64).
6. **Understand why nothing is happening, and what would change it:** nobody near, location refused, no position, no connection, opened somewhere else (5 to 12, 17 to 32, 33, 34).
7. **Tell people apart** in a room of strangers under made-up names (52, 53).
8. **Get a rough sense of the room's size** (56 to 58).
9. **Take another name,** a few times (73 to 77).

The developer's tools, the debug screen and the made-up position, are for developers and stand apart from the design (112 to 118). No path of a person's may lead into them: today two sentences about location send a person there (8, 9), and the redesign ends that.

## The page

There is one page and no navigation. Its parts, named by what they do:

- **Standing:** where the person stands with the app when that is not simply "fine": looking for a position, location refused, connecting, reconnecting, offline, opened somewhere else. It exists only while there is something to say, and what it says always includes what happens next or what the person can do.
- **The room:** who is here, how many, which one the person is, the room's size. It is one glance away at all times and never scrolls off with the conversation. In a large room it is a count that opens the full list.
- **The conversation:** messages, how each of the person's own is going, and the few lines that are not messages (the room changed).
- **The composer:** writing and sending. It says why when it cannot work.

Two things open over the page and close again: the full list of members, and the person's own name with the way to take another. On Android the system's back closes either.

## The page, state by state

For each state: the one thing the person must learn within a second, what they can do, and what must not be there.

| | State | Must learn at once | Can do | Must not |
|---|---|---|---|---|
| 1 | First open, before location is asked | What the app does and that it needs their location; what others will and will not see | Go on, to the system's question | Ask the system's question before saying this. Today the question comes at once (5) |
| 2 | Looking for a position | That the app is finding where they are | Wait | Show a moving mark before a second has passed (B5) |
| 3 | Location refused | That the app cannot work without it, in plain words | Open the phone's settings | Send them to a developer's screen (8). Offer "try again" when the system will not ask again |
| 4 | No position found | That the phone could not tell where it is, and the app keeps trying | Wait; nothing else is honest | Blame the person |
| 5 | Position reported, room not yet known | That an answer is coming | Wait | Look like "nobody near" |
| 6 | Nobody near | That they are in no room, and what ends that: someone with the app coming near | Wait. Whether there is anything else to do is the owner's question below | Estimate the wait. Invent people. Look like an error |
| 7 | Just placed in a room | That they are now with N people, and who they are here | Read; write | Bury this under a welcome |
| 8 | A quiet room | Who is here; that nothing has been said | Say the first thing | Cheer them on |
| 9 | A room talking | The conversation; their own messages apart from others' | Read; write; scroll back | Move what they are reading (principle 4) |
| 10 | A very large room | How many; that the list is one press away | Open the list | Draw 200 names in the room's part |
| 11 | People came or went | That the room is not the same people, quietly | Nothing needed | A line in the conversation for every arrival in a large room |
| 12 | Another room merged in | That more people can now read what they write | Nothing needed | Hide it: it changes who is listening |
| 13 | Moved to another room | That this is a different room, that they have a new name, and that the earlier conversation is gone | Carry on; the message they were writing is kept (40) | Let it look like the same room. Today nothing says it (40) |
| 14 | The room ended; no room again | That the room ended, and why nothing is said now | Wait | Look like state 6 with no word about what happened |
| 15 | Alone in a room | That nobody else is here now and a message would reach nobody (42) | Wait; write anyway | Say "delivered" as though someone read it (89) |
| 16 | Their own message: on its way, sent, refused, not delivered | Which, on the message itself | Retry a failed one, on the message | A state shown only by colour |
| 17 | Reconnecting | That the connection dropped and is returning; the room is still shown | Read; whether to write is doubt D5 | Hide the room |
| 18 | Offline | That the server cannot be reached and the app keeps trying | Wait | Let Send look as if it works |
| 19 | Opened somewhere else | That this app is no longer the one in use, and how to use it here | Take it back here | Leave a dead end |
| 20 | Their name: asking, changed, no more left | Their name now; that no more changes are left in this room | Ask again while any are left | Hide their own name, ever (principle 6) |
| 21 | The keyboard open | The newest message and what they are typing | Type; send | Cover the composer, or pad it twice (the brief's list of what a person checks on a phone) |
| 22 | Very large text; a narrow screen | Everything above, with nothing cut | The same | Truncate a name the person needs to tell someone apart |

## What the design needs that the app does not hold today

A direction may count on the first group. The second needs the server to tell the phone something new. The third is a product decision.

**The app alone can do it**

1. A step with one sentence before the location question (state 1).
2. A way to the phone's settings after a refusal (state 3).
3. A moment of joining, of being moved and of losing the room: the phone is already told which it is (60) and treats them alike.
4. Who arrived and who left, kept long enough to say quietly: the phone is told (61, 62) and forgets at the next update.
5. That another room merged in, for the members of the room that survives (63).
6. How many messages arrived below while reading older ones (principle 4).
7. A second cue for each member, a colour or a shape, worked out from the member's key (principle 6).
8. Retrying a failed message on the message itself (principle 3).
9. Announcements for a screen reader (principle 2).

**The server has to say something new**

10. The longest message the server accepts: the phone is never told, lets a person write 2,500 characters and refuses afterwards (N14).
11. How many name changes are left (N15).
12. That a person was moved by a merge or a split, as against simply entering a room (64): today they are told only "you are in this room now".
13. Whether anyone was connected to receive a message (N16).

**Product decisions, each with the lead's recommendation**

14. **Is there anything for a waiting person to do?** No app studied has an answer. Recommended: nothing but an honest line now; being told when someone comes near needs notifications, which the day's setup cannot do.
15. **What a person keeps when they are moved.** As built, the old conversation is gone at once. Whether any of it stays readable is part of the rules for movement, which are the owner's and not decided. Recommended: design state 13 for "gone", and say so on the page.
16. **A pending move** (N13): the server knows a person is about to be moved and tells nobody. Recommended: leave it untold; a warning that may not come true is worse than none.
17. **The app's name on the page** (D18): there is none decided. Recommended: the page carries no name until there is one.

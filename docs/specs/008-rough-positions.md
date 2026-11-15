# Feature: Rough positions

Author: the lead, for the owner. Date: 2026-11-14. Format version: 2. Revised the same day after intake review B, which is kept outside the repository.

**Whose each line is.** "(owner)" is the owner's decision of 2026-11-14. "(lead)" is the lead's answer of 2026-11-14 to the reviewer's questions. "(B)" is reviewer B's finding. "(put to the owner)" is a default that waits for their word. A line with no mark stands from the first version, as the lead's default.

The owner chose this for a spec by its number in a list of six (owner). "Ignoring a position the phone itself says is very inaccurate" is the record's wording of the item, not the owner's sentence, and "Today every reported position is used", which the first version quoted, is not in the record (B).

**It touches which readings place a person,** and so how rooms are formed. The owner's yes to build it is what it needs; it has no question of its own (lead).

**The least version is rules 1, 2 and 4. Rule 3 and the number wait for a real phone** (lead). Rule 6, the made-up figure, is built with the least version, since without it the feature can only be checked by tests (B). Rule 5 is built with it once the owner has agreed its sentence; until then such a person is told as in rule 4. On the Android emulators a phone asked the rough way answered with nothing at all (`docs/ANDROID-SETUP.md`, "The emulators"), so the assumption this spec rests on, that such a phone answers with a rough reading, is in doubt.

## In one sentence

A reading that the phone itself says is rougher than a set limit is treated as no position, so it never places or moves anyone.

## Why it belongs in this app

A room is the people around you. A reading that may be a kilometre off puts a person in a room with people who are not around them, and can pull together two rooms that are not together.

## Rules

1. When a reading comes with the phone's own figure for how accurate it is, and the figure is more than `MAX_POSITION_ERROR`, the reading is not used: the person is treated exactly as if the phone had found no position (the owner's "no position, no place" then applies; lead: not a question).
2. A reading whose figure is `MAX_POSITION_ERROR` or less, and a reading with no figure, are used as today.
3. *Waits for a real phone.* When a reading is too rough, the app asks the phone once more, for its sharpest reading, within `POSITION_WAIT`, and uses that one if it is within the limit. If none comes in time, the person is told as in rule 4 (B).
4. While a person's newest reading was too rough, they are told "Your phone's position is too rough to put you in a room. The app keeps trying." (the owner's, 2026-11-15): a different thing from permission refused and from no position found.
5. When a reading is too rough and the phone is allowed only an approximate position, the person is told instead "The app needs precise location to put you in a room. Your phone gives it only an approximate position: allow precise location in your phone's settings." (lead; B; the words the owner's, 2026-11-15).
6. A made-up position can carry a made-up figure, and is then judged like a reading. Without one it is used as today (lead; B).

The phone decides alone: the figure never leaves it, and other people are told nothing new (lead; B).

## What a person can do, and what they are told

- Can do: nothing.
- Is told: rule 4 or rule 5, for as long as it is true.

## Cases

`MAX_POSITION_ERROR` is 500 m. Cases 3 and 4 are rule 3's and wait with it.

1. Ana is in a room with Ben. Her phone gives a reading it says is good to 30 m: it is used, as today.
2. Ben's phone gives a reading 600 m from his last one, good to 800 m. It is not used: Ben stays in the room at his last used position, and no hold starts.
3. Cy's first reading is good to 900 m. The app asks again and gets one good to 25 m within 10 seconds: that one is reported, and the first is not.
4. Cy's first reading is good to 900 m, and the second ask brings nothing within 10 seconds: nothing is reported, and Cy is told his position is too rough, not that none was found (B).
5. A reading good to exactly 500 m is used. One good to 501 m is not.
6. A room of 2, with nobody else within 1 km: every reading Ben's phone gives from 12:00 is rougher than 500 m, with the app open. By 12:02 Ana sees him as away. By 12:31 he has no room and is told his phone's position is too rough to put him in a room (the owner's, 2026-11-15), and a minute later Ana has no room either.
7. A room of 200: within half a minute, 20 members' phones each give a reading rougher than 500 m that lies 400 m from the crowd. Nobody's room changes and no hold starts.
8. The room changing: Dee's last used reading was 20 m from two members of her room. She walks toward another room and her readings turn rougher than 500 m for two minutes. For those two minutes she stays a member of the room she was in (B: where the reading was).
9. No room: Eli's only reading is good to 2,000 m. He stays with no room, is paired with nobody, and is told the position is too rough, not that nobody is near.
10. Fay opens the app for the first time in a basement where every reading is good to 1,200 m: nothing is reported. At 12:05 a reading good to 40 m comes: she is placed at the next calculation, as anyone is.
11. Gus allowed only an approximate position, and his reading is good to 2,000 m. Nothing is reported, and he is told the app needs precise location to place him (lead; B).
12. A reading with no figure is used. A made-up position with no figure is used.
13. Hal sets a made-up position with a made-up figure of 800 m: nothing is reported, and he is told as in rule 4. He changes the figure to 30 m: it is reported (lead; B).

## Must not happen

- A reading rougher than the limit placing a person, moving them, pairing them or joining two rooms.
- A rough reading keeping a person live, or restarting their 30 minutes.
- A person told that nobody is near, or that permission was refused, when the cause is a rough reading.
- A made-up position with no figure refused.
- The phone's figure sent to the server or to another phone (lead; B).

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| `MAX_POSITION_ERROR` | 500 m (guess; waits for a real phone) | The roughest reading, by the phone's own figure, that is still used |
| `POSITION_WAIT` | 10 seconds (as the app has it today, in no spec's settings) | How long the phone is given for one report's reading, rule 3's second ask included (B) |

## What it uses, keeps and reveals

- Uses: position, and the phone's own figure for how accurate each reading is. Today the app throws that figure away.
- Keeps: nothing. The figure does not leave the phone (lead; B).
- Reveals: nothing to other people, and nothing new to the server.

## Limits check

No.

## Where it meets the decisions and the work in flight

- "No position, no place" (owner): this spec says a very rough reading is no position and changes nothing else in that rule. Whether such a reading is proof that the person is still there is not a question: the owner turned down "an open app keeps its person present" with that decision (lead; B).
- The app asks the phone for a position good to about 100 m while two people share a room within 50 m: not touched and not cured. A reading good to 200 m is still used, and can still put a person in the wrong room. The record has that as "to settle at the first trial on phones", and the review queue has it as its item on the phone trial (B: the record does not say "queue").
- **The position diagnosis** (`t3/android-position-diagnostics`, being built): it is in the same two places this spec changes, where the phone is asked and where its answer becomes "no position". One builder for both, or the diagnosis first, never two at once (B). If it ends with the app asking the sharp way first or always, rule 3 has nothing left to do.
- **The change to merges** (`t3/preserve-conversations-on-merge`): nothing opposite in what it does, and a wild reading that bridges two rooms would now join their conversations, which this makes rarer. In files, both touch the position keeper's test, the chat screen and the wording: small conflicts, each side's lines kept (B).
- A room cannot be wider than 1 km (owner; decided, not built): they pull the same way (B).

## Cut line

Rules 1, 2 and 4 (lead). It leaves out the second ask (rule 3), so one rough reading costs that report; the sentence of its own for approximate location (rule 5); and the made-up figure (rule 6), which is built beside it all the same, as a tool to check and show it.

## Demo

On any phone or in a browser: set a made-up position with a made-up figure of 800 m, and the page says the position is too rough to put you in a room (the owner's, 2026-11-15). Change the figure to 30 m, and you are placed. About 30 seconds (lead; B). A real rough reading cannot be shown on demand.

## Not in this spec

- Asking the phone for a sharper reading all the time. The position diagnosis may bring it.
- Smoothing or averaging readings, or judging by how fast a person seems to move.
- Telling other people that a member's position is rough.
- Parked here from the location share (its first version's rule 12): showing a receiver the phone's accuracy figure. It needs the figure to leave the phone, which this spec does not do; if it is ever wanted, the share brings the figure to the server in its own change (lead; B's question 3).

## Open questions

None blocks a builder of the cut line.

- **What waits for a real phone, and why** (B). That a phone asked the rough way answers with a rough reading and not with nothing. That two asks fit in 10 seconds: the record notes a sharper fix can take longer. The number: 500 m sits between two kinds of reading the lead recalls and nobody here has seen. Until a phone has shown its figures, the feature is checked by tests and a made-up figure only.
- A person whose readings hover at the limit can show as live, away and live again. Lean: accept.

## Depends on

- Rooms that last (built).
- The position diagnosis first, or the same builder (B).
- The owner's yes to build, and their word on rule 5's sentence.

## Hand-in checklist

1. Not built or being built: yes. Spec 001 lists poor readings as not in it.
2. One sentence, one feature: yes.
3. Every rule checkable, every number in Settings: yes. `POSITION_WAIT` is now listed (B).
4. No screens or technology: yes.
5. Cases cover a room of 2 (6), a large room (7), the room changing (8), no room (9): yes.
6. Doesn't change rooms or tell a distance: no to the first. Fewer readings reach the calculation, so some people are placed differently, which is the point. The calculation's rules are unchanged, and the owner chose it for a spec.
7. Nothing from "cannot do today": yes.
8. Cut line leaves something out: yes.
9. Guesses marked, and the lead's decided: yes. The number is a guess that nobody is asked to pick before a phone has shown its figures (B).

Length: about 340 words from the one sentence to "Cases", against the format's 300. Rules 5 and 6 are the two additions the lead took from the reviewer.

Read for it: intake review B (kept outside the repository); `docs/DECISIONS.md`; `docs/ANDROID-SETUP.md` ("The emulators"); `docs/specs/001-room-clustering.md`; `docs/specs/002-core-loop.md` (rules 1, 2 and 15); `docs/PLATFORM.md`; `apps/mobile/src/lib/position.ts`; `apps/mobile/src/lib/positionSource.ts` (the 10 seconds); `packages/shared/src/protocol/position.ts`; the review queue's list of items.

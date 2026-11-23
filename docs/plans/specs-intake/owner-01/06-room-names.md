# Feature: Room call signs

Author: the lead, for the owner. Date: 2026-11-14. Format version: 2. Revised the same day after intake review A (`review-a-send-limit-room-names.md` in this folder), and once more for the lead's answer on the list: ten words, and two numbers never drawn.

The landed `docs/specs/004-room-names.md` is about the names of people. This spec is about the name of a room, and is titled apart from it (reviewer A).

**Whose each line is.** A line ending "(owner)" is the owner's decision of 2026-11-14. "(lead)" is the lead's answer of 2026-11-14 to the reviewer's questions. "(A)" is reviewer A's finding. "(put to the owner)" is a default that waits for their word. A line with no mark stands from the first version, as the lead's default.

The owner: "I want rooms and users to use different naming schemes to avoid confusion", and, picked from four schemes, "A call sign: \"Kilo 7\", \"Echo 42\", \"Tango 3\"" (owner).

## In one sentence

Every room has a call sign, a word from the radio alphabet and a number, which the server draws when the room begins and which stays with the room for as long as it lasts.

## Why it belongs in this app

Nobody makes or names a room here: it is a gathering. A call sign lets its people, and a board, speak of it without saying where it is.

## Rules

1. When a room begins, the server draws its call sign: one word of `CALL_SIGN_WORDS` and one whole number from 1 to `CALL_SIGN_MAX_NUMBER` that is not in `CALL_SIGN_SKIPPED_NUMBERS`, written "Kilo 7" (owner; the range and the numbers left out are the lead's).
2. A call sign is drawn, never a fact: the same draws give the same call sign wherever and whenever the room begins, and whoever is in it (lead).
3. No two living rooms share a call sign. The draw is among those that are free: neither in use nor resting. A second number is never added (lead).
4. A call sign rests for `CALL_SIGN_REST` after its room ends.
5. When none is free, the room gets the one that has rested longest. When none is resting either, it gets the first word of the list with the lowest number above `CALL_SIGN_MAX_NUMBER` that no living room has, and such a number skips nothing (lead; which result is the author's).
6. Nobody can change a room's call sign (lead).
7. A call sign stays with its room: with the survivor of a merge, with the part that keeps the room at a split, and with the half that keeps it at an even split. The other room's ends with it, and a new room draws its own.
8. A person is told their room's call sign with their room, however they came to be in it.
9. No word of `CALL_SIGN_WORDS` is in the lists people's names are made from, whatever the capitals (owner's requirement; A).

## What a person can do, and what they are told

- Can do: nothing.
- Is told: the call sign of the room they are in, for as long as they are in it.

## Cases

1. Ana and Ben have no room and are placed together. Both are told the same call sign, a listed word and a number from 1 to 99 that is neither 69 nor 88 (lead).
2. A room of 200 is "Echo 42". A newcomer is told "Echo 42".
3. Two rooms begin at the same calculation. Their call signs differ.
4. With every call sign but "Golf 9" in use or resting, the next room is "Golf 9" (A: one result).
5. Two servers are handed the same draws. One begins its first room at 09:00 at one spot, the other at 21:00, 5 km away, with other members. Both rooms have the same call sign (lead).
6. A merge: "Kilo 7", begun at 09:00 with 5 members, and "Echo 42", begun at 11:15 with 3, become one room. All 8 are told "Kilo 7", and no living room is "Echo 42".
7. A split: 5 of the 9 members of "Kilo 7" walk away together for a minute. The 5 are still in "Kilo 7". The 4 are in a new room with another call sign.
8. An even split: "Kilo 7" has 8 members, all with the app open, and becomes two groups of 4 for a minute. One group is still in "Kilo 7", and the other is in a room with another call sign. It holds only once the change to merges has landed (A).
9. Cy walks alone from "Kilo 7" into another room. With the new room he is told its call sign.
10. No room: Dee is told no call sign.
11. "Kilo 7" began at 09:00. Members arrive, leave and change their own names until 15:00. Every room state sent in those six hours says "Kilo 7" (lead).
12. "Echo 42" ended at 12:00:00. No room that begins before 18:00:00 is "Echo 42". One that begins at 18:00:00 can be (A: the boundary).
13. With `CALL_SIGN_MAX_NUMBER` set to 1, there are ten call signs: eight are in use, "Alfa 1" ended at 12:00 and "Bravo 1" at 12:30. A room that begins at 13:00 is "Alfa 1" (lead).
14. With `CALL_SIGN_MAX_NUMBER` set to 1, `CALL_SIGN_SKIPPED_NUMBERS` set to 2, and all ten call signs in use by living rooms, the next room is "Alfa 2" and the one after it "Alfa 3": a number above the maximum skips nothing (lead).
15. A room called "Kilo 7" ends, and the server restarts a minute later. A room whose draws give Kilo and 7 is "Kilo 7": nothing rests after a restart (A: one result).
16. A test reads `CALL_SIGN_WORDS` and both of the people's lists and finds no word in both.
17. With `CALL_SIGN_MAX_NUMBER` set to 3 and `CALL_SIGN_SKIPPED_NUMBERS` to 2, twenty rooms begin and none ends. Their call signs are the ten words with 1 and with 3, each once, and none has 2 (lead).

## Must not happen

- Two rooms alive with one call sign.
- A room's call sign changing while the room lasts.
- A call sign that follows from where or when the room began.
- A word in both the room list and a people's list (A: the part of "could be read as a member's name" that can be checked).
- A call sign with two numbers.
- A drawn call sign with a number that is left out (lead).

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| `CALL_SIGN_WORDS` | Alfa, Bravo, Delta, Echo, Foxtrot, Golf, Kilo, Tango, Uniform, X-ray: ten words (lead; put to the owner) | The words a call sign is drawn from |
| `CALL_SIGN_MAX_NUMBER` | 99 (lead) | The highest number drawn |
| `CALL_SIGN_SKIPPED_NUMBERS` | 69 and 88 (lead; put to the owner) | Numbers from 1 to the maximum that are never drawn. A number above the maximum, given by rule 5, skips nothing |
| `CALL_SIGN_REST` | 6 hours (guess) | How long after a room ends before its call sign is drawn again |

Ten words and 97 numbers give 970 call signs.

Left out of the radio alphabet because they read as a person, a people, a place or a drink: Charlie, Juliett, Mike, Oscar, Papa, Romeo, Victor, Yankee, Zulu, Hotel, India, Lima, Quebec, Whiskey. Also left out: November, because with a number it reads as a date, and Sierra, because it is also a given name (lead; put to the owner).

What the list may hold, written at its head for whoever changes it: no given name, no name of a people, no place or kind of place, nothing a person of 14 would mind their room being called, and no word from the people's lists (lead; A).

## What it uses, keeps and reveals

- Uses: room membership: that a room began, ended, or took in another.
- Keeps: each living room's call sign, and each ended room's until it has rested. Gone at a restart.
- Reveals: nothing about one person, but a call sign is the first thing about a room that a person can say aloud outside the app, and it outlasts every member's stay. Anyone told a call sign who then lands in a room knows they have found that group, and with the made-up-position screen they can look from anywhere by trying spots (A). It is told to members only; a feature that shows it to anyone else says so in its own spec.

## Limits check

No.

## Where it meets the decisions

- Rooms and users use different naming schemes (owner): rule 9 and its test.
- A room is named by a call sign (owner): rules 1 to 5.
- The older room survives a merge, and a merge joins conversations (owner): the surviving room keeps its call sign, and the people merged in keep their conversation and are told the call sign it now goes under.
- An even split keeps the room with one half at random, and is drawn only when each half has at least two people with the app open (owner, with the six merge defaults): the call sign goes with that half; otherwise both halves begin new rooms and draw.
- A person is recognisable from room to room only by choice (owner): a call sign belongs to the room and does not follow a person who leaves.

## Accepted for now

- **A room that lasts days keeps one call sign for all of them.** A person can ask for another name three times in a room; a room cannot, and a board would show its call sign to everyone. So the list holds only words nobody should mind, and a call sign that has become known stays on that group for as long as it lasts (lead; A).
- **Call signs can be put to rest on purpose.** People who begin rooms over and over, by pausing and resuming in turn or with made-up positions, rest one call sign each time. Rule 5 then cuts rests short. Nothing worse follows (A).

## Cut line

Rules 1 to 3 and 5 to 9: everything but the rest (rule 4). Without it a call sign is free the moment its room ends, and the first half of rule 5 has nothing to do (lead; A: the check of rule 9 stays in).

## Demo

Two phones placed together show the same call sign. About 10 seconds. For a second one, place two more phones together 2 km away.

## Not in this spec

- Members naming or renaming their room.
- Showing a call sign to anyone outside the room: the oldest-rooms board's spec does that, and says what it gives away.
- The other three schemes the owner was shown.

## Open questions

None blocks a builder.

Settled since the review, as the lead's answer, and no longer open:

- November is out of the list: with a number it reads as a date ("November 14"), and so as a fact about when the room began (lead).
- Sierra is out of the list: it is also a given name (lead).
- 69 and 88 are never drawn. The people's lists are held to every pair, not only every word (A); here the pair is a word and a number, and people of this age read something into those two (lead).

Still open:

- The ten words wait for the owner's reading, which is on the review queue and replaces the reading by a person of 14 to 22 (lead). One the author would have them look at twice against what the list may hold: Delta, a kind of place. It stays in the list until the owner has read it (lead).
- `CALL_SIGN_REST` is a guess, there so that a room that has just ended is not taken for a new one with its call sign, in the room or on a board.

## Depends on

- Rooms that last (built).
- The change to merges (`t3/preserve-conversations-on-merge`, not landed): rule 7's even split is not true on `main`, where an even split ends the room, and that change rewrites the files a room's call sign is added to, so this is built after it lands (A).
- The owner's reading of the ten words and the two numbers left out (on the review queue).

## Hand-in checklist

1. Not built or being built: yes. A room has no name today.
2. One sentence, one feature: yes.
3. Every rule checkable, every number in Settings: yes. What the list may hold, under Settings, is for the person who writes the list, judged once, by the owner's reading; the app judges nothing, and its last clause is rule 9, which a test holds.
4. No screens or technology: yes.
5. Cases cover a room of 2 (1), a large room (2), the room changing (6 to 9), no room (10): yes.
6. Doesn't change rooms or tell a distance: yes.
7. Nothing from "cannot do today": yes.
8. Cut line leaves something out: yes, the rest only.
9. Guesses marked, and the lead's decided: yes.

Length: about 370 words from the one sentence to "Cases", against the format's 300. The call sign's corner cases (rules 3 to 5) are what the reviewer asked to be given one result each.

Read for it: `review-a-send-limit-room-names.md` in this folder; `docs/DECISIONS.md` (the owner's entries on room names, the call sign and the six merge defaults); `docs/specs/002-core-loop.md` (rule 6c, cases 13 to 19a); `docs/specs/004-room-names.md`; `apps/server/src/rooms/nicknameWords.ts` (none of the ten words is in either of the people's lists); `docs/plans/merge-joins-design.md` (section 2, the even split).

# Feature: Pause

Author: the lead, for the owner. Date: 2026-11-14. Format version: 2. Revised the same day after intake review B (`review-b-pause-rough-positions.md` in this folder).

**Whose each line is.** "(owner)" is the owner's decision of 2026-11-14. "(lead)" is the lead's answer of 2026-11-14 to the reviewer's questions. "(B)" is reviewer B's finding. "(put to the owner)" is a default that waits for their word. A line with no mark stands from the first version, as the lead's default.

The owner chose this for a spec by its number in a list of six (owner). The words "a way for a person to stop being placed in rooms for a while, without closing the app" are the record's, the lead's description of the item, not the owner's sentence (B).

**It touches who counts toward a room:** a paused person stops counting at once, where a closed app counts for 30 minutes. That is the owner's, and "at once" is written in as the default (put to the owner).

## In one sentence

A person can switch off being placed, so that they are in no room and their phone reports no position, until they switch it back on.

## Why it belongs in this app

Being in a room tells the people around you that you are near. Today the only way to stop that is to close the app, and even then you stay a member for 30 minutes.

## Rules

1. When a person pauses, their phone stops reporting its position, and reports none until they resume. A pause is never refused (lead; B).
2. When the server hears of a pause, the person leaves their room at the next calculation, with no hold, and the server forgets their last position (put to the owner).
3. The room is told they left as it is told of anyone who leaves. Nothing says they paused.
4. While paused, a person has no room, is paired with nobody and is counted in nothing.
5. A pause is kept on the phone: it lasts through closing and reopening the app, until the person resumes.
6. A person cannot resume until `RESUME_WAIT` after they paused (lead; B).
7. When a person resumes, their phone reports at once and they are placed as someone who has just opened the app: a new name and an empty conversation of their own, also in the room they left, where phones that stayed show their earlier lines under the new name (B).
8. A pause made with no connection stops the reports at once, and its wait runs from then. The server hears of it when the connection returns; until then the room sees a closed app.

## What a person can do, and what they are told

- Can do: pause; resume.
- Is told: before a pause takes effect, that their conversation and name in this room will be gone; while paused, that they are paused, have no room, that their position is not being reported, and how long until they can resume. Other members are told only that a member left, and later that one arrived.

## Cases

`RESUME_WAIT` is 2 minutes.

1. Ana, Ben and Cy are in a room. Ana pauses at 12:00:00. By 12:00:05 Ben and Cy are told one member left, and Ana's phone sends no report from then on.
2. A room of 2, with nobody else within 1 km: Dee pauses. Eli is told Dee left, and a minute later Eli has no room and the room has ended (B: the condition).
3. A room of 200: one member pauses. The other 199 are told one member left, and the room keeps its id and the time it began.
4. The room changing: Fay is being held for a move into another room when she pauses. She leaves her room at the next calculation and enters none.
5. No room: Gus and Hal have no room and stand 20 m apart. Gus pauses before Hal's first report. Hal stays with no room.
6. After case 1, Ana tries to resume at 12:01:00: she cannot, and is told one minute is left. At 12:02:00 she can (lead).
7. After case 1, Ana resumes at 12:10:00, 20 m from Ben and Cy, whose room has width to take her. At the next calculation she is in their room under a name she has not had there, her own conversation is empty, and on Ben's phone her lines from before 12:00 carry the new name (B).
8. After case 7, Ana pauses again at 12:10:05, five seconds after resuming. The pause takes effect, and she leaves the room at the next calculation (lead).
9. Ana pauses at 12:00:00, closes the app and opens it at 12:00:30: she is still paused, no report was sent, and she cannot resume until 12:02:00.
10. At the same moment: in a room of 3 with nobody else within 1 km, two members pause between the same two calculations. Both leave at once, and the third has no room a minute later (B: the condition).
11. Ana pauses with no connection at 12:00:00. Ben sees her as away after about a minute. Her phone reconnects at 12:05, still paused, and she leaves the room at the next calculation.
12. Ana pauses with no connection at 12:00:00 and tries to resume at 12:01:00, still with none: she cannot until 12:02:00 (B: rules 6 and 8 together).

## Must not happen

- A pause refused, for any reason (lead).
- A paused phone reporting a position: when the app reopens, reconnects or returns to the front.
- A paused person in a member list, paired or counted.
- A paused person placed again without their own action.
- A pause clearing something that follows the person: their count of name changes in a room, a limit on sending, a mute, or another member's block of them (B).

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| `RESUME_WAIT` | 2 minutes (guess) | How long after pausing before a person can resume |

## What it uses, keeps and reveals

- Uses: position, to stop reporting it; room membership.
- Keeps: on the phone, whether the person is paused and since when, until they resume. On the server, when each person last paused, for `RESUME_WAIT`, and no position of a paused person. A restart forgets the wait, which harms nothing (B).
- Reveals: nothing more than leaving and returning do. The room cannot tell a pause from walking away. On a return, phones that were there can tell the same person came back, since their earlier lines take the new name (B).

## Limits check

No.

## Where it meets the decisions

- "No position, no place" (owner): a pause is that rule chosen by the person, and applied at once in place of after 30 minutes.
- When a person is moved without a merge, the old conversation is gone, and the page says so (owner): the same holds for a pause, and the person is told beforehand.
- An activity ends when its people are no longer in one room (owner): a pause takes the person out, so their part in a game, a poll or a location share ends by that rule.
- A room cannot be wider than 1 km (owner; decided, not built): a person who resumes beside a room that is already as wide as allowed may not get back into it (B).
- Merges that join (owner): a person who resumes has no room, so they enter as a newcomer and are never merged (B).
- Nothing lets a person be found who did not choose to be: the lead's brief for these specs, not a decision in the record (B).

## Accepted for now

- **A new name without spending one.** A resume gives a new name and leaves the count of spec 004's three changes as it was. With the wait that is at most one new name every `RESUME_WAIT` (B).
- **A faster way to change room than walking.** A person with no room joins one at the next calculation, where a walker waits a minute. With the wait, a pause and a resume change room at most once every `RESUME_WAIT` (B).
- **An accidental pause costs two minutes,** and the conversation, which is why the person is told before it takes effect. It follows from the lead's answer that the wait sits on coming back.

## Cut line

Rules 1 to 7. It leaves out only the pause made with no connection (rule 8): such a person is treated as a closed app until they resume (lead; B: the wait stays in).

## Demo

Three phones in one room, with `RESUME_WAIT` set to 10 seconds. One pauses: within 5 seconds the other two show that a member left. Ten seconds later it resumes: it is back within 5 seconds under a new name. About 30 seconds.

## Not in this spec

- A pause that ends by itself after a set time.
- A pause that keeps the conversation or the name.
- Pausing by place, such as "never place me at home".
- Hiding from one person: that is the block.
- What leaving costs in an activity played for points: a pause makes leaving one tap, and each such spec says what it costs (B).

## Open questions

None blocks a builder.

- A pause with a timer. Lean no: a person who paused should never be placed again by surprise.
- `RESUME_WAIT` is a guess. Two minutes is long for a person who paused by mistake and short against someone leaving and rejoining to be noticed.

## Depends on

- Rooms that last (built). As the app stands, a person leaves a room only by being moved, or 30 minutes after their phone last reported: leaving by choice is new.
- It cannot be built as a feature that follows rooms, which can read a room and send to it and cannot take a member out. It goes in the rooms' own handling (B). By reading, not a run: the calculation need not change, since a person whose report is forgotten is not eligible at the next one.
- The change to merges landed first: it is rewriting four of the files this needs (B).
- The owner's word on rule 2.

## Hand-in checklist

1. Not built or being built: yes.
2. One sentence, one feature: yes.
3. Every rule checkable, every number in Settings: yes.
4. No screens or technology: yes.
5. Cases cover a room of 2 (2), a large room (3), the room changing (4), no room (5), the same moment (10): yes.
6. Doesn't change rooms or tell a distance: no to the first. It takes one person out of the count at their own request, at once, and a room of 2 ends a minute after one of the two pauses. The rules that place everyone else are unchanged. The owner chose it for a spec; rule 2 is put to them.
7. Nothing from "cannot do today": yes.
8. Cut line leaves something out: yes.
9. Guesses marked, and the lead's decided: yes.

Length: about 360 words from the one sentence to "Cases", against the format's 300. The extra is what B asked for in rules 1 and 7, and the marks that say whose each change is.

Read for it: `review-b-pause-rough-positions.md` in this folder; `docs/DECISIONS.md` (four things get a spec; no position, no place; the six merge defaults); `docs/specs/002-core-loop.md` (rules 1, 2, 6a, 6e and 15, cases 11 and 12); `docs/specs/004-room-names.md`; `docs/zones/rooms.md`; `apps/mobile/src/lib/positionKeeper.ts`; `apps/server/src/rooms/roomStore.ts` and the skip test in `packages/shared/src/room-step.ts` (read, not run).

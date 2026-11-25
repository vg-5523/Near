# Re-check of direction A, "Stream", after the fix round

Written by the critic of direction `a`, 2026-11-14, from `docs/plans/ui/phase3/critic-brief.md` and the first critique, `docs/plans/ui/phase3/critique/a/critique.md`. Narrow: the eight must-fixes, what the fix round broke, the scene `moved-typing`, and one judgement. Directions `b` and `c` were not opened. The designer's `NOTES.md` was read only after the measurements below were taken.

**Verdict: not ready to show yet. Seven of the eight must-fixes are cured. Four things are left, all small and all inside the designer's folder; the first comes from a rule written after the designer stopped.**

## What was measured, and on what

- Pages opened from disk in Chromaphore 156, headless, temporary profile, at a device pixel ratio of 1 (the first critique's run was at 1.25).
- Both sheets: `data-ready` true, `data-error` empty, `data-check` 0, 28 scenes, 28 frames, no red box, no resource fetched.
- **The data changed while I worked.** My first light load was on hash `5c88ffeb`. The scaffold's `scenes.js`, `model.js` and `RULES.md` were rewritten at 12:51, and both sheets are now on **`57d405a6`**. Every number below was taken on `57d405a6`, in both appearances. No number moved between the two hashes.
- Two experiments, in the page's memory only: every text's size and line height doubled (initials and the characters used as marks left alone, as the designer's notes say they would be), and every frame narrowed to 320.

Pictures, all on `57d405a6`:

- `docs/plans/ui/phase3/critique/a/recheck-sheet-light.png` and `docs/plans/ui/phase3/critique/a/recheck-sheet-dark.png`: the whole sheets.
- `docs/plans/ui/phase3/critique/a/recheck-rows/`: each sheet cut into ten rows of three frames, `light-row01.png` to `dark-row10.png`, with `light-head.png` and `dark-head.png` showing the hash.
- `docs/plans/ui/phase3/critique/a/recheck-experiment-text200-four-frames.png`: `before-location`, `no-room-again`, `moved-typing` and `merged-in` with text doubled. The whole sheet of that experiment is `docs/plans/ui/phase3/critique/a/recheck-experiment-text200-light.png`.

## 1. The first critique's must-fixes

| | Must fix | Now | The number that holds (light / dark) |
|---|---|---|---|
| 1 | Edge of the message field, 1.28 / 1.26 | **Cured** | 6.02 / 6.41 against the composer, 5.39 / 5.81 against its own fill. With a draft, 6.72 / 8.04 |
| 2 | Five states shared one picture; the bar said the wrong sentence first | **Cured** | Four pictures for the five states; the bar's bold line is the state's own sentence. `finding-position` and `finding-room` share one, as the scaffold forces. In `no-room` the sentence sits at 17 px in ink directly under the figure |
| 3 | At 200 % the first screen lost its button | **Cured** | By experiment, Continue sits at 819 to 871 on the 915 page. The text above it overflows its region by 167 px and has to scroll in the app; the notes say so |
| 4 | The waiting mark was three dots | **Cured** | A ring with a gap, 5.21 / 5.80 at its lowest (on the grey band). In `name-asking` the "›" stays and "Getting another name…" sits under the name |
| 5 | The accent sat inside the members' colours | **Cured** | Nearest member to the accent: 17.8 / 20.3 (were 13.1 / 11.6). Closest two members: 16.3 / 13.3 (were 10.7 / 9.8). Under simulated colour blindness the accent's nearest member is 9.4 / 6.6 (protanopia, magenta), where it was 0.2 |
| 6 | The name sheet's empty header | **Cured** | No header band, no rule. Close is 60.6 × 48 on the row of the mark and the name |
| 7 | The struck mark in `moved` was not the mark worn | **Cured, but see new must-fix 1** | Crimson and squared in `busy-twelve` and in `moved`; `previous.roomId` equals that room's id |
| 8 | The designer's pictures and notes were on old data | **Open again, not the designer's doing** | Both of the designer's pictures and the notes say `5c88ffeb`; the pages are on `57d405a6` |

## 2. What the fix round broke or introduced

**Nothing fails at the size drawn, in either appearance:**

- Touch targets: 96, all at least 48 high, the narrowest 60.6 wide, no two closer than 8.
- Text: 2,012 pieces outside a dimmed page, none under its ratio. Lowest 4.70 in light (a crimson name on the own tint), 5.17 in dark.
- Nothing cut, covered or overlapping; nothing hangs outside its parent.
- No word on screen from outside the model; every role is a real one.
- The CSS keeps the rules. One style is not on the rules' list of text styles, `font-variant-numeric: tabular-nums` on the time; React Native has it as `fontVariant`. Say so in the notes.
- At 320 wide (experiment) nothing fails either.

### New must-fixes

1. **Members' marks do not follow the rule written at 12:51.**
   - `RULES.md` now has "A member's second cue" (the lead's call): draw it from `cue`, `senderCue`, `room.readerCue` and `previous.readerCue`, and no longer hash member keys or room ids. `docs/plans/ui/phase3/mockups/a/direction.js` still hashes them (`cue()`, line 66, and its two callers). The designer's last save was 12:46.
   - What the hash draws today: the person's own mark has the same colour and shape as another member's in **19 of the 21 frames that have a room**. In `quiet-two` the room's only two members both wear a magenta disc. In `busy-twelve` and the frames built on it, the person and Plucky Wombat both wear a crimson square, a third speaker is crimson too, and six speakers share 5 pairs, where the first round drew 6.
   - Cure: map the model's numbers onto the 14 pairs. Rooms of 2, 6, 12 and 13 then repeat nothing. Say in the notes what happens past 14 (`merged-in` has 17, and the arrivals are numbers 14 to 18). Take the struck mark in `moved` from `previous.readerCue`, and give `no-room-again`'s old name its colour, which the model now holds.

2. **`merged-in` says the same sentence twice, 71 px apart.**
   - "Another room merged into this one. 5 more people are in it now." stands in the conversation at 604 to 646 and again on the composer's notice at 717 to 757: the same glyph, both bold, two lines each. It reads as a drawing fault.
   - The notice also takes 72 px from the conversation (595 against 667), and it tints the name row exactly as `name-changed` does, though the name did not change.
   - Cure: on the composer use the first sentence only, as `moved` already does (one line, 44 px), or draw the notice only while there is a draft or the keyboard is open. Tint the name row only when the name changed.

3. **At 200 % text, `no-room-again` cuts the sentence that says what ends the wait** (experiment; B13 asks for nothing lost or cut).
   - Element `.a-mid-text` inside `.a-void`. The 200 px figure does not give way, so "A room forms when someone else with the app is near you." loses the last two of its four lines, and the figure's top is cut too. `no-room` holds.
   - Cure: let the figure shrink or go first (`.a-place` is `flex-shrink: 0`), or let the column scroll.

4. **Retake the two pictures and the notes' hash** after 1 to 3.

### Worse than before, or new and small

- **The field grows from 48 to 49 high when a draft is typed** (the 2 px accent edge), in `keyboard-open` and `moved-typing`. The composer gets 1 px taller at the first character and the conversation shifts by 1 px. Keep it at 48.
- **`finding-position` shows three rings with a gap** on one screen: 20 px in the bar, 18 px in the band, 96 px in the column. If all three turn, that is three spinners. Say which one moves.
- **Send with nothing typed has no edge:** its fill is 1.18 / 1.16 against the composer. Its word is 5.35 / 6.16, and it is the state that cannot be pressed; the notes say so. It was a dashed edge at 5.50 before. Better to look at, lower by number.
- **A move or a merge now costs conversation until the next message is sent:** 52 px in `moved` and `moved-typing`, 72 px in `merged-in`.

### What the notes say that my numbers do not

- "About 22 messages a screen" in the room of 200: 21 wholly in view, in 667 px (12 before).
- The accent's nearest member under colour blindness is given for deuteranopia only (8.9 dark). Under protanopia it is lower: 6.6 dark, 9.4 light, both against magenta.
- The pressed look "1.80 dark" is against the page; on the bar and the composer, where presses happen, it is 1.67.
- "320 wide: not re-run": run here, nothing fails.
- "A better-mixed hash did no better": no longer the question, since the rule gives numbers.

Every other number in the notes that I could find on the page matched mine.

## 3. `moved-typing`

**Does a person who is typing learn at once that the room changed? Yes.** A notice with a 2 px accent edge (6.72 / 8.04) says "You're in a different room now." in bold 15 px, one row above the field: its words end 76 px above the field's top edge.

**That their name did? Yes, more quietly.** The row directly above the field, 8 px from it, wears the new mark and reads "Your name here is **Brisk Panda**." on a tint. The tint is 1.24:1, so the changed wording and the new mark carry it. The old name struck through above the new one is in the card in the conversation, which is wholly in view at this size.

**What the conversation keeps: 338 px of the 615-high page**, against 390 in `keyboard-open`, so the notice costs 52 px. It shows **no messages**, because the new room has none; the move's own block fills 282 px of the 338. Once messages come there is room for **6** at the busy room's 54 px each, against 7 in `keyboard-open`.

What else holds, and what gives:

- The field is at the same place in `keyboard-open` and in `moved-typing` (556 to 605), so the notice grows upward and the field does not move under the thumb.
- At 320 wide (experiment) the conversation keeps 301 px and the move's block (333) loses its first line off the top; the composer still says both things.
- At 200 % text (experiment) the conversation keeps 106 px and the card is out of view; the composer still says both things. This is the first place the direction runs out of room.
- **A question for the owner, not a fault of the drawing:** Send stays lit with the half-written sentence. One press sends words written for the old room to the strangers of the new one, and the notice is the only guard.

## 4. One judgement

All 56 frames were looked at again. **One frame would embarrass the direction: `merged-in`**, for the doubled sentence (new must-fix 2). After that, the three crimson marks in a row in `busy-twelve` are what an eye stops on, and the numbers of new must-fix 1 remove them.

Nothing else falls short of the finish asked for. The frames before a room, which were the weak side, now look finished and each says one thing first. The dark sheet is as finished as the light one. The plainest frame left is `no-position`: a grey dashed ring on an empty page. It is honest, and it is the least designed thing on the sheet.

## To tell the owner when comparing

These are the direction's nature, as this round left it:

- **The marks cannot identify anyone in a big room.** Fourteen colour-and-shape pairs: with the rule's numbers a room up to 14 repeats none, and the room of 200 repeats every pair at least 14 times.
- **Colour blindness still merges two members' colours:** olive and green are 3.9 / 5.6 apart under deuteranopia, orange and green 4.7 under protanopia in light. Shape, initials and the name are the backup.
- **Dense only when the room is big.** From 30 present, 21 messages a screen. The room of 12 still shows 12, and 7 with the keyboard open.
- **Changes are said twice, on purpose,** after a move or a merge: in the conversation and where the person types.

## What I could not check

- Anything on a phone or in React Native. New in this round: the ring with a gap is a border with one transparent side on a rounded box, and rotated; how Android draws that at 18 px is unknown.
- Motion: how the notice arrives, and which waiting ring turns.
- Real 200 % text and a real 320-wide screen. Both are experiments in the browser's memory.
- Whether the data changes again. It changed once under this run.

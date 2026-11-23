# Re-check of direction D, "Ledger", after its fix round

Written by the critic of direction D (Claude Fable 5.2), 2026-11-14, for the lead. Measured by script on `sheet.html?d=d` in both appearances, opened from disk in the Chromaphore browser (headless, temporary profile, 1920 wide, pixel ratio 1), and every one of the 56 frames looked at. Both pages are sound: `data-ready` true, `data-error` empty, `data-check` 0, 28 scenes, hash `7a178387`, the embedded face loaded. Sizes are CSS pixels. "Probe" means the direction's own `render` handed a changed copy of a scene's model, as in the first critique; a probe is not one of the 28 scenes. The designer's notes were opened after the measuring.

## Verdict

**Ready to show.** Nothing in the 28 scenes, in either appearance, must be fixed. Nine of the ten must-fixes are cured; the seventh is cured in the pictures and has one hole left on a phone 360 to 392 wide, which no picture shows and which should be closed before anything is built. The lead has one thing to decide: the word "Room" is the designer's own.

## 1. The first critique's must-fixes

| # | Was | Now | Number that holds |
|---|---|---|---|
| 1 | The reader's mark is a pause sign | **Cured** | Two bars in 0 of 21 scenes (was 13). The reader wears the twin discs in 13 scenes, the checker in 5, the disc with a diamond hole in 3, each cut out of a solid tile. None of the six shapes named (two bars, hollow square, three bars, plus, T, L) is left |
| 2 | Twins in a room of 17; the two most alike marks speak one after the other | **Cured** | 20 marks. 0 shared in every room of 20 or fewer; `merged-in` has 17 members, numbers 0 to 16, 17 marks. Consecutive speakers in `busy-twelve` are now 0.23 apart at the least (disc, and disc with a hole), was 0.18. The set's closest pair is still 0.18: see section 2 |
| 3 | The tiles read as a clock that is wrong | **Cured** | The minute stands after the word "Room" in the second row (y 103 to 129; the tiles were at y 46 to 74, under the phone's clock), with the age under it in all 19 scenes that show it. With the keyboard open it is not drawn at all |
| 4 | Send with nothing typed, 1.46 to 1 | **Cured** | The fill is 1.80 (light) and 1.71 (dark) against the page, and the control now has a 2 px edge at 16.4 and 13.0, a double rule at its foot, and a label at 9.1 and 7.6 |
| 5 | Leftovers on the empty plate | **Cured** | 0 stray pieces in the 7 scenes without a room. The plate holds two whole empty instruments: a tally line with five slots, 112 by 34, and a scale of four hollow cells, 74 by 22, at 6.88 and 5.97 against the plate |
| 6 | A long name of the reader's own breaks the top bar | **Cured** | `long-names`: the name control is 307.7 by 50, the sentence on two lines, ending 24 inside the control; the top bar is 156 with the inset. Probes: keyboard open, three lines, control 69 tall, top bar 117, nothing over anything; room of 200, three lines, top bar 175. Picture: `docs/plans/ui/round2/critique/d/recheck-long-own-name.png` |
| 7 | The facts line has nothing to spare | **Cured at 412, not between 360 and 392** | The reach sentence sits in a column 120 wide on two lines. `two-hundred`: 29 between the members control and the reach (was 24.0, the least allowed, with 1.2 hanging out); every other room has 79 or more. Probes: fits from 393 up and from 320 to 359. At 360 the scale bar, 139 wide, is in a column 96 wide: it hangs 43 outside its parent and lies 23 over the members control (8 over at 375). Picture: `docs/plans/ui/round2/critique/d/recheck-narrow-360.png` |
| 8 | Four things hang outside their parent | **Cured** | 0 of the four in 56 frames. The one piece past its parent is the bite of the bitten mark, 1.9, inside a mark that clips: nothing shows |
| 9 | Two notices can want the same place | **Cured** | Probe, a connection band and an arrivals strip at once: band y 154 to 196, strip 196 to 258, stacked |
| 10 | The members control shows no marks | **Cured** | Three marks at 14 px beside the tally and counts (one in the room of 2, two in `long-names`, none alone or with the keyboard open) |

**The hole in item 7, and its cure.** The designer's rule shrinks the scale bar's cells and drops the three marks only under 360 wide. At the 1 km cap the room of 200 needs 393 wide, and by the same arithmetic a room with 15 here and 2 away needs 362, so a full room at the cap does not fit from 360 to 392, which takes in the commonest Android width. *Cure:* use the 3 px cells, or drop the marks, whenever the room is at the cap and the phone is under 393 wide; or never let the bar be wider than its column.

## 2. What the fix round broke or made worse

Touch targets (111 in each appearance, none under 48 by 48, none nearer than 8), text contrast (1,436 pieces in each, lowest 5.09 light and 4.83 dark, both "35 away" on the pressed members control), cut or covered text, things outside the frame, and hue (12 computed colours in light, 13 in dark, every one with equal red, green and blue) all pass. `RULES.md` is kept: the dashed borders and the strike's thickness that the first critique listed are gone, and the three-line clamp is the one stand-in still there. What remains to report:

**For the lead to decide**

- **"Room" is the designer's own word,** drawn 20 times in 19 scenes, the only text on either sheet that is not in the model. It is listed in the notes as a request, with "since" as the other choice. It is what cures item 3.

**Worse than before**

- **The top bar is 154 with the inset, was 134.** The conversation has 673, was 694, and shows 11 whole messages in `busy-twelve` (was 12) and 21 in `two-hundred` (was 22). With the keyboard open 98 against 94, and 8 messages as before. An older room costs more: 156 from 1 hour, 164 from a day, 172 from a week (probes). Round 1's bar, which the owner asked to be more compact, was 169.
- **The reach sentence is 14 px condensed, was 15,** and always on two lines.
- **More marks are near each other.** As drawn here at 16 px, 9 pairs are under 0.30 (was 4) and the closest is still 0.18.
- **Send when it cannot send is a solid grey box** (2 px, 6.28 and 6.36), was a dashed outline. It differs from a live button by its grey and by having no double rule, and looks more pressable than it did.
- **In dark, the "opened elsewhere" band joins the top bar:** 1.08 to 1 against the plate, which is now light. In light it is 1.0, as it was.

**The marks.** Picture: `docs/plans/ui/round2/critique/d/recheck-marks.png`.

- **None is a control of this app and none is a letter.** Three are signs a person already knows. The wedge (number 17) is the signal-strength triangle of an Android status strip. The stack (13), two discs one above the other, reads as a colon beside a name in the dense room. The kite (15) is the diamond of a card suit. And cut out of the reader's tile, the disc, the twin, the stack and the three pips are dice faces: the reader's own mark in 13 scenes is a domino two. None of this stops the page being read; the wedge and the stack are the two I would swap.
- **Most alike:** the trapezoid (8) and the dome (12), both low mounds with a flat foot: 0.18 as drawn here at pixel ratio 1, 0.30 on exact geometry, the gap being how a 16 px shape lands on whole pixels. Next the arch (3) and the parallelogram (16), 0.20 and 0.21. The kite, the diamond and the lozenge are one shape at three widths, and the twin and the stack are one shape turned.
- The three marks on the members control are the disc, the checker and the diamond in 14 of the 18 scenes that show any, the room of 12 and the room of 200 alike, because numbers are handed out lowest first.

**The nameplate.**

- **Name or time?** A name, once it is framed or filled, from 1 hour on. Under 1 hour, which is most rooms, it is plain lettering, and "Room" is the faintest ink in the bar (14 px, 6.88 and 5.97) beside a minute at 21 px, so at a glance the eye still gets "16:02" over "38 minutes". It no longer reads as a clock that is wrong: it is a row down from the phone's clock, the word is there, and the age under it lets a person work it out (16:40 less 38 minutes).
- **The five standings** (the designer's `pictures\ages.png`, and my own in `docs/plans/ui/round2/critique/d/recheck-older-nameplates.png`): plain, framed and filled are plainly different and plainly rising. The fourth and fifth are the filled plate with one and two outer rules, 8 px larger each: more ornate in order, but a person who sees one room at a time must count rules to tell a day from a week. The largest step is at 4 hours; a week-old room differs from a 5-hour room by two thin lines.

## 3. The three scenes that changed

- **`two-hundred`, `reading-older`, `members-open` (8 hours 30 minutes):** yes, the old room looks worth more. Its nameplate is a solid plate, 86.9 by 30, the brightest block in the bar, against plain lettering for the 38-minute room; in the members sheet it is 115.4 by 41. Nothing else in the bar changes with age. Pictures: `docs/plans/ui/round2/critique/d/recheck-close-two-hundred.png` and `docs/plans/ui/round2/critique/d/recheck-close-busy-twelve.png`.
- **`long-names`:** the top bar holds the 40-character name. Numbers under item 6.
- **`merged-in`:** no twins. 17 members, numbers 0 to 16, no number held twice, 17 different marks; the five arrivals in the card are five different marks.

## 4. One judgement

No frame would embarrass the direction in front of the owner. Nothing is broken, nothing looks like round 1, and the buttons are plainly the direction's own. The risk is the other way: the pages without a room look bare.

The weakest three:

1. **`before-location`** (the first frame on both sheets): the bar holds two grey glyphs that mean nothing to a person who has never seen a room, and two thirds of the page under it is blank.
2. **`finding-room`:** its picture is the empty tally line with one hollow upright, which has to be explained, and its two sentences are `finding-position`'s in the other order, so it looks like the same frame twice.
3. **`reading-older`:** the "14 new messages" block lies across two lines and cuts both in the middle of a word, with no margin round it. Picture: `docs/plans/ui/round2/critique/d/recheck-close-new-messages.png`.

## Where the designer's notes and my measurements differ

| The notes say | Measured |
|---|---|
| The closest pair of marks is 0.21, disc and diamond; every other pair is 0.28 or more | Arch and parallelogram 0.21, and disc with arch, disc with bite, and disc with diamond 0.24 each, on exact geometry; trapezoid and dome 0.18 as drawn here |
| The minute is "smaller than the count" | The minute is 21 px and the count 20 px |
| Narrow phones: nothing overlaps | True at 320 and at 412, the widths the notes tried. Not from 360 to 392 |

Agreed: the heights (154, 673, 11 messages; 455 with the keyboard open), the long-name probes (117 and 436; 175 and 652), and every size of a pressed thing.

## What I could not check

- Text at 200 %, and anything on a phone: the marks at a phone's density, a pressed look.
- The standings from 1 to 4 hours, 1 to 7 days and 7 days on, the narrow widths, the long own name in other scenes and two notices at once exist only in my probes.
- I did not see the other directions, nor round 1.

## Files

In `docs/plans/ui/round2/critique/d/`, all new: `recheck.md`; `recheck-sheet-light.png` and `recheck-sheet-dark.png` (both sheets as they are now; the light one has my first strip of marks under the frames); `recheck-marks.png` (the twenty at 16 px and three times that, plain and as the reader's own); `recheck-older-nameplates.png`; `recheck-long-own-name.png`; `recheck-narrow-360.png`; `recheck-close-two-hundred.png`; `recheck-close-busy-twelve.png`; `recheck-close-new-messages.png`. The measuring used the first critique's `measure.js` and `measure2.js` unchanged, and a third script kept outside this folder.

# Re-check of direction E, "Lineage", after its fix round

Written by the critic of direction E (Claude Fable 5.2), 2026-11-14, for the lead. It follows `critique.md` and `measurements.md` in this folder, `docs/plans/ui/round2/critique/e/`; paths below are inside it unless they start with a drive letter. Judgements are the critic's own; nothing here is a decision.

**How.** Both sheets as they are now (`direction.js` and `direction.css` last written 15:57:22; 28 scenes, hash `7a178387`, `data-ready` true, `data-error` empty, `data-check` 0, 28 frames, no red box, typeface loaded, in both appearances), read by script in a headless Chromaphore browser with a temporary profile, at one CSS pixel to one device pixel. The first critique's `tools\measure.js` was run again unchanged. "Probe" means the direction drawn again in my own tab from a copy of a scene's model with one fact changed; it changes no file. The designer's `NOTES.md` was read after the measuring.

## Verdict

**Not ready to show.** All nine must-fixes of the first critique are cured. The fix round introduced five things that must be fixed; four are small, one is the age gauge again.

## 1. The first critique's must-fixes

| | Must-fix | Cured | The number that now holds |
|---|---|---|---|
| 1 | An old room breaks its gauge | Yes, as written | Inside the bar at every age: 310 ages probed from 0 to 8 weeks, and a year; the lowest piece ends at y 103 of 108. Never more than 6 pieces and 6 small squares. A minute: the cap alone. An hour: 1 bar. 7 hours: 1 thick bar, 1 square. A day: 1 ingot. 3 days: 3 ingots. A week: 1 stamped ingot. It changes up to 6 weeks 6 days and is the same after (6 weeks and 12 weeks draw alike). See new must-fixes 1 and 2 |
| 2 | A control's edge through the reach | Yes | Facts y 42 to 60, controls y 60 to 108: 0 shared, in all 21 bars. The bar is 108 with the inset |
| 3 | The long own name cut | Yes | `long-names`: the name alone, bold, on two lines, 34 of 34 high, 24 clear of the triangle |
| 4 | Silence without limit or order | Yes | 9 minutes 27 high, 10 minutes 27, 30 minutes 37, 1 hour 42, 8 hours 57; 62 from 12.8 hours on (a day and three days: 62). `busy-twelve`: three silences cost 51 (7 %; was 86, 12 %) |
| 5 | The first marks near twins | Yes | Room of 12: 0 pairs that are one shape turned or mirrored (was 4), 3 pairs one square apart (was 11). Room of 17: 0 and 6 (was 16) |
| 6 | A card's sentence touches Close | Yes | Words to Close: 19.9 at the least (`name-no-more`), 34.6 to 96.3 elsewhere; the body's edge is 12.0 from Close in every card |
| 7 | A card covers the newest message | Yes | The newest row ends 8.0 above the card in all 6 scenes with a card. Probe: 8.0 at 320 wide (cards 81 and 135 high) and with two 40-character names (card 152 high) |
| 8 | The field's box 34 high | Yes | 292 by 56, in 27 scenes |
| 9 | One mark for two arrivals | Yes | `people-changed`: 2 marks for 2 arrivals, 1 hollow mark for the one who left |

## 2. New must-fixes

1. **An older room does not look worth more, and at each change of unit it looks like less.** Scenes `two-hundred`, `reading-older`, `members-open` against `busy-twelve` and `moved`; probes. The line no longer thickens (2 in every room; the 8-hour room had 4), so age is now only the gauge, and the gauge is small. Drawn size under the inset: the 38-minute room 12 wide by 16 high; the 53-minute room 12 by 24, the tallest on the sheet; the 8 hours 30 room 20 by 18. At real size the two top bars differ by their words. By probe the gauge shrinks at every promotion: 59 minutes 12 by 24, then 1 hour 16 by 9; 5 hours 50 is 32 by 36, then 6 hours 20 by 11; 23 hours 32 by 32, then 24 hours 24 by 12; 6 days 18 hours 24 by 59, then a week 26 by 12. Three days (three ingots) looks like more than a week (one). A day's ingot and a week's differ by 2 pixels of width (20 against 22, both 6 high) and by a slot (14 by 1 against 4 by 2): alike at real size. *Cure:* a room one unit up must look plainly heavier than the fullest room of the unit below. One way: keep one piece of every unit already passed under the cap, each plainly larger than the last, so the stack only ever grows; give the day and the week different heights, not different slots. Pictures: `pictures\recheck\probe-age-gauge-1x.png`, `pictures\recheck\probe-age-gauge-3x-light.png`, `pictures\recheck\close-top-bars-3x-light.png`.

2. **The gauge's row of small squares runs into the name control.** No scene shows it (their ages are 20 seconds, 20 to 53 minutes and 8 hours 30); by probe, both appearances. The row is centred on the line at x 20 and the name control begins at x 32. Five squares are 32 wide (x 4 to 36): the fifth lies 4 over the control's edge, on its stroke and 2 inside. Six are 39 wide (x 0.5 to 39.5): the sixth is wholly inside the control. Four touch the stroke (0.5). It happens at 2 hours 50 to 59 minutes and the same in hours 3, 4 and 5; in hours 11, 17 and 23; and from a week on, whenever 5 or 6 days have passed since a whole week. *Cure:* keep every piece left of x 28 (squares 3 wide at a pitch of 4, or two rows of three), or start the controls at x 40. Pictures: the "2 h 50", "23 h" and "13 days" cells of `pictures\recheck\probe-age-gauge-3x-light.png`.

3. **`moved` and `moved-typing` draw the old name struck beside the new one twice.** Once in the new row of the conversation (the names at y 528; y 252 with the keyboard) and again in the card 270 below it (y 798; y 522), with the same two marks, and "No messages yet" between them: one event, three notices in a frame. It looks like a fault. *Cure:* the pair in one place at a time: while the card is open the row keeps only its drawing on the line, or the card keeps only its sentence.

4. **The merge row has no limit and is louder than any message.** `merged-in`, and by probe. It draws a mark for every arrival: 5 arrivals 77 high, 17: 100, 40: 123, 150: 284 (39 % of the conversation, 8 whole messages left). Its sentence is the only two-line bold text in the list (14 at weight 600, ink) and starts at x 48, where every message's words start at x 68 (64 in the room of 200). *Cure:* at most six marks, as the arrival row does; the sentence at the messages' edge; once it is history, the arrival row's grey.

5. **"here." alone on a line in the room of 200.** `two-hundred`, `reading-older`, `members-open`, both appearances: the sentence needs 182 on one line and its place is 175 wide, so it breaks as "You are Daring Pangolin / here." It fitted on one line before the triangle was added. *Cure:* when the sentence does not fit on one line, break before the name or draw the name alone. Picture: `pictures\recheck\close-top-bars-3x-light.png`.

## 3. Worse than before, not must-fix

- **Height:** the conversation keeps 727 of 915 (was 733) and 451 of 615 with the keyboard open (was 457; round 1's best was 455). Messages in view are unchanged: 12, 27 and 8.
- **320 wide, by probe:** still no sideways scrolling. But the name sentence is now cut: in the busy room "here." is lost (needs 51 of 34); in the room of 200 the name itself ("You are / Daring…", needs 68); the 40-character name (needs 68). The reach sentence is shortened in every scene (before: only in the room of 200).
- **A long name while another is being asked for, by probe:** three lines need 49 in the control's 46; the last line sits 1.5 into the underline.
- **Rows that are not messages add four left edges** to the messages' 68: the merge sentence at x 48, the moved names at 74, the joined name at 77, two arrivals' sentence at 80. Only a departure's sentence stands at 68.

Run again and still passing, both appearances: 110 presses, none under 48 by 48 or closer than 8; 707 pieces of text in view, none failing, lowest 4.92 light (the age) and 6.54 dark; marks lowest 3.19 light and 3.84 dark; nothing cut but the refused message, on purpose; nothing outside its parent but the two scrolling lists; one hue (41 degrees light, 40 dark) on the line's pieces, the gauge, the age's words, the nearest room's cell and the merged room's branch, every other value a true grey; nothing from the rules' "out" list, and the sibling selector is gone. The one word of the designer's own is "old".

## 4. The questions asked

- **Do the six ages look plainly different?** Enlarged three times, yes. At real size a minute, an hour and three days do; seven hours, a day and a week are each a cap over one thick piece.
- **Worth more, or only more?** Neither, reliably. Inside one unit it reads as more. Across units it reads as less (must-fix 1).
- **Could a person say what the gauge means without being told?** That it has to do with age, yes: "38 minutes old" stands beside it in the same brass. What a piece is worth, or which of two rooms is older, no.
- **Do the kept rows hold up in a busy transcript?** Probe, rows moved in among the messages: `pictures\recheck\probe-rows-kept-light.png`. An arrival or a departure holds: 26 high, grey, quiet. The merge row crowds (must-fix 4). A busy hour of two merges, an arrival, a departure and two silences costs 240 of 727 and leaves 9 whole messages of 12. The joined and moved rows appear only in empty rooms, floating mid-page.
- **The room of 200 against the 38-minute room:** no (must-fix 1).
- **`long-names`:** the top bar holds the 40-character name whole.
- **`merged-in`:** 17 members, 17 marks, no two one shape even turned or mirrored. The closest are 6 pairs of 136 one square apart; one such pair, Glad Pelican and Serene Koala, stands side by side among the five arrivals. Picture: `pictures\recheck\probe-members-of-17-and-12-2x-light.png`.

## 5. The judgement

**A frame that would embarrass it?** None is broken. `moved` is the nearest, because the doubled pair looks like a bug in the one notice the owner has already praised. Nothing reads as generic: no pill, no bubble, no indigo. The in-room frames have the finish asked for; the pages before a room do not.

**Commit history, a developer's tool?** Still so, and slightly more than before. `merged-in` now draws a merge as a version-control graph does: a side line with its own cap curving into the main line, a bold one-line message beside it. The two top-bar controls with their triangles read as a pair of drop-down selectors, a toolbar's idiom, and a triangle pointing down promises a menu below where a sheet rises from the bottom. Against that, marks of 20 give the column something like faces. The other in-room frames read about as before.

**The weakest three frames:**

1. `no-position` (with `finding-position`, `finding-room` and `permission-refused` close behind): one sentence and a 24-pixel mark over about 600 pixels of bare page; the new "empty instrument" is an 18 by 5 dashed box that at real size reads as a rendering fault.
2. `moved` (and `moved-typing`): one event told three times, the name pair twice.
3. `two-hundred`: the sheet's only old room. Its gauge is 20 by 18, "here." hangs alone in the bar, and only the words say it is thirteen times older than the busy room.

## 6. Against the designer's notes, and beside the direction

- *The seam is "in words in the card".* The card still draws both names and both marks (must-fix 3).
- *"Nothing hangs out of the bar."* True of the bar; the squares cross into the name control (must-fix 2).
- *The six ages "each draw differently (seen by probe)".* Enlarged, yes; not a day against a week at real size.
- *The merge row holds "the marks of everyone who arrived".* It does, without a limit (must-fix 4).
- Every size, height, gap and contrast in the notes agrees with mine.

**Faults of the scaffold, for the lead:** `room.ageText` counts hours for ever, so a week's ingot stands beside "168 hours old"; no scene is older than 8 hours 30 or between 53 minutes and 8 hours 30, so neither a promotion nor an ingot is on the sheet the owner will judge old rooms from; no scene has a kept row with messages after it.

**Not checked:** anything on a phone; text at 200 %; the absorbed side of a merge, which is described and not drawn.

## Pictures

In `pictures\recheck\`: both sheets (`sheet-light.png`, `sheet-dark.png`) and the same cut into rows of three frames in `rows\`; the six ages at twice size (`probe-six-ages-2x.png`); thirteen ages at real size and three times (`probe-age-gauge-1x.png`, `probe-age-gauge-3x-light.png`, `probe-age-gauge-3x-dark.png`); the silences (`probe-silences-9m-10m-30m-1h-8h-3d.png`); the kept rows (`probe-rows-kept-light.png`); three top bars and the foot of `merged-in` (`close-top-bars-3x-light.png`, `close-merged-in-foot-3x-light.png`); the members of the rooms of 17 and 12 (`probe-members-of-17-and-12-2x-light.png`).

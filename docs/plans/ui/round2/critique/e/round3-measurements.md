# Direction E, "Lineage", round 3: the critic's measurements

Written by the round-3 critic (Claude Fable 5.2), 2026-11-14. Sections 1 to 9 were written before opening the designer's `NOTES.md`; sections 10 and 11 after, and they say so. It follows `measurements.md` and `recheck.md` in this folder, `docs/plans/ui/round2/critique/e/`; paths below are inside it unless they start with a drive letter. "Before" means the last numbers the round-2 critic wrote, in `recheck.md`.

**How.** `sheet.html?d=e` in both appearances and `one.html?d=e`, opened from disk in a headless Chromaphore browser with a temporary profile, one CSS pixel to one device pixel. The round-2 critic's `tools\measure.js` was run again unchanged (press sizes, contrast, cuts, overlaps, words, colours). `round3-tools\measure3.js` reads what is new: the bar, the gauge, the two piles, the figures and their colours. `round3-tools\probe3.js`, with the round-2 `tools\probe.js`, draws the direction again in my own tab from a copy of a scene's model with one fact changed; those results are marked "probe" and change no file. `round3-tools\colours.py` works out contrast and the colour-blindness figures from the colour values. The direction's files as measured: `direction.js` and `direction.css` last written 17:02:44.

## 1. The pages are sound

Both appearances: `data-ready` true, `data-error` empty, `data-check` 0, no address error, 32 scenes, 32 frames, no red box, hash `67b9a433`, the embedded typeface loaded.

## 2. What the first brief measures, run again

| | Light | Dark | Before |
|---|---|---|---|
| Things that can be pressed | 129, none under 48 by 48, none closer than 8 | the same | 110, none failing |
| The message field | 292 by 50 | the same | 292 by 56 |
| Text in view | 829 pieces, none failing; lowest 4.92 (the room's name and its age, brass on paper) | 829, none failing; lowest 6.54 | 707, lowest 4.92 and 6.54 |
| Marks that carry meaning | lowest 3.19 (the faint grey: dotted lines, ticks, the old room's line, Send when off, the empty head) | lowest 3.83 (a red block on a raised ground) | 3.19 and 3.84 |
| Text cut | only the refused message, held to 3 lines on purpose | the same | the same |
| Outside its parent | only the two scrolling lists | the same | the same |
| Words not from the model | "old" after the age, as before | | the same |
| Smallest text | 12 ("Getting another name…"); 12.5 for the time, the status words and the reach | | 12 |

Nothing that passed in `recheck.md` fails now on these counts. The five must-fixes of `recheck.md`:

| `recheck.md` must-fix | Now |
|---|---|
| 1. An older room looks like less at each change of unit | Cured. Section 5 |
| 2. The gauge's small squares run into the name control | Cured: no piece meets the control at any of 23 ages probed |
| 3. `moved` draws the old and new name twice | Cured: while the card is up the row in the conversation keeps only its drawing |
| 4. The merge row has no limit and is louder than a message | Cured: 13 grey like an arrival, at the messages' edge, at most six figures |
| 5. "here." alone on a line in the room of 200 | Cured: one line (182 wide in a control 250 wide, because the members control shows two figures, not three) |

One edge for every row of the conversation now: figures at x 40, every sentence at x 72 (x 68 in the dense room): messages, names, arrivals, the merge line, "No messages yet". Before there were five edges.

Type sizes between 12 and 16: 12, 12.5, 13, 13.5, 14, 15, 16. Seven (before: five between 12 and 15). Combinations of size, line height and weight on the light sheet: 37 (before: 33).

## 3. The sizes the owner asked about

| | Before | Now |
|---|---|---|
| A message's words | system face 15 on 21 | 16 on 22 |
| The same in a room of more than 30 | 14 on 19 | 15 on 20 |
| A sender's name | 13 bold on 18 | 14 bold on 19 |
| The time beside it | 12 | 12.5 |
| The hint and the draft | 15 on 21 | 16 on 22 |
| A figure in the conversation | 20 wide, squares of 6 (`recheck.md`: "marks of 20"; 17 in the first round-2 drawing) | 23 wide, squares of 7 |
| A figure in the dense room | 17, squares of 5 (the designer's notes; 14 in the first round-2 drawing) | 20, squares of 6 |
| A row with a name and one line | 51 high | 53 |
| A further line | 23 | 24 |
| A dense row of one line | 22 | 23 |
| The top bar, with the 40 status inset | 108 | **124** |
| The top bar, without it | 68 | **84** |
| The conversation, busy room | 727 of 915 | **711** (78 %) |
| The conversation, keyboard open | 451 of 615 | **435** (71 %; round 1's best was 455) |
| Whole messages in view, `busy-twelve` | 12 | **11** |
| Whole messages in view, `two-hundred` | 27 | **24** |
| Whole messages in view, `keyboard-open` | 8 | **7** |

**Which change cost the messages (probe).** I drew the same three scenes in a frame 16 taller, which gives the conversation the height it had under round 2's bar: `busy-twelve` 12 whole, `two-hundred` 25, `keyboard-open` 8, `old-room` 8 of its 8 (now 7). So the bigger text costs nothing in the busy room or with the keyboard open and 2 messages in the room of 200; the bar's extra 16 costs exactly one message in every one of them.

**What the bar's 84 is.** Row 1, 20 high: the room's name (brass, 16, weight 800) and its age (brass, 13). Row 2, 16 high: the reach (grey, 12.5). Row 3, 48 high: the two controls. Round 2 had two rows: age and reach on one line of 18, then the controls. On one line the three do not fit: name 99 + age 89 + reach 175 with two gaps of 10 is 383 in 360 (`busy-twelve`), and 472 with the longest of each in the scenes.

## 4. The figures and their colours

**The rule, read in the script.** Shape: the cue number picks one of 155 patterns of 3 to 6 squares on a 3 by 3 grid (the first 22 differ however turned); from 155 the same shapes stand on a bar. Colour: cue modulo 3 picks teal, red or blue. It is worn by the last squares in reading order: 1 of 3, 2 of 4 or 5, 3 of 6. The rest are ink. Away: every square hollow, the coloured ones outlined in their colour. The reader's own figure follows the same rule (teal for Curious Otter). In the pile a brick is wholly its sender's colour, and the reader's bricks are ink.

**Counted.**

| Room | Members | Distinct figures with colour | With all colour removed | Members per colour | Pairs one square apart | Of those, same colour |
|---|---|---|---|---|---|---|
| `busy-twelve` | 12 | 12 | 12 | 4, 4, 4 | 3 | 0 |
| `merged-in` | 17 | 17 | 17 | 6, 6, 5 | 6 | 0 |
| `old-room` | 5 | 5 | 5 | 2, 2, 1 | 1 | 0 |
| `two-hundred` | 200 | 200 | 200 (155 shapes; 45 on a bar) | 67, 67, 66 | 695 | 209 |

All drawn figures match their cue: 0 wrong colours, 0 wrong shapes, in the four scenes read.

**In view at once.** `busy-twelve`: 11 rows with a figure, 6 speakers; of the 5 who are not the reader, 2 are teal, 2 red, 1 blue; 5 of the 6 speak more than once; no two neighbouring speakers share a colour. `two-hundred`: 24 rows, **23 speakers** (5 teal, 6 red, 11 blue, and the reader), one of whom speaks twice; 6 pairs of neighbours share a colour.

**The colours, measured (`round3-tools\colours.py`).**

| | Value | Against the page | Against a raised ground | Against the ink beside it | Lightness (CIELAB L) | Chroma |
|---|---|---|---|---|---|---|
| Teal, light | `#2C7A72` | 4.70 | 5.08 | 3.59 | 46.5 | 26 |
| Red, light | `#B03A3A` | 5.53 | 5.98 | 3.05 | 42.1 | 55 |
| Blue, light | `#33669A` | 5.54 | 5.99 | 3.05 | 42.1 | 33 |
| Brass, light | `#8A6514` | 4.92 | 5.31 | 3.44 | 45.3 | 48 |
| Teal, dark | `#3A8F86` | 4.66 | 4.13 | 3.23 | 54.3 | 28 |
| Red, dark | `#C85A55` | 4.31 | 3.83 | 3.49 | 52.1 | 50 |
| Blue, dark | `#4F82B6` | 4.44 | 3.94 | 3.39 | 53.0 | 33 |
| Brass, dark | `#D2A64E` | 7.94 | 7.05 | 1.89 | 70.5 | 51 |

Every one is 3 to 1 or more against its ground and against the ink squares of its own figure. The three are the same lightness as each other (1.00 to 1.18 to 1 between them in light, 1.03 to 1.08 in dark), so with colour removed all three are one mid grey: a figure keeps "ink squares and grey squares", and loses which colour.

**Told apart, by a model of colour blindness** (Machado and others 2009, full strength; CIEDE2000 difference, where about 10 and under is hard to tell at a glance and the pairs with ordinary vision are 24 to 50). Reasoned from the values, not seen by a person:

| Pair | Ordinary | No red cones | No green cones | No blue cones |
|---|---|---|---|---|
| Teal and red, light (dark) | 50 (50) | 16 (15) | 24 (24) | 58 (59) |
| Teal and blue | 24 (24) | 20 (20) | 17 (15) | **6 (5)** |
| Red and blue | 41 (41) | 34 (33) | 43 (41) | 61 (65) |
| Red and the brass | 30 (35) | 15 (25) | **6 (16)** | 13 (19) |
| Teal and the mid grey of text | 21 (24) | **9 (10)** | **7 (14)** | 23 (26) |

So for the two common kinds (red and green cones, about 1 man in 12 between them): the three stay three, but teal turns grey (`#747372`, `#686B73`) and is hard to tell from the app's grey; and for people without green cones, in the light appearance, red turns olive (`#786D37`) and sits 6 from the brass (`#7D6F18`), the colour that is meant to be only the room's. Teal and blue differ mostly along the blue-yellow axis (6 without blue cones). That kind of colour blindness is rare, but everyone's eye is weak on that axis for very small patches, and these are small: a square is 7 px in the conversation, 6 in the dense room, 4 in the members control and beside an arrival, a brick 6 by 5.

## 5. The head: the gauge, the pile, the foot

**The gauge (brass, in the bar, left of the name).** One piece for each unit of age the room has reached, largest first under a cap as wide as the largest: ten minutes a hairline 8 by 2, an hour a bar 14 by 5, six hours 18 by 6, a day a slotted ingot 20 by 8, a week a stamped ingot 32 by 10. Small squares, 3 by 3, count the largest unit: one fewer than the count, up to six.

| Scene | Age | Pieces | Box | Brass, in square pixels |
|---|---|---|---|---|
| `quiet-two` | 20 seconds | the cap | 12 by 3 | 36 |
| `long-names` | 20 minutes | cap, hairline, 1 square | 13 by 13 | 61 |
| `busy-twelve` | 38 minutes | cap, hairline, 2 squares | 13 by 13 | 70 |
| `moved` | 53 minutes | cap, hairline, 4 squares | 13 by 18 | 88 |
| `two-hundred` | 8 hours 30 | cap, six-hour bar, hour bar, hairline | 22 by 22 | 260 |
| `old-room` | 3 days 4 hours | cap, day, six-hour, hour, hairline, 2 squares | 24 by 38 | 444 |

Probe, 23 ages from 0 to a year: the brass only ever grows (36, 52, 61, 70, 88; an hour 140; 5 h 59 176; six hours 260; 23 h 59 278; a day 426; 6 d 23 h 471; a week 782; six weeks 827; seven weeks 836) and each unit up is 1.5 to 1.7 times the fullest of the unit below. Its width only grows (12, 13, 18, 22, 24, 36). Its height dips at three of the four changes of unit (18 to 14, 25 to 22, 48 to 44). It is the same from seven weeks on (seven weeks, twelve, a year). It never meets the name control and never leaves the bar (lowest piece y 104 of 124). Pictures: `round3-pictures\probes\age-gauge-12-ages-3x.png`, `age-gauge-12-ages-1x.png`.

**The pile at the head** (in the conversation, x 8 to 32, flush under the bar, on a paper ground that hides the line behind it). One brick 6 by 5 per message from the room's first to the last one in view, three to a row, oldest at the top, each in its sender's colour, the reader's in ink. Only the newest 30 are bricks; each full 30 before them is one grey bar 20 by 2, up to three.

**The pile at the foot** (x 8 to 32, 4 above the composer): the same, for the messages below the view. Absent when the reader is at the newest message.

| Scene | Messages | Head | Foot |
|---|---|---|---|
| `quiet-two`, `moved` | 0 | none | none |
| `left-alone` | 3 | 3 bricks, 9 high | none |
| `long-names` | 5 | 5, 15 high | none |
| `old-room` | 8 | 8, 21 high | none |
| `joined-older` | 13 | 13, 33 high | none |
| `busy-twelve` | 25 | 25, 57 high | none |
| `busy-twelve-older` | 24, view ends at the 8th | 8, 21 high | 16, 39 high (the control beside it says "3 new messages") |
| `two-hundred` | 42 | **30**, 63 high | none |
| `reading-older` | 41, view ends at the 27th | 27, 57 high | 14, 33 high ("14 new messages") |

Probe, conversations of 1 to 500 messages, the reader at the newest:

| Messages | Head |
|---|---|
| 1 to 3 | 9 high |
| 10 | 27 |
| 27 | 57 |
| 28 to 59 | 63: no change across 32 messages |
| 60 to 89 | 67 (one grey bar) |
| 90 to 119 | 71 |
| 120 and every number above | **75: the same at 120 and at 500** |

Probe, a conversation of 500 read at different places: the head is 75 high with the view ending anywhere from message 500 back to message 120, and shrinks only below that. The foot grows for the first 28 messages scrolled back, gains its bars by 120, and is then 75 for the rest. Between 120 messages from the start and 120 from the end, neither pile changes size. In a conversation of 25 the head goes 57, 45, 33, 27, 15, 9 as the view ends at message 25, 20, 15, 10, 5, 1, and the foot the reverse.

Probe, one message more in a conversation of 30 or over: the bricks are a window of the newest 30, so every brick takes its neighbour's colour: 24 to 26 of the 30 bricks change colour for each message that arrives, or that passes the bottom of the view while scrolling.

**What the pile lies over.** It is 24 wide on the line, and the gutter under it holds the knot of the reader's own message and the ticks of a silence or an arrival.

- The knot of the reader's own message, hidden whole, in `busy-twelve`, `two-hundred`, `members-open`, `merged-in`, `name-asking`, `name-open`, `reconnecting`, `report-unanswered`; by 1 pixel in `replaced`. Both appearances.
- A silence's or an arrival's tick, hidden, in `busy-twelve`, `busy-twelve-failed`, `people-changed`, `merged-in`, `joined-older`, `reconnecting`, `replaced`.
- In `joined-older` and `joined-older-renamed`, the top 23 and 33 pixels of the grey line of the reader's former room, and all but a 1-pixel sliver of the older room's line beside it.
- It does not meet any text, any figure (they start 8 to its right), the bar, the standing strip (which starts at x 32) or the "new messages" control (x 48).
- Probe, a card up while the reader is reading older messages (no scene): the foot lies over the card's left 24 by 23, and the "3 new messages" control (y 777 to 825) lies inside the card's box (y 757 to 827).

**The head against the first message.** The pile ends 8 left of the first figure, at the same height, and is made of the same squares. `busy-twelve`: pile y 124 to 181, the first figure y 134 to 157. Pictures: `round3-pictures\close\heads-4x-light-quiet-old-busy.png`, `heads-4x-light-older-200-reading.png`, `round3-pictures\probes\pile-3-10-27-30-59-60-120-500-messages-3x.png`.

**Old against young, at the head.** `old-room` (3 days 4 hours, 8 messages): 444 of brass and 240 of bricks. `busy-twelve` (38 minutes, 25 messages): 70 of brass and 750 of bricks. `two-hundred` (8 hours 30, 42 messages): 260 and 900. The gauge and the pile are 42 to 67 pixels apart, with the name control between them.

**Silences in the old room.** `old-room` has 8 silences taking 22, 27, 37, 22, 32, 27, 37 and 62: 266 of the conversation's 711 (37 %), and 7 of its 8 messages in view.

## 6. The room's name

Where it is drawn: the bar's first row (brass, 16, weight 800), beside the age (brass, 13, weight 600, 10 to its right); in the `moved`, `joined-older` and `joined-older-renamed` cards as the old name struck (grey, 14, weight 700) beside the new one (brass, 15, weight 800); in `no-room-again` as the old name struck in grey, followed by a grey figure and the person's old name in grey, not struck. A person's name is ink, weight 700, 13.5 to 15, and has a figure beside it everywhere except as a message's sender (the figure is then in the column to its left).

| Probe | Result |
|---|---|
| The longest in the scenes, "Restless Midnight" (136 wide), with the longest age in the scenes ("8 hours 30 minutes old", 138) | Whole; the row ends at x 324 of 400 |
| "the 14:07", "Kilo 7", "7", "Tuesday", "R-4821" | Whole |
| A name of 38 characters | Cut at 212 to 261 with an ellipsis, by how long the age is; the age stays whole |
| At 320 wide: "Restless Midnight" with "8 hours 30 minutes old" | The name cut at 120 of 136; whole with "38 minutes old" |
| In the `moved` card, a name of 38 to 42 characters | Wraps to two lines; the card grows to 156 to 174 (223 at 320 wide) and the list still clears it |
| Text at 200 % (probe: every text's size and line height doubled, boxes as drawn) | The first row is 20 high for a line of 40: the name and the age lose their lower half. "Second Wind" needs 198 and has 172; "Restless Midnight" needs 272. The reach is 16 high for 32. The name sentence needs 102 to 136 in a control of 48 and spills over the reach above and out of the bar below. "Send" needs 70 in a button of 56. In `before-location` the third sentence and Continue are off the page. The conversation itself reflows. Picture: `round3-pictures\probes\text-200-percent.png` |

Pictures: `round3-pictures\probes\room-names-other-shapes-bars-2x.png`, `room-names-other-shapes-bars-2x-b.png`.

## 7. A merge, from both sides

| Scene | In the conversation | Card | Against `words.md` |
|---|---|---|---|
| `merged-in` | After the message it happened at: a short side line with its own cap curving into the room's line; "A room of 5 joined yours." in the arrivals' grey; 5 figures. 40 high | none | The words match. No "arrived" line beside it |
| `joined-older` | Above the join the reader's former room's line in grey with the older room's brass line beside it; at the join the grey line is capped and the brass one curves in and carries on. No words while the card is up | "Your room joined an older room." then "Bright Morning" struck beside "Second Wind". 70 high | Match |
| `joined-older-renamed` | The same | The sentence with "Someone there was already Calm Heron, so you are now Breezy Dolphin.", then the room's two names, then "Calm Heron" struck beside "Breezy Dolphin" with both figures. 127 high | Match. Both of the person's names are in the card twice, 40 pixels apart |

In both `joined-older` scenes the newest message ends 8 above the card. The pile counts the 13 messages of both rooms.

## 8. The pages before a room

| Scene | On the page |
|---|---|
| `before-location` | The empty head; a dotted grey thread; the first sentence at 32 bold; the second given as its three sentences, each beside a filled square on the thread, the last bold; the thread turning into Continue (340 by 56) at the foot |
| `finding-position`, `finding-room` | The empty head; the thread; a 20 square outline on it; "Finding your position…" at 24 bold; the second sentence; the connection's line, with an empty square in the first and a filled one in the second. These are the only differences between the two |
| `permission-refused` | A 22 by 4 ink bar across the thread; the sentence; Open settings |
| `no-position` | A 24 gap in the thread between two bars; the sentence |
| `no-room` | A 12 open square on the thread; the sentence; a rule; the nine squares and the sentence about the nearest room |
| `no-room-again` | The room's brass line ending in a cap; its name struck; the reader's old figure and name in grey; the sentence; the nine squares |

The words start at y 208 of 915 on each (y 172 in `before-location`); below them the page is bare for about 380 to 540 pixels (read off the pictures, not by script).

**The empty head:** a grey cap 18 by 3 and six outlined bricks 5 by 4, the same on six scenes; about 18 by 14 in all.

**The nine squares:** 64 by 64; the middle one filled ink, the eight around it outlined in brass, 2 thick. Read in the script: the function that draws it takes nothing from the model. It is drawn whenever the scene holds a nearest room and is the same whatever `areaKm`, `isNextArea` and `roomCount` are (3, true and 1 in both scenes that have it).

## 9. Probes of states no scene holds

- **320 wide:** no sideways scrolling in ten scenes. The name sentence takes two lines and is whole (before: cut). The 40-character name alone needs three lines and has two. A 40-character sender's name is cut at its right end on its one line, hiding its number, as before.
- **A longer draft, keyboard open:** the composer grows from 56 to 106 at three lines and 150 at five, then the field scrolls inside itself; the conversation shrinks 435, 385, 341; Send stays at the foot.
- **Text at 200 %:** section 6.

## 10. Measured after the sections above, before the report

- **`compare.html?dirs=e&scene=all`**, both appearances: ready, no error, check 0, 32 frames, hash `67b9a433`.
- **The reach against the name control.** Their boxes share 1 pixel (the reach row ends at y 77, the controls begin at y 76). Read pixel by pixel in `busy-twelve`: the tail of the "y" ends one clear row above the control's edge. Not touching; 1 pixel of paper. Picture: `round3-pictures\close\bar-reach-against-control-6x-light.png`.
- **`joined-older`, `joined-older-renamed`: the silences above the join.** Above the join there are 10 messages and 6 silences. The 10 message rows are redrawn for the time before the merge (the former room's line in grey at x 19, the older room's brass line at x 31). None of the 6 silence rows is: each draws a dashed line in the brass of the room the reader is in now at x 19, and no line at x 31. Read in the script: the redrawing looks for a row's gutter element, and a silence row has none. So the grey line turns to brass dashes six times and the line beside it is in ten pieces. Picture: `round3-pictures\close\joined-older-gutter-3x-light.png`.
- **`old-room`: the quiet since the last message.** The room began at 12:40:00 and is 3 days 4 hours old, so its present is 16:40; the last message is 16:31:45, 8 minutes before. The row drawn is the scale's longest: 10 ticks, 62 high, which stands for 12.8 hours or more. Read in the script: the present is the start plus the age as seconds since midnight, with no day, so it comes to 72 hours after the last message. By the scale 8 minutes is 3 ticks, 27 high. Picture: the last frame of `round3-pictures\probes\long-conversation-and-card-while-reading-older.png`.
- **Probe, a card while reading older messages** (drawn): the card is added to the page after the "new messages" control and lies over it; the control cannot be seen. The foot's pile lies over the card's bottom left corner. The third frame of the same picture.
- **Probe, 500 messages, at the newest and scrolled back 200:** the two heads are alike, pixel for pixel in size: three bars and 30 bricks. The first two frames of the same picture.

## 11. Against the designer's notes (read after everything above but section 10's last four items)

Agree to the digit: the six contrast figures of each colour, every press size, the three heights and message counts, the conveyor's five positions, the bar's 124, the brass figures at each change of unit. These do not:

1. *The piles are "on a paper backing 24 wide, centred on the line, behind nothing a person reads."* The backing lies over the knot of the reader's own message in 8 scenes, a silence's or an arrival's tick in 7, and both lines in the two `joined-older` scenes (section 5).
2. *"A course forming: when a 31st brick arrives, the oldest row of three fuses into a course in place."* The rule three paragraphs above it, and the script, make a course of each full 30 messages before the newest 30: at 31 messages there are 30 bricks and no course, and the first course comes at the 60th (probe). What the 31st message does is drop the oldest brick and move every other one a place.
3. *"A room's name never looks like a person's: … Room: brass."* The old name of a room is grey, not brass, in the three cards that show one and in `no-room-again`, where the person's own name follows it in the same grey.
4. *`joined-older-renamed`: "the event is told once in the card."* The card gives the old and the new name of the person twice each: in the sentence and in the pair under it.
5. *"That is the price of the bigger type and of the room's name."* By probe the busy room's lost message and the keyboard's are the price of the name's row alone; the bigger type costs none there, and 2 of the 3 lost in the room of 200.
6. *"Marks: … 3.40 on raised dark (the lowest)."* No faint mark stands on a raised ground in any dark frame; the lowest drawn are 3.83 (a red block on raised) and 3.84 (faint on paper).
7. *`joined-older`: "Above the join, the reader's own room's line is grey. Beside it, at x 31, runs the older room's brass line."* True beside the ten messages, not across the six silences (section 10).
8. Not in the notes at all: colour blindness; the quiet at the foot of `old-room`.

## Pictures

In `round3-pictures\`: both sheets (`sheet-light.png`, `sheet-dark.png`) and the same cut into rows of three frames in `rows\`; close views in `close\`; probes in `probes\`.

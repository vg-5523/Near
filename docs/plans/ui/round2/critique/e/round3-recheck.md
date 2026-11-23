# Re-check of round 3's fix round, direction E, "Lineage"

Written by the re-check critic (Claude Fable 5.2), 2026-11-14, for the lead. It checks the designer's fix round against `round3.md` in this folder, `docs/plans/ui/round2/critique/e/`; paths below are inside it unless they start with a drive letter.

**What was measured.** Data hash `7e0acb76`, 34 scenes, on `sheet.html?d=e` and `compare.html?dirs=e&scene=all` in both appearances: ready, no error, check 0, 34 frames, no red box. The direction's files as measured: `direction.js` written 17:43:23, `direction.css` 17:46:09, `NOTES.md` 17:50:56, and unchanged when I finished. The pages were opened from disk in a headless Chromaphore browser with a temporary profile, one CSS pixel to one device pixel, and the browser is closed. I read the designer's notes only after my own numbers were taken, except for the fourteen claims the lead's brief gave me.

Each finding says how I know it:

- **measured:** read by script from the drawn page;
- **probe:** the direction drawn again in my own tab from a scene's model with one fact changed, which changes no file;
- **read:** in `direction.js`, `direction.css` or `NOTES.md`;
- **reasoned:** worked out from values, not seen;
- **judged:** from the pictures.

Judgements and suggested cures are the critic's own; nothing here is a decision.

Three words used throughout, the designer's: the pile under the top bar counts messages with a **bar** for each hundred (19 by 4, a grey outline), a **slab** for each further ten (5 by 8, a grey outline) and a **brick** for each of the last nine (5 by 4, filled in its sender's colour).

## The verdict in three lines

1. **Fix first, then show.** Two things, both in the designer's own folder: the pile in a long conversation, and a leftover in the two joined scenes. The first matters because it is the owner's own idea and the frames made to show it show it at its weakest.
2. **Of the fourteen:** eight are cured (2, 4, 5, 6, 7, 10, 11, 12), one is cured for the scenes drawn and not beyond them (9), and five are cured in part (1, 3, 8, 13, 14).
3. **Nothing that passed in `round3.md` or `recheck.md` fails now** on the first brief's measurements, in either appearance. Two margins are thinner: the lowest mark against its ground is 3.11 in light (was 3.19) and 3.08 in dark (was 3.83).

## Must fix before the owner sees it

### 1. The stack is smallest, and has no colour, in every frame drawn to show a long conversation

The owner's sentence: "The more messages in a convo, the larger the stack."

- **What the frames show** (measured). `busy-twelve`, 25 messages: 2 slabs and 5 bricks, 25 high. `two-hundred`, 42 messages: 30 high. `long-conversation`, 300 messages: 3 bars, **23 high, no brick, no colour**. `long-conversation-older`, the view ending at the 120th: head 1 bar and 2 slabs, 22 high; foot 1 bar and 8 slabs, 42 high; no brick at either end. The designer's own `docs/plans/ui/phase3/mockups/e/pictures/long.png` shows 30, 300 and 120: three slabs, three bars, a bar and two slabs. So across the sheet and that picture, the conversation twelve times longer has the smaller, greyer pile, and scenes 9 and 11 stand two frames apart on the sheet.
- **Why** (probe, every length from 1 to 300). Each unit up is drawn lighter than the full set it replaces: nine bricks draw 180 square pixels, the slab that replaces them 30; nine slabs and nine bricks draw 450, the bar that replaces them 60. The pile gets shorter and lighter at every tenth message, 30 times in 299 arrivals, and every scene and picture of a long conversation rests on a round number.

  | Messages | Pieces | High | Drawn, in square pixels | Of that, colour |
  |---|---|---|---|---|
  | 9 | 9 bricks | 19 | 180 | 180 |
  | 10 | 1 slab | 15 | 30 | 0 |
  | 25 | 2 slabs, 5 bricks | 25 | 160 | 100 |
  | 99 | 9 slabs, 9 bricks | 50 | 450 | 180 |
  | 100 | 1 bar | 11 | 60 | 0 |
  | 199 | 1 bar, 9 slabs, 9 bricks | 57 | 510 | 180 |
  | 200 | 2 bars | 17 | 120 | 0 |
  | 299 | 2 bars, 9 slabs, 9 bricks | 63 | 570 | 180 |
  | 300 | 3 bars | 23 | 180 | 0 |

- **300 is where every long conversation rests** (probe; read). A phone keeps 300 messages. From then on the head at the newest message is three hollow bars and no arrival changes it, as the notes say. The first message scrolled back turns it into 2 bars, 9 slabs and 9 bricks: 23 high becomes 63. Scrolling back builds the stack before it unstacks it.
- **Three bars at the top left is the menu sign** (judged). Three short horizontal lines, one over the other, in the corner where apps put a menu. A sixteen-year-old would press it. Picture: `round3-recheck-pictures\rows\light-row04-older-long-longolder.png`, the middle frame.
- **Cures, any of which the designer can make** (the first two reasoned, not drawn):
  - Count the last ten as bricks and the last ten tens as slabs, 1 to 10 of each and not 0 to 9, so that a round number shows a full set and never an empty one. 300 would then be 2 bars, 9 slabs and 10 bricks, about 68 high: the fullest pile where a long conversation rests, and the first message scrolled back takes a brick off. The drop moves from the 10th message to the 11th and from the 100th to the 111th. It does not go away.
  - Or make the bar the heaviest piece and not the lightest, as `round3.md` asked ("each plainly heavier than a full set of the one below") and as the age gauge does. This pulls against point 9, the corner's weight.
  - Whichever rule: never three thin bars alone.
  - Retake `long.png` at lengths that are not round, such as 27, 127 and 299.
- Pictures: `round3-recheck-pictures\probes\pile-at-3-9-10-25-42-99-100-120-299-300-messages-5x.png`, `round3-recheck-pictures\close\heads-4x-light-old8-busy25-200room42-long300-older120.png`.

### 2. `joined-older` and `joined-older-renamed`: the former room's line still turns brass

(measured; judged.) The six silences are right now: dashed grey, with the brass line beside them. What is left is the 10 pixels above every message that begins with a name. A row's top padding lies outside its gutter, so there the room's own brass line shows where the grey one should be, and nothing is drawn beside it.

- `joined-older`: the grey line turns brass 5 times in view, 10 pixels each, and the brass line beside it is in 6 pieces. There are a further 6 pixels of brass above the cap at the join, and a 6-pixel gap before the curve.
- `joined-older-renamed`: 4 times in view, and the line beside it in 5 pieces.
- The notes say "the brass beside unbroken" and "every row draws the reader's former room's line in grey". Neither holds.
- *Cure:* let the redrawn lines cover a named row's top padding and the join row's.
- Picture: `round3-recheck-pictures\close\joined-older-gutter-4x-light.png`.

## The rest, most costly first

### 1. The abacus against a pile that simply grows

**Plainly: it is harder to read.** (probe; judged.)

- **A pile that grows is read by its size,** at a glance, with nothing to learn. The abacus is read by counting three kinds of piece, and at every tenth message its size says the opposite of its count.
- **What it buys, and all of it measured true:**
  - Every arrival from 1 to 300 changes the head. Every single message scrolled changes both piles.
  - At the head no brick ever moves or changes colour while it stands: 0 in 300 lengths and 0 in 299 scroll steps.
  - Never more than 9 filled bricks.
  - The tallest pile is 63, at 277 to 279, 287 to 289 and 297 to 299. The notes' "about 69" is 3 bars with 9 slabs and 9 bricks, which is 399 messages and cannot happen.
  - A count can be read back exactly: 2 bars, 4 slabs and 7 bricks is 247.
- **The lengths the lead named,** as height: 1 is 9; 9 is 19; 10 is 15; 11 is 20; 29 is 30; 30 is 15; 31 is 20; 99 is 50; 100 is 11; 101 is 16; 199 is 57; 250 is 38; 299 is 63; 300 is 23.
- **Scrolling back through 300** (probe). The head gets taller at 30 of the 299 steps, each time a slab or a bar opens: 300 to 299 is 23 to 63, 200 to 199 is 17 to 57, 100 to 99 is 11 to 50. Between those it does unstack, a brick a message.
- **Would the owner recognise it?** Under ten messages, yes: a pile of coloured bricks that grows by one. From ten on it is a counting frame that has to be explained, and in the long scenes, no. On the sheet `old-room`'s 8 messages draw more colour (160) than `busy-twelve`'s 25 (100).
- **At real size** a brick is 5 by 4 pixels with 2 between, under a millimetre on a phone. I could count the pieces in the pictures at one to one; nobody has seen them on a phone.
- **The sawtooth cannot be cured and kept exact.** A count to 300 in 69 pixels has to carry, and a carry is smaller than what it replaces unless older messages are squeezed, which is what made every brick change colour in round 3. That choice is the owner's, and they should be shown it as a choice: an exact count that rises and falls, or a pile that only grows and stops being exact.

### 2. Colour blindness: the stated cure is a change of ruler

(reasoned, by the same model and the same measure as `round3.md`; `round3-recheck-tools\colours-recheck.py`.)

- The notes give distances "in sRGB units" and set them beside `round3.md`'s figures, which were CIEDE2000 differences. "Crimson against brass for the person missing green cones is 34, was 6" compares the two. By the measure the 6 was taken in, it is **5.9 in light, unchanged** (20.6 in dark, was 16). The 34 is almost all in the blue channel, where the eye is weakest.
- The three colours between themselves, for the two common kinds: 16 to 47 now, 15 to 43 before. About the same, not "55 to 151 (were 15 to 43)".
- **What did improve:**
  - Lightness. 1.76 to 1 between the darkest and lightest in light, 1.33 between neighbours; 1.41 and 1.18 in dark. With colour removed they are three greys in light and barely three in dark.
  - Teal against the grey of text in light: 17 to 23, was 7 to 9. In dark it is 11 to 12, where it was 10 to 14.
  - Teal against blue for people missing blue cones: 10.6 in light and 8.5 in dark, was 6 and 5.
- **Contrast** (measured on the page and computed; both agree with the notes' table to the digit). Every colour is 3 to 1 or more against its ground and against the ink beside it. **Four** pass by less than 0.12, not three: teal on paper in light 3.11, crimson against ink in light 3.08, crimson on raised in dark 3.08, and teal against ink in dark **3.07**, the lowest. The notes' table has all four in bold; their list of three leaves out the lowest.
- The crimson is now further ahead of the brass in strength: chroma 62 against 48 in light, was 55.

### 3. The first screen at 200 %: Continue stays, and the promise goes

(probe: every text doubled, boxes as drawn; not a phone.) Continue is at 811 to 867 of 915, as claimed. The sentences now sit in a box that cuts what does not fit. At 200 % the third sentence is cut by 159 pixels through its second line and the fourth, "Nobody is shown where you are.", the one in bold, is wholly out of sight. At 150 % everything fits, to the pixel. The notes say the sentences scroll; nothing in the drawing says there is more below, and a person can now press Continue without having met the promise. Picture: `round3-recheck-pictures\probes\card-while-reading-older-and-text-200-percent.png`, the third frame.

The bar's order of shedding is in the notes with four scales (1.15, 1.3, 1.5, 1.75). None of it is drawn, so it cannot be measured. As drawn at 200 % the bar is as `round3.md` found it.

### 4. A knot over the pile hides pieces of the count

(measured.) The cure for must-fix 2 put the knot of the reader's own message on top. Where it lies wholly over the pile it now covers pieces:

- `two-hundred`: one of the head's two bricks wholly, and the edge of a slab. 4 slabs and 2 bricks read as 3 slabs and 1 brick.
- `replaced`: one brick wholly, and three-eighths of a slab.
- Probe, 25 messages at another scroll place: most of the second slab.

It lasts only while that message is beside the pile. The earlier fault, a hidden knot, was worse.

### 5. The foot's pile

- **Its bricks have no fixed place** (probe; read). The foot counts from the bottom of the view, so each message scrolled moves every brick at the foot one place: 1,080 moves in 240 of the 299 steps, and 510 of those places change colour. "A brick's place is fixed by its message's number" holds at the head only.
- **Its count is still not the count on the control beside it** (measured): 16 beside "3 new messages" in `busy-twelve-older` and 180 beside "6 new messages" in `long-conversation-older`. Only `reading-older` agrees, 14 and 14. Not claimed as fixed.

### 6. Reading older in a full conversation

(probe.) With 300 kept and the view at the 120th message, one arrival turns the head from 1 bar and 2 slabs into 1 bar, 1 slab and 9 bricks, 22 high to 37; each further arrival takes a brick off. The view has not moved. The head counts from the first message the phone holds, and that moves as the phone drops the oldest, so every brick changes its number. The notes cover the newest message at 300 and not this.

### 7. The corner's weight holds for the three scenes compared

(measured; probe.) On the sheet: `old-room` 444 of brass and 160 of pile; `two-hundred` 260 and 160; `busy-twelve` 70 and 160. The notes' 604 against 230 is right. Beyond those: the pile draws from 20 to 570, so the three-hour room of the long scenes (brass 158) outweighs the three-day room at 99, 199 and 299 messages (608, 668, 728 against 604) and is far under it at 100, 200 and 300. Filled colour never passes 180, which is under the old room's brass at every length.

### 8. The call signs

- **Where a room's name is drawn** (measured, all 34 scenes): the bar's first row (brass, 16, weight 800), 27 scenes; the cards of `moved`, `moved-typing`, `joined-older` and `joined-older-renamed`, the old name struck (brass, 14, weight 700) 12 left of the new one (brass, 15, weight 800); and `no-room-again`, struck (brass, 15, weight 700) on a line of its own, 16 above the person's figure and name in grey. Nowhere else: not in the members sheet, and not in the conversation once a card is closed.
- **Mistaken for something else?** (measured; judged.)
  - For a person's name: no. Brass, no figure, a word and a number against two words.
  - For the age: no. The name starts at x 40 and the age ends at x 400; they are 160 to 227 apart in the scenes and 127 with the widest of each.
  - For a count: the counts are ink, 13, inside the members key at the other end of the bar.
  - For a time: the only time near it is the phone's clock above.
  - The one place two numbers meet is a card, "Bravo 16" struck beside "Kilo 7". It reads as two names.
- **The longest** (probe): the scheme's widest name is "Uniform 40", 87.8 wide. Whole at 412 beside the longest age I could make ("23 hours 59 minutes old", 145) with 127 between; whole at 320 wide with 35 between. "Foxtrot 42" is 79.6.
- **At 200 %, as drawn** (probe): the first row is 20 high for a line of 40, so every name and age loses its lower half, and "Uniform 40" has 69 of the 175 it needs. By the notes' rule the age takes a row of its own above 1.5 and the name would then fit. Picture: `round3-recheck-pictures\probes\call-sign-200-percent-full-300-arrival-no-room-again.png`, the first frame.

### 9. The two long scenes

(measured, both appearances.) Nothing slow: the direction draws 300 messages in about 3 milliseconds in the browser, 3,033 elements. Nothing cut but the row passing under the bar, nothing overlapping, nothing outside its parent but the list. `long-conversation` shows 17 whole messages, `long-conversation-older` 14, with the newest line 6 clear of the stack over the foot. No knot or tick meets a pile in either. What is misplaced is the head: must-fix 1.

### 10. The bar

(measured; probe.) Compact, 108 with the inset and 68 without: the conversation gets 727 of 915 and 451 of 615 with the keyboard, and 12, 25 and 8 whole messages on the three screens, as claimed. With the reach row, 124 and 84: 711 and 435, and 11, 24 and 7. The notes say 25 for the room of 200 with the reach row; the 25th row's box is cut by 5 pixels at its top with its words whole, so by words it is 25 and by whole rows 24. The gauge still never leaves the bar or meets the name key, at 16 ages from nothing to a year: the lowest piece is at 104 of 108.

### 11. The notes: could a builder build the figures, the gauge and the pile from "Round 3" alone?

**The figures: nearly. The gauge: yes. The pile: not the foot, and not the edges.**

- **Right, and checked** (read; measured): the figure generator is written step by step and matches the script line for line; 22 classes (2, 4, 8 and 8) and 155 figures confirmed; the colour rule; the five sizes; the gauge's pieces, cap and count squares; the pile's three pieces, their sizes and spacing; the press sizes; the overlay.
- **Missing:**
  - The figure on a bar (cues 155 to 309, 45 of the 200 in `two-hundred`): "squeezed" has no number. As drawn at size 20: squares 6 by 4.5, their tops at three quarters, a bar 20 by 3 at y 17.
  - An away figure's ink squares are outlined in grey, not ink.
  - Where the gauge's count squares start: 3 below the last piece.
  - The pile's pieces start 2 from its backing's left edge.
  - How the foot is numbered; what a bar does when scrolled into (only a slab opening is written); section 6 above.
  - The smallest text on the page, "Getting another name…" at 12 on 15, is not in the type table. Nor are the two sheets (title 20 on 26, rows 15 on 20 and 40 high, the name sheet's 22 on 28), the strip, struck names, or the composer's reason.
- **Wrong:**
  - "Kilo 7", "November 88": November is not one of the scheme's ten words, 88 is one of its two excluded numbers, and at 11 characters it is longer than the longest the scheme makes.
  - "knots and ticks… each on a 2 px paper rim": a knot has the rim; a tick has none.
  - "Above the join, every row draws… silences included": must-fix 2.
  - "At most… ≈ 69 high": 63.
  - The colour-blindness table and "three passes": section 2 above.
  - "So a new message adds one brick and nothing else changes… no brick ever changes colour": at the head; not at the foot.
  - "The newest line is 8 clear" of the stack: 6 to the stack's box, 14 to what is drawn in it.

### 12. Novelty, and what would wear thin

(judged.)

- **The abacus is the cleverest thing on the page and the least obvious.** Squares meant eight things in round 3; slabs and bars make ten, three of them stacked 8 pixels from the figures and made of the same squares.
- **Three bars alone** read as a menu; **one slab alone** (10 messages) reads as a stray box; **one bar alone** (100) as a rule.
- **In a busy room the head rests at 300 and is then still.** What was the liveliest corner becomes the only part of the page that never changes.
- **Would wear well:** the bar in two rows; the name and the age at the row's two ends; the brass struck name; the ring; the overlay stack.

## One line for each of the fourteen

1. **The abacus: partly.** Every arrival and every message scrolled changes the head, no brick moves or changes colour at the head, the tallest is 63, and at 300 an arrival changes nothing. But the pile shrinks at every tenth message, is smallest in every long frame, and at the foot every brick moves.
2. **Knots and ticks over the pile: cured.** 9 marks in 9 scenes, all over the pile, none under. Knots have the 2-pixel rim and ticks have none. A knot now hides up to one whole brick. The pile still covers the top 20 and 12 pixels of the two lines in the joined scenes (was 23 and 33).
3. **The joined scenes: partly.** Silences are right; the line still turns brass above each named message. Must-fix 2.
4. **`old-room`'s last silence: cured.** 3 ticks, 27 high.
5. **Struck room names: cured.** Brass in all four cards and in `no-room-again`, where the room is at y 208 and the person at y 244.
6. **The bar: cured.** 108 and 68; 12, 25 and 8 whole messages; 124 and 84 one option away.
7. **Name left, age right: cured.** The name from x 40, the age to x 400.
8. **The figure colours: partly.** Lightness spread and contrast as stated. Four, not three, pass by under 0.12. The colour-blindness figures are in another unit, and crimson against brass is unchanged at 5.9.
9. **The corner's weight: cured for the three scenes.** 604 against 230. A busy three-hour room at 99, 199 or 299 messages outweighs the old one.
10. **The ring: cured.** One grey ring, 56, round a 20 ink square; nothing drawn when the nearest room is not in the next area (probe).
11. **The renamed card: cured,** as `round3.md` suggested. The old name once; the new name in the sentence and again beside its figure.
12. **A card while reading older: cured.** The control stands 8 above the card, both can be pressed, and the newest line clears the stack, in three probes including the keyboard open.
13. **Text at 200 %: partly.** Continue stays; the promise is out of sight. The bar's order is written with four scales and not drawn.
14. **The notes: partly.** Section 11.

## What passed before and now

(measured, both appearances.)

| | Light | Dark | `round3.md` |
|---|---|---|---|
| Things that can be pressed | 138, none under 48 by 48, none closer than 8 | the same | 129 |
| Text in view | 883 pieces, none failing; lowest 4.92 (the room's name, its age, a struck room name) | none failing; lowest 6.54 | 829; 4.92 and 6.54 |
| Marks that carry meaning, against their ground | lowest 3.11 (teal on paper) | lowest 3.08 (crimson on a raised ground) | 3.19 and 3.83 |
| A figure's colour against the ink squares beside it | lowest 3.08 (crimson) | lowest 3.07 (teal) | 3.05 and 3.23 |
| Text cut | the refused message, on purpose | the same | the same |
| `long-names` | nothing cut or overflowing | the same | the same |
| Outside its parent | the two lists | the same | the same |
| Words not from the model | "old" | | the same |
| Smallest text | 12, then 12.5 | | the same |
| Type sizes from 12 to 16 | seven; 37 combinations | | the same |

## Faults of the scaffold, for the lead

- **Both long scenes rest on round numbers:** 300, and 120 with 180 below. A view ending at the 127th message would show bricks at both ends.
- **The model has no count of messages past the 300 kept,** so no direction can let the stack grow past it, and the head must count from a first message that moves.
- **`long-conversation-older` says "6 new messages" beside 180 messages below the view.** The same mismatch as `busy-twelve-older`'s 3 beside 16.
- No scene has a card while reading older, a full conversation read back while messages arrive, or a nearest room outside the next area. All three were probed.

## What I could not check

- Anything on a phone, and anything that moves: the conveyor is still words.
- Text at 200 % on a phone. My probe doubles the text and keeps the boxes.
- Colour blindness by a person. The figures are a model's.
- Whether people of 14 to 22 read bars and slabs as hundreds and tens without being told.

## Pictures and tools

- `round3-recheck-pictures\sheet-light.png`, `sheet-dark.png`; five rows cut from them in `round3-recheck-pictures\rows\`.
- Close views in `round3-recheck-pictures\close\`; probes in `round3-recheck-pictures\probes\`.
- `round3-recheck-tools\recheck.js` reads the new pile, the overlay and the joined rows, and sweeps lengths and scroll places. `round3-recheck-tools\colours-recheck.py` runs the round-3 critic's `round3-tools\colours.py` on the new colour values. `round3-recheck-tools\direction-css-stripped-recheck.txt` is the stylesheet with its typeface cut out, for reading.
- Run unchanged: `tools\measure.js`, `tools\probe.js`, `tools\crop.ps1`, `tools\strip_css.py`, `round3-tools\probe3.js`, `round3-tools\zoom.ps1`. `round3-tools\measure3.js` was loaded for its figure set only; its pile reader is for the old markup.
- The browser window was 633 high and a frame is 915, so in my tab the two hit-test calls were wrapped to scroll a point into view first.

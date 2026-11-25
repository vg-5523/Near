# Direction E, "Lineage": the critic's measurements

Written by the critic (Claude Fable 5.2), 2026-11-14, before opening the designer's `NOTES.md`. Everything here was read by script from `sheet.html?d=e` in both appearances, in a headless Chromaphore browser with a temporary profile, at one CSS pixel to one device pixel.

**Which data.** The scenes were corrected while I worked. Every number below was taken again on the corrected data, hash `7a178387` (28 scenes), unless it says "probe". The direction's own two files did not change between my first reading and the last measurement (`direction.js` and `direction.css`, both last written 15:08:52). The designer's own pictures date from before the correction, so the designer never saw the 8-hour room or the 40-character name as the person's own.

**How.** `tools\measure.js` is loaded into the sheet by a script tag and reads computed styles and rectangles. `tools\probe.js` draws the direction again from a copy of a scene's model with one fact changed (an older room, a longer silence, a narrower screen); those results are marked "probe" and exist only in my browser tab. `tools\scan_rules.py` reads the CSS and the script as text.

## 1. The pages are sound

| | light | dark |
|---|---|---|
| `data-ready` | true | true |
| `data-error` | empty | empty |
| `data-check` | 0 | 0 |
| `data-address-error` | absent | absent |
| scenes, frames drawn, red boxes | 28, 28, 0 | 28, 28, 0 |
| data hash | `7a178387` | `7a178387` |
| embedded typeface | loaded | loaded |

## 2. Touch targets (B11)

111 pressable things per sheet: everything with a role of button, plus the message field, which is not marked as pressable but plainly is one.

| What | Count | Drawn size | Nearest neighbour |
|---|---|---|---|
| Own name (top bar) | 21 | 234 to 300 by 48 | 8 (the members control) |
| Members (top bar) | 21 | 64 to 130 by 48 | 8 |
| Send | 27 | 56 by 48 | 8 (the field) |
| Close (cards and sheets) | 8 | 63 by 48 | 27 |
| Try again | 2 | 89 by 48 | 16 |
| "14 new messages" | 1 | 166 by 48 | 16 |
| Continue | 1 | 340 by 56 | none |
| Open settings | 1 | 137 by 48 | far |
| Use it here | 1 | 115 by 48 | 27 |
| Another nickname | 1 | 170 by 48 | 125 |
| **The message field** | 27 | **286 by 34** | 8 (Send) |

One failure, in 25 scenes and both appearances: the field's own box is 34 high. The row it sits in is 56 high, so the cure is to give the field the row's height. Nothing else is under 48 or closer than 8.

## 3. Contrast (B12)

1,400 pieces of text per sheet: 695 seen, 589 scrolled out of view above the list or below the members sheet, 39 under the dimmed page, 77 covered by a sheet or a strip. Each seen piece was measured against the ground actually behind it.

**No text fails, in either appearance.** Every pair in use:

| Light | Ratio | Smallest text | | Dark | Ratio | Smallest text |
|---|---|---|---|---|---|---|
| line colour `#8A6514` on paper `#F6F6F6` (the room's age) | **4.92** | 13 bold | | grey `#A6A6A6` on raised `#222222` | 6.54 | 13 |
| grey `#5C5C5C` on paper | 6.19 | 12 | | grey on paper `#171717` | 7.36 | 12 |
| paper on grey (quiet Send) | 6.19 | 15 bold | | paper on grey (quiet Send) | 7.36 | 15 bold |
| grey on raised `#FFFFFF` | 6.69 | 13 | | line colour `#D2A64E` on paper | 7.94 | 13 bold |
| ink `#151515` on paper | 16.9 | 12.5 | | ink `#EBEBEB` on raised | 13.35 | 13 |
| paper on ink | 16.9 | 13 | | ink on paper | 15.04 | 12.5 |
| ink on raised | 18.26 | 13 | | paper on ink | 15.04 | 13 |

The lowest text on the page is the room's age in the line's colour, 4.92 to 1 in light: it passes with 0.42 to spare.

**Marks that carry meaning,** against what is beside them (3 to 1 needed). The lowest:

| Mark | Light | Dark |
|---|---|---|
| Dotted line of "no room"; dotted writing line; dashed outline of Send when off; empty cells of the bearing grid; the ticks of a silence (all the faint grey) | 3.19 | 3.84 |
| The old room's line and cap in the "moved" card (faint grey on raised) | 3.45 | 3.40 |
| The room's line, its rungs, its dashes, the composer's turn (line colour on paper) | 4.92 | 7.94 |
| The room's line inside a card (line colour on raised) | 5.31 | 7.05 (worked out from the two colour values, not read off the page) |
| Quiet Send's fill; hollow squares of an away member; status squares (grey) | 6.19 to 6.69 | 6.54 to 7.36 |
| Every control's stroke, every filled mark, primary buttons (ink) | 16.9 to 18.26 | 13.35 to 15.04 |

No mark fails. Three things measure under 3 to 1 and need none: a card's fill against the page (1.08 light, 1.13 dark) is carried by its 1.5-pixel ink outline; a sheet's fill against the dimmed page (2.9 light, 1.25 dark) by its 2-pixel ink top edge; two 1-pixel rules (1.27 to 1.37) separate nothing a person must read. The knot of the person's own message is ink on the room's line (3.44 light, 1.89 dark), but it is 8 wide on a line 2 to 4 wide, so it is read against the paper at 15 to 1 or more.

## 4. Cut, covered, overlapping

**Cut text that matters: one case.**

- **`long-names`, the top bar, the person's own name.** The sentence "You are Antidisestablishmentarian Hippopotamus 2 here." needs 51 pixels of height and its box holds 34 (two lines of 17). It is drawn as "You are / Antidisestablishmentarian…". "Hippopotamus 2 here." is lost: 17 pixels cut at the bottom. Both appearances. Picture: `pictures\close\top-bars-3x-light.png`.

**Cut on purpose, and fine.** `busy-twelve-failed`: the refused message is held to 3 of its 13 lines with an ellipsis (my script counted the hidden lines as six overlaps; they are not drawn). `members-open`: the list runs on below the frame, as a scrolling list does; 184 names are below the fold.

**A control's edge drawn through words: 18 of the 20 scenes whose top bar has a "reaches" sentence, both appearances.** The facts line occupies y 43 to 59. The two controls under it start at y 54. So the left stroke of the members control (2 wide, ink) passes through the bottom 5 pixels of the sentence "Reaches about 150 m from you" wherever the sentence is long enough to reach it:

| Scenes | Stroke at x | Words run past it by |
|---|---|---|
| `busy-twelve` and the ten scenes drawn from the same room | 285 to 287 | 18.9 |
| `people-changed`, `merged-in` | 282 to 284 | 24.7 to 25.0 |
| `moved`, `moved-typing` | 287 to 289 | 16.6 |
| `two-hundred`, `reading-older`, `members-open` | 274 to 276 | **81.3** |
| `quiet-two`, `long-names` | 323, 306 | none: the sentence ends first |

Pictures: `pictures\close\busy-twelve-topbar-3x-light.png` (taken on the earlier data; that scene did not change) and `pictures\close\top-bars-3x-light.png`.

**Words against a control's edge: 2 scenes.** In a card the sentence has no gap before Close: `merged-in`, the words end at x 332.6 and Close's stroke begins at 333.6, a gap of 1.0; `name-no-more`, 1.9. In the other cards the sentence is short enough to leave 16 to 78.

**A card over the newest message: 1 scene.** `merged-in`: the card is 80 high, the list is padded for 70 plus margins, and the newest message's row ends 2 pixels under the card's top edge. Probe: at 320 wide the same card grows to about 98 and covers the newest line's lower half; with two 40-character names the "moved" card grows from 84 to 152 while the list's padding stays 104.

**Outside its parent: 1 case.** The rungs of the room's age, in the three scenes of the 8-hour room. Section 9.

**Covered, as intended.** The standing strip lies over the top 50 to 104 pixels of the conversation (`reconnecting`, `offline` 50; `report-unanswered` 68; `replaced` 104) and hides 2 or 3 of the oldest messages in view. Sheets cover what is behind them.

**Keyboard open.** `keyboard-open`: the newest message ends at y 553, the composer runs 559 to 615, nothing covered. `moved-typing`: the card sits at 467 to 551, the composer below it, the draft and its caret in view.

## 5. Colour alone

No two states differ by colour alone. Every pair that differs in tone, and what else tells them apart:

| Pair | Also differs by |
|---|---|
| The person's own lines, others' lines | a square knot on the room's line; a 2-pixel underline under the name |
| Here, away | filled squares against hollow ones; the word "(away)" in the list; "1 away" in the bar |
| Sending, sent, not delivered, refused | an empty square, a filled one, a half-filled one, a struck one; and the words |
| Send: ready, quiet, off | ready and quiet are both solid and differ in tone only (ink against grey, 2.7 to 1 between them); the other sign is whether anything is typed. Off is a dashed outline |
| "Another nickname": may, may not | solid block against dashed outline; 0 of 3 squares filled; the number |
| Reconnecting, offline, opened elsewhere | dashed outline, solid outline with bold words, solid ink block; three different squares |
| In a room, offline, no room (the line itself) | solid, dashed, dotted and grey |
| The room's age, the room's reach (top bar) | different words; bold against medium |

With the one colour taken out (the line colour turned to its grey), nothing is lost: I found no state and no mark that only the hue carries.

## 6. Height

| Scene | Page | Top bar | Conversation | Composer | Messages in view |
|---|---|---|---|---|---|
| `busy-twelve` | 915 | 102 | **733** (80 %) | 80 | 12 whole, 1 cut at the top |
| `two-hundred` | 915 | 102 | 733 | 80 | 27 whole, 1 cut |
| `reading-older` | 915 | 102 | 733 | 80 | 25 whole, under a 48-high "14 new messages" |
| `keyboard-open` | 615 | 102 | **457** (74 %) | 56 | 8 whole |
| `moved-typing` | 615 | 102 | 457, with an 84-high card over its foot | 56 | none yet |

Against round 1's floor: 455 of 615 with the keyboard open (here 457); 10 to 12 messages in the busy room (here 12); 10 to 22 in the room of 200 (here 27).

Silences cost height inside the conversation: in `busy-twelve` four of them (1, 1, 2 and 1 minutes) take 20, 20, 26 and 20 pixels, 86 in all, which is 12 % of the conversation.

## 7. The rules, and the words

**Out, and not used:** grid, float, tables, fixed or sticky position, gradients, blur, filters, blend modes, hover or focus looks, pseudo-elements, content in CSS, `nth-child`, transitions, animations, images, icon files, network requests, the clock, timers, observers, storage. (My scan's five hits for "content" are `justify-content`.)

**The one shadow:** on the two sheets only, an offset, a blur and a colour, no spread. Allowed. Each sheet also stands apart by a 2-pixel ink top edge and the dimmed page.

**Not in the app's toolkit, small:**

- `text-decoration-thickness: 2px` and `text-underline-offset: 3px` (lines 110, 172, 284 of the CSS): the thick underline under the person's own name and the thick strike through the old name. The toolkit has underline and strike-through, not their thickness or offset.
- `display: inline-flex` (lines 140, 146), for buttons that take their label's width.
- One sibling selector (line 133) hides every member's mark after the first in an arrival line. The script draws up to three and the CSS removes two, so "Earnest Lynx and Festive Seal arrived." shows one mark.

**Words.** Every piece of text on both sheets traces to the model: 0 of 1,400 text nodes per sheet are words of the designer's own. Three numbers stand alone, each from the model: the nearest group's distance and its count of people, and the name changes left.

**What the script reads besides the model:** the page's height and its two insets, and from the page's own state `open`, `readingOlder` and `step`. Nothing about which scene it is.

## 8. The settled layout

- **One column, one edge.** Every message's text starts at x 64 (x 60 in the dense room), with the sender's mark at x 40 and the name above it or, in a room of more than 30, inline before it. Nothing sits on two sides.
- **The top bar: 102 pixels with the 40-pixel status inset, 62 without.** Round 1's was 169 with it. It holds the room's age and reach on one line, then the person's own name as a sentence in a pressable control, then one control with three members' marks and the two counts. With no room the bar is the inset alone, 40.
- The 62 is reached by overlap: the facts line is 18 high from y 42 and the controls start at y 54, so the two rows share 6 pixels. That is what puts a stroke through the words (section 4).
- **The change of room:** one card, 396 wide and 84 high, 8 above the composer, lying over the conversation. The conversation's box is 733 high with and without it. It carries the sentence, the old name struck through beside the new one, each with its mark, and Close (63 by 48).

## 9. Whether each invented thing is a fact

For each: what it draws, whether it changes across scenes, whether the value can be read back.

| Thing | Draws | Changes across scenes | Read back? |
|---|---|---|---|
| **The room's line** (bar, conversation's edge, composer) | that there is a room; its age by width (2 under an hour, 3 under three hours, 4 from three hours); the connection (solid, dashed) | `quiet-two` 2, `busy-twelve` 2, `moved` 2, the 8-hour room 4; dashed in `offline` and `replaced`; dotted grey with no room | "Older" yes, between the youngest and the oldest. Not a number. Stops changing at 3 hours |
| **The rungs** (top of the line) | the room's age: one rung per full 10 minutes up to 18, then one thicker rung per further hour up to 4 | 0 rungs at 20 seconds, 1 at 20 minutes, 3 at 38, 4 at 42, 5 at 53, 22 at 8 hours 30 | Up to about six, by counting. Beyond that they are 2-pixel bars 1 pixel apart and cannot be counted. **The same from 7 hours to any age** (probe: 7 hours 10 and 26 hours draw the same 23 bars). **From 3 hours they leave the bar**: section below |
| **The knot** | a message of the person's own | 5 in `busy-twelve`, 2 in `two-hundred`, 0 in `quiet-two` | Yes |
| **The silence** (dashed stretch with ticks) | the gap between two messages, or since the last one, from 90 seconds: one tick a minute under 10 minutes, one per 5 minutes from 10 | 1, 2, 4 and 30 minutes in the scenes | Short ones, by counting. **Not in order of length** (probe): 9 minutes is 68 high, 10 minutes is 30, 30 minutes is 62. **Has no limit**: 3 hours is 302 high, 8 hours is 782, more than the conversation's 733 |
| **The arrival and departure ticks** | who came (a tick to the right of the line) and who went (to the left), with the member's mark, hollow for one who left | `people-changed` both, `left-alone` one | The direction of the tick is 12 by 1 pixels; the words carry it |
| **The card's picture** | which change: a thread and knot meeting the line (joined), a branch joining it (merged), the old line capped and a dashed hop to a new one (moved) | three different pictures in `quiet-two`, `merged-in`, `moved`; none for a change of name or for being alone | Which kind, yes. Not how many rooms merged |
| **The marks in the "merged" card** | the members who arrived at the merge | 5 marks for 5 arrivals | Yes |
| **A member's mark** | the member's cue number | section 10 | It is an identity, not a value |
| **The status square** | a message's state, and the connection's | empty, filled, half, struck; all four appear | Yes, with the words |
| **The marks on the line with no room** | which report: an open square (looking), a bar across the line (refused), a gap (no position), a capped stub with the person's old name (the room ended) | five different pictures in six scenes; `finding-position` and `finding-room` share one, and share their words in the model | Which state, with the sentence |
| **The bearing grid** | the nearest room's direction, one of eight | north-east in both scenes that have one; I could check no other value | Yes, if up is north |
| **The people squares** | how many are in the nearest room, to 12, with the number | 4 in both scenes | Yes |
| **The three name squares** | name changes left | 3 in `name-open`; probe: 1 and 0 draw one and none filled | Yes |
| **The three marks in the members control** | the first three members who are here and not the reader | 1 mark in `quiet-two`, 2 in `long-names`, 3 elsewhere, 0 when alone | That others are here; always the lowest cue numbers, so the same three for a room's whole life |
| **The composer's turn** | that what is written goes into this room | solid, dashed, absent | It is the idea, not a value |

**Decoration: none found.** Nothing on the page is constant across the scenes and nothing draws from outside the model. The weakest facts are the tick's direction and the three marks in the members control.

**The rungs outside the bar.** The rungs start 11 below the top of a 62-high box and take 3 each. Seventeen fit (to 2 hours 59 minutes; probe). In the three scenes of the 8-hour room, `two-hundred`, `reading-older` and `members-open`, 23 bars are drawn, the lowest ends at y 124 and the bar ends at y 102: **5 bars and 22 pixels outside their parent**, lying over the first lines of the conversation's edge. The scaffold's rules say that on Android a view cuts off what hangs outside it, so there the gauge would stop at the bar's edge for every room of 3 hours or more. Pictures: `pictures\close\top-bars-3x-light.png`, `pictures\rows\light-row04.png`, `pictures\probes\age-gauge-older-rooms.png`.

## 10. Members' marks

A mark is a 3 by 3 grid of squares with 3 to 6 filled, in one piece. It is drawn 14 wide in the dense room and the members control, 17 in the conversation, 20 in the list, 64 on the name sheet.

- **155 distinct marks**, then the same shapes again standing on a bar: 310 before a repeat.
- They are fewer than they look: 106 if a shape moved inside its box counts as the same shape, and **22 if turned and mirrored copies count as the same**.
- **Room of 12 (`busy-twelve`): 12 members, 12 different marks, none shared.** All twelve have 4 or 5 squares in the top two rows. 4 pairs are one shape turned or mirrored (Breezy Falcon and Mellow Capybara; Calm Heron and Quirky Narwhal; Curious Otter and Gentle Ibex; Sunny Kestrel and Plucky Wombat). **11 pairs differ by a single square**, 20 more by two.
- `merged-in`: 17 members, 17 marks, 16 pairs one square apart.
- **Room of 200: 200 different marks.** 45 members wear a shape another member wears, told apart by the bar. 117 pairs are one shape in two positions; 738 pairs are one square apart.
- The drawn marks match the cue numbers: I read 246 marks in `members-open` back from their squares and all 246 are the pattern their number gives.
- **With all colour removed:** the marks hold no colour, so they are exactly as different as they were. They differ by shape alone, and by little.
- Away is hollow squares, 1-pixel outlines: 35 hollow marks in the list of 200.

## 11. Buttons, fields and chips, measured

| Thing | What it is | Against the ground |
|---|---|---|
| Secondary press (own name, members, Close, Try again) | an open corner: a 2-pixel ink stroke down the left and along the bottom, joined by a 10-pixel curve. No fill, no top, no right | 16.9 light, 15.0 dark |
| Primary press (Continue, Open settings, Use it here, Another nickname, "14 new messages", Send when ready) | a solid ink block, square but for one 14-pixel curve at the bottom left | 16.9, 15.0 |
| Send, nothing typed | the same block in grey | 6.19, 7.36 |
| Off (Send, Another nickname) | a 2-pixel dashed outline in faint grey, grey label | 3.19, 3.84 |
| The field | no box: the hint "Message" standing on the room's line where it has turned along the bottom | 4.92, 7.94 (the line) |
| Open (a control whose sheet is showing) | the open corner filled with ink, words in paper | 16.9, 15.0 |
| Chips | none. The members control holds three marks and two counts | |

## 12. Type

- **Overpass** (embedded, weights 400 to 700) for everything that is not a message: names 13 bold, the top bar 13 and 14, cards 14, buttons 14 and 15 bold, headings 20 to 30, the list 15.
- **The system's face** for messages: 15 on 21 in a room, 14 on 19 in a room of more than 30; also the hint and the draft, and the paragraph before the location question (17 on 26).
- **Smallest text: 12**, the time beside a name (weight 500, grey, 6.19 to 1) and "Getting another name…". Status words under a message are 12.5.
- 33 combinations of size, line height and weight in all.

## 13. What the scaffold cannot measure

**Text at 200 % (B13), from the CSS.** Almost every box has a fixed height in pixels. What breaks first is the top bar: it is 62 high by a constant in the script, the facts line is 18 high, each control 48, the name sentence two lines of 17. At double size the name sentence alone needs 68. Next the composer: a 34-high field and a 56-wide Send for a word that would then be about 75 wide. Then the list's rows of 40.

**320 wide (B14), by probe.** I drew twelve scenes at 320. Nothing runs outside the frame and nothing scrolls sideways. The name sentence wraps to two lines and still fits. Two things are shortened: the reach sentence in the room of 200 ("Reaches 1 km or mor…"), and in `long-names` the sender's name on its one line ("Antidisestablishmentarian Hipp…", 263 wide in 204), which at that width hides the number that tells two such names apart. Picture: `pictures\probes\narrow-320-first-five.png`.

## 14. Other probes

- **The person's own name at 40 characters,** before the corrected scene showed it: cut the same way in the top bar; whole on the name sheet (three lines) and in the "moved" card (two lines each). `pictures\probes\long-own-name.png`.
- **The members list for a room of 12:** the sheet's top is fixed at y 150, so 12 rows of 40 leave about 190 pixels of empty sheet. No scene draws it. `pictures\probes\members-of-twelve.png`.
- **No name changes left:** three empty squares, "0", and the button as a dashed outline. `pictures\probes\name-sheet-none-left-and-one-left.png`.
- **The second series of marks** (cue 155 and up): the shape squeezed to stand on a bar; legible at 20. `pictures\close\marks-second-series-3x-light.png`.

## Pictures

- Both sheets on the corrected data: `pictures\sheet-light.png`, `pictures\sheet-dark.png`, and cut into rows of three frames in `pictures\rows\`.
- Close views in `pictures\close\`, probes in `pictures\probes\`.
- Taken before the scenes were corrected, of scenes the correction did not touch or with facts I set myself: `pictures\close\busy-twelve-topbar-3x-light.png`, `pictures\close\cards-3x-light.png` (its second card shows `merged-in` with the earlier cue numbers, so its five marks differ from today's; the gap it shows is the same), and every picture in `pictures\probes\`.

## After reading the designer's notes

The notes give ten contrast pairs, ten press sizes and four heights. All of them agree with mine to the last digit. What does not agree is in `critique.md` under "Contradictions with the designer's notes".

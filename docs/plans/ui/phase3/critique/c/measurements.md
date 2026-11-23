# Direction C, "Signal": measurements

Written by the critic of direction C, 2026-11-14, before the designer's `NOTES.md` was opened. `critique.md` beside this file is the report; this is the record it rests on.

## How it was measured

- Chromaphore 156, headless, temporary profile, device pixel ratio 1, the pages opened from disk: `sheet.html?d=c&appearance=light` and `...=dark`.
- `measure.js` (beside this file) was loaded into each sheet by a script tag from the critic's own browser session. It reads the drawn page and writes nothing. For every frame it scrolls the frame into view and collects:
  - **text:** every text node, one rectangle per line (`Range.getClientRects`), its colour from computed style, and the ground behind it by compositing the background colours of `document.elementsFromPoint` at the line's centre, from the bottom up to the text's own element. Lines under the scrim of an open sheet are counted apart and not judged.
  - **marks:** for a declared list of 33 selectors (member marks, the reader's mark, tone marks, the pending ring, rings of the place figure, buttons, the field, Send, bubbles, the dock, bands), the fill and each border against the ground 2 px outside the element and against what is inside it.
  - **pressables:** everything with `data-press` or `role="button"`, plus the composer's field (it is not marked as pressable and plainly is one). Border-box rectangle, and the gap between every pair in one frame (the straight distance between rectangles).
  - **boxes:** any element whose content is larger than its box, and any element that reaches outside its parent.
  - **heights:** the panel, the stream, the dock and the composer, and how many message lines (`.c-other-text`, `.c-bubble`) lie wholly inside the stream.
  - **rules:** computed `display`, `position`, shadows, background images, filters, blend modes, transforms, opacity, pseudo-element content and font weights of every element; and a text search of `direction.css` and `direction.js`.
  - **words:** every text node against every string and number in `window.pageModel(scene)`.
- The first light run was on data hash `8572f9b3`. The scaffold was corrected while this was going on; both appearances were then measured on `2c9d1e9a`, and every number below is from that run. The light numbers were the same on both hashes, apart from one more line of text (the new "Sent.").
- **Probes.** Three things the 27 scenes do not show were drawn in the browser's memory by calling `window.DIRECTIONS.c.render` with a scene changed in one respect, inside a copy of the frame. No file was changed. They are marked "probe" wherever they are used, and their pictures are `probe-*.png`.

## 1. The pages are sound

| | light | dark |
|---|---|---|
| `data-ready` | true | true |
| `data-error` | empty | empty |
| `data-check` | 0 | 0 |
| `data-scenes`, frames drawn, red boxes | 27, 27, 0 | 27, 27, 0 |
| `data-hash` | 2c9d1e9a | 2c9d1e9a |

## 2. Touch targets (B11)

92 pressables in each appearance: 73 marked as pressable, and the composer's field in the 19 frames that have one. **None is under 48 by 48.** Smallest: the dock's "Close", 67.1 by 48. Every other one is 48 high or more.

| Pressable | Size | Scenes |
|---|---|---|
| The room row (opens the list) | 412 by 95, or 116 in `left-alone` | 19 |
| The name row (opens the name) | 412 by 52 | 19 |
| Compact count, compact name (keyboard open) | 94.2 by 48, 296.8 by 48 | 1 |
| Field | 304.8 by 48 (50 when focused) | 19 |
| Send | 75.2 by 48 | 19 |
| Dock "Close" | 67.1 by 48 | 5 |
| "Try again" | 100.3 by 48 | 2 |
| "14 new messages" | 178.3 by 48 | 1 |
| Sheet "Close" | 88 by 48 | 2 |
| "Continue", "Another nickname" | 372 by 52, 370 by 52 | 1 each |
| "Open settings" | 356 by 48 | 1 |
| "Use it here" | 117.5 by 48 | 1 |

**Gaps.** No pair is closer than 8. The closest: field to Send, 8.0 (19 frames); room row to name row, 9; compact count to compact name, 9; "Use it here" to the room row, 12; "14 new messages" to the field, 17; "Try again" to Send, 21.

Not pressable in the markup and not counted: the member rows of the open list (44 high, no mark that says "press"), and the scrim behind a sheet.

## 3. Contrast (B12)

**Text.** 672 visible lines of text judged in each appearance (79 more lie under a scrim), in 76 distinct pairs of colour, ground, size and weight. Large text is taken as 24 and up, or 18.5 and up at weight 700 or more; 600 and 650 are not counted as bold. **No failure in either appearance.**

Lowest ten, light:

| Ratio | Needs | What | Where |
|---|---|---|---|
| 4.68 | 4.5 | "!" in the warning mark, #FFFFFF on #A86400, 11 and 13 px | `busy-twelve-failed`, `offline`, `replaced` |
| 5.48 | 3 | chevron on the highlighted name row, #5B5869 on #E6E2FF | `moved`, `name-changed` |
| 5.48 | 4.5 | the old name, struck through, and the arrow, in the dock | `moved` |
| 5.75 | 4.5 | "×" in the danger mark, #FFFFFF on #C5251A | `busy-twelve-failed`, `name-no-more`, `replaced` |
| 5.82 | 4.5 | "Send" when off, #5B5869 on #ECEBF1 | 18 frames |
| 5.82 | 4.5 | "Nothing can be sent from here." | `replaced` |
| 6.20 | 4.5 | secondary text on the panel, #5B5869 on #F3F2F8 (reach phrase, "1 away", arrivals, the wait page's second sentence) | 19 frames |
| 6.49 | 4.5 | accent ink on the accent tint, #4231CF on #E6E2FF (the new name) | `moved`, `name-changed` |
| 6.79 | 4.5 | danger band text, #A0180F on #FDE8E6 | `replaced` |
| 6.90 | 4.5 | secondary text on white (times, hints, statuses) | 19 frames |

Lowest, dark: 5.90 (#A9A5B8 on #2A2552, `moved` and `name-changed`), 6.29 (#ABA2FF on #2A2552), 6.47 ("Send" off), 6.91 (#120E33 on the accent #9C90FF: every own bubble and every accent button), 6.94, 7.17, 7.26.

**Marks that carry meaning** (3:1 against what is beside them). No failure in either appearance.

| Mark | Light | Dark |
|---|---|---|
| Member marks (7 hues) on the stream and the sheet | 5.18 to 6.28 | 6.72 to 10.11 |
| The reader's ring and dot | 6.40 on the panel, 7.12 on white, 5.66 on the tint | 6.51, 5.28 on the tint |
| Warning mark | 4.68 on white, 4.19 on the warning band | 9.28, 7.41 |
| Danger mark | 5.75 on white, 4.85 to 5.16 on bands and the dock | 5.65 to 6.97 |
| Quiet ring, pending ring, away ring (#5B5869 / #A9A5B8) | 6.20 to 6.90 | 6.94 to 7.97 |
| Field edge, outline button edge, off Send's dashed edge (#85829A / #77738C) | 3.71 outside; 3.13 against Send's own fill | 4.20 outside; 3.41 against Send's own fill |
| Outer ring of the place figure | 3.34 | 3.83 |
| Reach disc's edge, the "you" dot | 6.40; 5.66 on the disc | 6.51; 5.28 |
| Dock's left bar | 7.12 (accent); 3.71 outside and 3.34 inside when asking | 7.14; 4.20 and 3.65 |
| Failed bubble's dashed edge | 4.68 (warning), 5.75 (danger) | 9.28, 6.97 |
| Own bubble, "new messages" pill, Send when on, against the page | 7.12 | 7.14 |

Below 3:1, and judged decoration because something else says the same thing: the highlighted name row's tint against the panel (1.13 light, 1.23 dark); the dock's own fill and hairline (1.11 and 1.30 light; 1.15 and 1.36 dark); the bands' fills against the panel (1.00 to 1.11 light; 1.09 to 1.14 dark); the two inner rings of the place figure (1.42 light, 1.24 dark, and 1.01 where the reach disc lies under them in dark); the reach disc's fill (1.13, 1.23).

**A sheet against the dimmed page behind it:** light, the sheet's fill 2.55 to 2.79 and its hairline 1.95 to 2.14; dark, the fill 1.14 to 1.16 and the hairline 1.41 to 1.44. In dark the sheet is told from the page by 1.16:1 and a shadow that cannot be seen on black.

## 4. Nothing cut or covered

- **Outside the frame or in the top inset:** nothing, in any scene.
- **Text overlapping text:** none. (Three hits in `name-open` are two lines of one sentence whose glyph boxes share 2 px; nothing overlaps to the eye.)
- **Text shortened:** one place only, on purpose: the too-long refused message in `busy-twelve-failed` is held to 4 lines of 16 (88 of 352 px) with an ellipsis at the end. No name is shortened anywhere. In `long-names` "Antidisestablishmentarian Hippopotamus 2" is drawn whole on one line beside its time, and "Mellow Otter" and "Mellow Otter 2" both whole.
- **Cut at the top edge of the stream,** as in any scrolled list: a name line in `busy-twelve` (89 % showing), `merged-in`, `name-no-more`, `report-unanswered` (11 %), `name-changed` (63 %), `name-open` (95 %), and a message line in `offline` (48 %).
- **`keyboard-open`:** the composer is at 548 to 615 of a 615 page, whole. The newest message is at 475 to 515 with its time to 536; the stream ends at 548. Both whole.
- **Boxes larger than their content area:** the 40 px count's glyph box is 48 high in a 44 line (4 px over); the 26 px chevron is 30 high in a 26 line. Nothing shows as cut here; a phone may differ (see the report).

## 5. Colour alone

| Pair of states | What differs besides colour |
|---|---|
| Send off and on | Dashed edge against a solid fill; the fills differ in lightness by 5.9:1 |
| Own message delivered, and failed | Filled against outlined and dashed; a mark and a sentence under the failed one |
| Not delivered, and refused | Square with "!" against disc with "×"; the sentence; "Try again" on one only |
| Sending, sent, delivered | Dotted ring and "Sending…"; "✓" and "Sent."; a time alone |
| The three bands (quiet, warning, danger) | Ring, square with "!", disc with "×"; the sentence |
| Here and away, in the list | A section heading; in the panel, a count with a hollow ring |
| The reader and others, in the list | Ring-and-dot against a member mark; weight 700; "(you)"; first place |
| The reader's name in a sentence | Weight 700 |
| Two members | The name; then one of 3 shapes |
| Place figure: looking, alone, in a room, refused | Dashed rings and a hollow dot; solid rings and a dot; a disc; dotted rings and no dot |
| The field, focused | Edge 2 px against 1.5 px, and the keyboard |
| **The name row, just changed** | **Nothing on the row itself:** a tint at 1.13:1 (light), 1.23:1 (dark). The dock says it in words while its card is up |
| The dock when moved, and otherwise | The glyph and the words |

## 6. Height

Frame 915 high; the top inset is 40 and the bottom inset 24.

| Scene | Panel | Stream | Dock | Composer | Messages wholly in view |
|---|---|---|---|---|---|
| `busy-twelve` | 197 | **629** (605 inside its padding) | 0 | 89 | **10** of 25 |
| `keyboard-open` (page 615) | 93 | **455** (431) | 0 | 67 | **7** of 25 |
| `two-hundred` | 197 | 629 | 0 | 89 | 10 |
| `reading-older` | 197 | 573 | 56 | 89 | 9 |
| `people-changed` | 255 | 571 | 0 | 89 | 9 |
| `merged-in`, `name-no-more`, `quiet-two` | 197 | 553 | 68 | 89 | 9 |
| `name-changed` | 197 | 563 | 58 | 89 | 9 |
| `name-asking` | 197 | 570 | 51 | 89 | 9 |
| `moved` | 197 | 478 | 143 | 89 | (empty) |
| `left-alone` | 254 | 572 | 0 | 89 | 3 of 3 |
| `reconnecting` | 252 | 574 | 0 | 89 | 9 |
| `report-unanswered` | 273 | 553 | 0 | 89 | 9 |
| `offline` | 334 | 492 | 0 | 89 | 6 |
| `replaced` | 350 | 476 | 0 | 89 | 7 |
| `busy-twelve-failed` | 197 | 629 | 0 | 89 | 7 of 26 |

One message of one line from someone else costs 60 (name line 19, gap 3, text 22, gap 16); one of the reader's own costs 77 (bubble 40, gap 4, time 17, gap 16).

The panel's own content is 157 high (197 less the inset): 17 % of the screen.

**Probes: the keyboard open in states the scenes do not combine it with** (frame 412 by 915, keyboard 300, page 615):

| Probe | Panel | Stream | Dock | Messages |
|---|---|---|---|---|
| `moved` + keyboard | 93 | 304 | 143 | (empty) |
| `offline` + keyboard | 230 | 318 | 0 | 4 |
| `merged-in` + keyboard | 93 | 379 | 68 | 5 |
| `reading-older` + keyboard | 93 | 399 | 56 | 7 |
| `keyboard-open` with a 146-character draft | 93 | 367 | 0 | 5 (the field is 138 high and has no stated limit) |
| `left-alone` + keyboard | 93 | 455 | 0 | 3; the panel reads "1 here" and no longer says a message would reach nobody |
| `people-changed` + keyboard | 93 | 455 | 0 | 7; the arrivals and departures are not drawn |

**Probes: a small phone** (360 by 640, keyboard 280, page 360; the size is the critic's choice):

| Probe | Panel | Stream | Dock | Composer | Result |
|---|---|---|---|---|---|
| `keyboard-open` | 93 | 178 | 0 | 89 (the draft wraps) | 2 messages |
| `merged-in` + keyboard | 93 | 81 | 89 | 89 | no message whole |
| `moved` + keyboard | 93 | 24 | 185 | 89 | **the composer ends 39 px below the page, under the keyboard** |
| `offline` + keyboard | 251 | 24 | 0 | 89 | the composer ends 4 px below the page; no message |
| `busy-twelve`, no keyboard | 197 | 354 | 0 | 89 | 5 messages |
| `offline`, no keyboard | 355 | 196 | 0 | 89 | 1 message |

## 7. The rules

- **CSS:** no grid, float, table, gradient, blur, filter, blend mode, hover, pseudo-element, image, font file, transition, animation or network address. One shadow, on the sheet (`0 -6px 24px`), which opens over the page. `position` is only `relative` and `absolute`. `opacity` only on the scrim.
- **Computed, over every element of both sheets:** the same. `display` is `flex`, `block` (the browser's default for a `div` holding text), `inline` (a `span` inside a sentence), `none` once, and `flow-root` once (the 4-line clamp, which is `numberOfLines` in the app).
- **Script:** reads `model` and `env` only. No clock, window, storage, timer or network. It reads `model.ui`, `model.previous` and nothing else about the scene.
- **Words:** every text node in all 27 scenes, both appearances, is found in the scene's model, or is one of eleven characters used as marks: `›` `✓` `×` `!` `↻` `→` `↓` `◎` `+` `−` `·`. No word of the direction's own. The list's two section headings are drawn in capitals by style ("165 HERE", "35 AWAY").
- **Font weights in use:** 400, 600, 650, 700, 750, 800. **Font sizes in use:** 11, 13, 14, 15, 16, 17, 18, 20, 22, 24, 26, 40.

## 8. What the scaffold cannot measure, probed

Both are the critic's approximations, drawn in memory.

**320 wide** (frame 320 by 915): no sideways overflow and nothing outside the frame in the 12 scenes tried. Every pressable stays 48 high. The reach phrase wraps, so the panel grows from 197 to 218 (240 in `members-open`'s room, where "35 away" wraps too); `moved`'s dock grows from 143 to 208; with the keyboard open the draft wraps and the stream is 433.

**Text at 200 %** (every font size and line height doubled, boxes left alone, frame 412 by 915):

| Scene | What happens |
|---|---|
| `before-location` | The page needs 1,020 of 915. **"Continue" ends at 980: the screen's only control is off the bottom,** and the page does not scroll. The figure rides up under the status strip |
| `no-room-again` | Needs 922 of 915 |
| `moved` | Panel 356, dock 460: the stream is nothing and **the composer ends 44 px below the page** |
| `offline` | Panel 741, stream 63: no message |
| `replaced` | Panel 694, stream 92: no message |
| `busy-twelve` | Panel 394 (43 % of the screen), stream 410, 3 messages |
| `people-changed` | Panel 532, stream 272, 2 messages |
| `keyboard-open` | Panel 169, composer 133, stream 313, 2 messages |

## 9. Other numbers

- **The wait page's figure** stands at a different height in each of the seven scenes that have it: top at 231 (`before-location`), 299 (`finding-position`), 272 (`permission-refused`), 310 (`no-position`), 326 (`finding-room`), 313 (`no-room`), 282 (`no-room-again`). A span of 95. Along the ordinary start, finding a position, then finding the room, then nobody near, it goes 299, 326, 313.
- **Member marks.** 7 hues by 3 shapes, 21 marks, 8 to 14 px. The busy room's 11 others have 11 different marks. The room of 200: all 21 in use, up to 16 members on one mark. `merged-in` (16 others): 12 different, three members on one. `moved` (5 others): 4 different, two members on the same mark. With 21 marks drawn by hash, two of five others share one in about 4 rooms of 10.
- **Regions that take height from the stream when they appear:** the "new messages" pill 56; a dock card 51 to 143; a band 55 to 153; the arrivals lines 54 to 58.

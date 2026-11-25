# Direction D, "Ledger": the critic's measurements

Written by the critic of direction D (Claude Fable 5.2), 2026-11-14, before opening the designer's `NOTES.md`. Everything here was read by script from the pages opened from disk in the Chromaphore browser (headless, temporary profile, 1536 wide, device pixel ratio 1.25), or from the direction's `direction.js` and `direction.css`. The scripts are beside this file: `measure.js`, `measure2.js`. Sizes are CSS pixels. At this pixel ratio a 2 px border draws 1.6 px, which is why some heights read 93.6 and not 94.

## 1. The pages are sound

| | light | dark |
|---|---|---|
| `data-ready` | true | true |
| `data-error` | empty | empty |
| `data-check` | 0 | 0 |
| scenes drawn | 28, none as an error box | 28, none |
| data hash | `ef37b6f1` | `ef37b6f1` |
| embedded face | "Ledger Instruments" 600, loaded | the same |

## 2. Touch targets

111 pressable things in each appearance: every `button`, and the message field. None is under 48 by 48; none is nearer than 8 to another.

| Thing | Drawn size | Nearest neighbour |
|---|---|---|
| Name control (top bar) | 172 to 329 by 48 | 8 from the members control |
| Members control (top bar) | 51 to 208 by 48 | 8 |
| Message field | 296 by 48 | 12 from Send |
| Send | 76 by 48 | 12 |
| Continue | 384 by 48 | none |
| Close | 64.6 by 48 | 13 from the members control (sheets); 25 from Send (slips) |
| Try again | 90.3 by 48 | 17.6 from the field |
| Open settings | 122.7 by 48 | none |
| Another nickname | 203 by 48 | none |
| Use it here | 100.7 by 48 | 20.6 |
| "14 new messages" | 170.1 by 48 | 15.6 from the field |

## 3. Contrast

Text: 1,478 pieces of text in each appearance, colour against the composited fills of its ancestors. No failure in either appearance.

Lowest, light: 5.09 "35 away" on the pressed members control (`members-open`); 6.28 every grey line on the page ground (hints, times, "Sending…", the disabled Send's label); 6.88 "1 away" and "Getting another name…" on the plate; 6.92 away names in the list.
Lowest, dark: 4.68 "35 away" on the pressed members control; 5.61 grey text on the sheet; 6.46 grey text on the page ground.

Marks and edges, every fill and border against what is behind it. Below 3 to 1:

| Mark | Light | Dark | Scenes | Does it carry meaning |
|---|---|---|---|---|
| Send with nothing typed: its grey block against the page | 1.46 | 1.48 | 17 | Yes: it is the control's whole shape. Its label is 11 to 1 on the block |
| A flap tile against the plate, and the split line across it | 1.35 | 1.39 | 21 | The tile is what makes the digits "flaps"; the digits themselves are white on it |
| The pressed look of the name and members controls (fill) | 1.35 | 1.39 | 2 | Yes, with two helpers: the corner ticks grow from 8 to 12 and brighten, and the sheet is open |
| The plate against the page | 16.4 | 1.29 (edge 1.43) | all | Grouping only. In dark the black plate nearly joins the page |
| Slips, bands and sheets: fill against the page | 1.10 | 1.15 | every scene that has one | No: each has a 2 px ink rule or frame |
| Rule above the composer; minute rules; list row rules | 1.46 to 1.60 | 1.28 to 1.48 | most | No: separators |

Everything else is 3.3 or more: away members' marks 3.43 on the page and 3.78 on a sheet (light), 3.80 and 3.30 (dark); used pips 3.78 and 3.30; empty flap outlines 3.43 and 3.80; corner ticks 16.4 on the page and 6.88 on the plate (light); the field's rule 16.4.

## 4. Cut, covered, hanging outside

- **In the 28 scenes no text is clipped by mistake.** One clamp is deliberate: the refused long message in `busy-twelve-failed` shows 3 of its 14 lines, cut at the end.
- **No name is shortened** in any scene; "Antidisestablishmentarian Hippopotamus 2" fits its line in `long-names` with the time beside it.
- **`keyboard-open`:** the newest message ends 10 above the composer; nothing covers it or the composer.
- **What notices cover.** The strong card sits 6 above the composer, 71 to 96 tall, and covers the two newest messages in `merged-in`, `name-changed` and `name-no-more`. The quiet strip and the connection band sit at the top of the conversation, 42 to 81 tall, over the oldest lines in view. "14 new messages" covers two lines in `reading-older`.
- **Hanging outside its parent** (the rules say Android clips this): the tally's cross bar, 1.2 px each side of its gate (84 gates, 18 scenes); the crosshair, drawn at 1.375 times its box, 24 px above its holder (`finding-position`, `permission-refused`, `no-position`); the old room's plaque, 5 px left of the facts row, which is exactly where its left edge is drawn (`two-hundred`, `reading-older`, `members-open`); the two cuts of the broken scale bar, 2.2 px (the same three scenes).
- **The facts row has no slack in the old room.** In `two-hundred` the gap between "2 hours 35 minutes" and "Reaches 1 km or more from you" is 24.0, the least the layout allows, and the reach column ends 1.2 past the row. In an ordinary room the gap is 59 to 65.

### Outside the 28 scenes (the direction's own `render`, handed a changed copy of a scene's model)

- **The 40-character name as the reader's own.** `busy-twelve`: the name control grows to 62 tall in a 52 row. `keyboard-open`: 80 tall, from 15 above the plate (under the phone's clock) to 11 below it, and the long word runs 40 past the control and 32 over the members control. Room of 200: 80 tall, the word runs 49 over the members control. Picture: `close-long-own-name.png`. In the name sheet the two words wrap and nothing overflows; in the "moved" card the names wrap to two lines and the card grows from 96 to 145.
- **An older room at the size cap.** 5 hours 10 minutes: double plaque, 9 rungs, fits. 12 hours 35 minutes: 10 rungs, reach text ends at 407.9 of 412. 72 hours 35 minutes: 11 rungs and no hollow one, ends at 409.6.
- **A connection band and an arrivals strip at once.** Both start at the top of the conversation (133.6). The strip, 61.6 tall, lies wholly over the band, 41.6 tall.

## 5. States that differ in tone, and what else tells them apart

There is no hue, so every pair below differs in lightness at most.

| Pair | What else |
|---|---|
| Here and away | Solid and hollow tally strokes; the words "here" and "away"; "(away)" after the name in the list |
| The reader and everyone else | A square frame round the mark; "(you)" after the name; the text one weight heavier (500) |
| Send: can send, nothing typed, cannot send | Black block, grey block, dashed outline. The first two differ in tone only, strongly (the label flips from dark on grey to light on black) |
| Field: on, off | Solid and dashed rule; a different sentence |
| A message: sending, sent, refused, not delivered | Dashed square, solid square, square with a diagonal, half-filled square; and words on every one |
| Name changes left and used | Solid and hollow pips |
| Reconnecting, offline, opened elsewhere, report late | Dashed rule with two dashes; solid rule with a bar and a stop; an inverted band with a square; three dots; and a sentence each |
| A control at rest and pressed | Ticks 8 and 12, grey and white; a 1.35 to 1 fill |
| The old name and the new | Struck through and grey; bold with the framed mark |

## 6. Height

| Scene | Top bar | Conversation | Whole messages in view |
|---|---|---|---|
| `busy-twelve` | 94 (134 with the status inset) | 694 of 915 | 12, and 1 cut at the top |
| `two-hundred` | 94 (134) | 694 | 22 |
| `keyboard-open` | 54 (94) | 458 of 615 | 8, and 1 cut at the top |
| `moved-typing` | 54 (94) | 458, of which the card covers the lowest 102 | room is empty |

## 7. The rules

- **Kept:** flexbox and absolute positioning only; no grid, float, table, fixed or sticky; no gradient, blur, filter or blend; no hover; no pseudo-element with content; no image or icon file; no transition or animation; no network; no clock. One shadow, on the two sheets, which also have a 2 px rule and a dimmed page behind.
- **Words:** every piece of text in all 28 frames, both appearances, is inside a string or number of that scene's model. None is the designer's own.
- **No character is used as a mark.** Every mark is boxes, borders and turns.
- **Not in the rules' list, small:** `display: block` three times and `-webkit-box` for the three-line clamp (stand-ins for a box and `numberOfLines`); `text-decoration-thickness: 2px` on the two struck names (the rules' list of text styles has no thickness for a strike); a dashed border on one side only (the off field, the reconnecting band, the blank name line), which nothing has shown draws alike on both phones.
- **Hanging outside a parent:** the four in section 4.

## 8. The settled layout

- **One column:** every message's text starts at x = 48 in every scene (445 messages measured, in 18 scenes).
- **Top bar:** one line of facts (the room's start minute on tiles, its age, its reach), then the reader's name as a pressable sentence, then one members control. 94 tall, 134 with the status inset: 35 less than round 1's 169. With the keyboard open, 54 and 94.
- **The members control shows no members' marks.** It shows a tally of strokes and the two counts.
- **Change of room:** one card 6 above the composer, over the conversation; the conversation's box is 693.8 tall with and without it. It has a Close, 64.6 by 48. It holds the sentence, the old name struck with its old mark, an arrow, the new name with the framed mark.
- **Other notices sit elsewhere:** arrivals, departures and "nobody else here" are a strip at the top of the conversation with no Close; connection trouble is a band in the same place.

## 9. Colour

Every colour value in `direction.css` (27: 13 tokens in each appearance, the dimming layer among them, and one shadow) and every computed text, fill, edge and decoration colour of every element in all 56 frames has equal red, green and blue: saturation 0, no hue. `direction.js` holds no colour value.

Light: `#111111`, `#2c2c2c`, `#575757`, `#808080`, `#9c9c9c`, `#c8c8c8`, `#efefef`, `#f0f0f0`, `#fafafa`, `#ffffff`, and `rgba(17,17,17,0.55)`. Dark: `#000000`, `#202020`, `#262626`, `#2b2b2b`, `#3a3a3a`, `#3c3c3c`, `#7a7a7a`, `#8f8f8f`, `#a3a3a3`, `#eeeeee`, `#ffffff`, and `rgba(0,0,0,0.6)`. Shadow `rgba(0,0,0,0.35)`.

**Colours that carry a hue: none.**

## 10. Each invented thing, and the fact it draws

Read from the model and the drawn frame of every scene.

| Thing | Draws | Values seen across scenes | Does it change | Can the value be read back |
|---|---|---|---|---|
| Flap tiles, top left | `room.beganAtShort` | 16:39, 16:02, 14:05, 15:47, 15:58, 16:20, and "--:--" | Yes | Yes, as a time. That it is the room's start is not said anywhere |
| Plaque round the tiles | Age of 64 minutes or more (single), 256 or more (double) | None in 18 scenes, single in 3. Double in no scene | Yes | No: it says "old", not how old |
| Age rungs | One per doubling of the age from 1 minute, up to 11 | 0 (20 s), 5 (20 min), 6 (38 to 53 min), 8 (2 h 35) | Yes | Not without being told the rule. Each rung is 4 by 10 |
| Scale bar | One 6 px cell per 50 m of reach, broken at the cap | 1, 2, 3, 4, 5 cells, and 20 with a break | Yes | By counting cells, if told a cell is 50 m. The sentence is under it |
| Tally in the members control | `liveCount` solid, `awayCount` hollow, in fives; above 25 members one square per 25 | 2; 9+2 bars (11) and 1; 15 and 2; 5 and 1; 1; six squares + 15, one hollow square + 10 (165, 35) | Yes | Small rooms: yes, by counting. The square for 25 has to be told. The words are under it |
| Full tally in the members sheet | The same, every person a stroke | 165 solid, 35 hollow | One scene | Yes |
| Members' marks | `cue` modulo 18 | 18 shapes | Yes | Tells people apart; draws no value |
| Frame round a mark | The reader | On the name control, own lines, own row | Yes | Yes, with "(you)" beside it |
| Blank instruments | No room | 7 scenes | Fixed | Reads as "nothing yet" |
| Message glyphs | `status.kind` | dashed, solid, cut, half | Yes | With the words |
| Band glyphs | Connection state | 4 forms | Yes | With the words |
| Stroke in the arrivals strip | How many arrived or left, up to 5 | 2 solid, 1 hollow | Yes | Yes |
| Row of small marks in a card or strip | Who arrived or left | 5, 2, 1 | Yes | Only by matching them to the list |
| Pips | `another.changesLeft` | 3 solid (`name-open`), 3 hollow (`name-no-more`) | Yes | Yes |
| Crosshair | Report kind: looking, refused, not found | gapped, struck, dashed | Yes | With the words |
| Large empty tiles | Room not yet known | `finding-room` | One scene | With the words |
| Empty dashed square | No room | `no-room` | One scene | No: it is an empty dashed box |
| Bearing box | `nearest.bearing`, one of eight cells | north-east, twice | Same value both times | Yes |
| Tally and bar under "nearest" | `nearest.peopleCount`, `nearest.distanceM` | 4 people, 1.8 km, twice | Same value both times | Yes; the bar's 36 cells of 3 px cannot be counted |
| Stub of the room before | That there was one, and the reader's name in it | `no-room-again` | One scene | The name yes; the tiles are blank |
| **Draw nothing from the model:** the 64 px rule above "No messages yet"; the end ticks of the message field; the lone hollow rung and the lone 2 px tick left on the plate when there is no room, and the lone tick in `left-alone` | | | Never | Decoration, or a remnant |

## 11. Members' marks

- 18 shapes: solid square, ring, diamond, plus, dome, hollow square, two bars, disc, L, hollow diamond, triangle, three bars, half-filled square, quarter, square in a square, slash, half-filled disc, T.
- Room of 12 (`busy-twelve`): 12 members, 12 shapes, none shared. Room of 13: none shared. `merged-in`: 17 members, 16 shapes: the scene's cue numbers run to 18, and 0 and 18 both draw the solid square. Room of 200: every shape is shared by 11 or 12 members.
- There is no colour to remove. Each mark was redrawn from its computed geometry and compared with every other on a 16 by 16 grid (the share of ink not in common, 0 the same and 1 nothing shared). Closest pairs: solid square and disc 0.18; solid square and quarter 0.21; solid square and three bars 0.27; diamond and plus 0.29; diamond and dome 0.33. Every other pair is 0.33 or more.
- Sizes drawn: 16 in the conversation and the list, 14 in the dense conversation and the cards, 12 in the row of arrivals, 18 on the name control, 44 in the name sheet. The reader's framed mark is 25 across against 16 for everyone else.
- The reader's mark is the two upright bars in 13 of the 21 scenes with a room, and the old mark in 3 more.

## 12. Buttons, fields and chips

| Thing | What it is here | Its pressable look against what is beside it |
|---|---|---|
| Button (Close, Try again, Open settings, Another nickname, Use it here, and both top-bar controls) | Bold words with four corner ticks, each 8 by 8 with a 2 px stroke; no fill, no outline | 16.4 on the page, 6.88 on the plate |
| Send, Continue | A flat rectangle, square corners: black when it will send, grey with nothing typed, a dashed outline when it cannot | 16.4; 1.46; 6.28 |
| "14 new messages" | A black rectangle with a small arrow | 16.4 |
| Field | A 2 px rule under the text with a 12 px tick rising at each end; dashed when off | 16.4; 6.28 off |
| Chips | None. The members control is a button holding the tally | |

## 13. Type

| Face | Used for | Sizes |
|---|---|---|
| Barlow Condensed SemiBold (embedded as "Ledger Instruments") | The digits on the tiles; the age; the reach sentence; the two counts; message times; the numbers under "nearest" | 23; 15; 18 |
| The system's face (Segoe UI on this machine) | Everything else | Messages 16 on 22, weight 400, the reader's 500. Names 14 bold, 15 bold inline in the dense room. Status lines 14. Cards and bands 15. Lead sentences 20; the first screen's 28; the name in its sheet 30 |

Smallest text: 13, once ("Getting another name…", `name-asking`). Next 14: sender names, status lines, the arrivals strip. Smallest in the condensed face: 15, which includes the two counts and the sentence "Reaches about 150 m from you".

## What this scaffold cannot measure

- **Text at 200 %.** From the CSS: the top bar's two rows have fixed heights (40 and 52), the instrument text does not wrap, and each tile clips its digit. The top bar breaks first.
- **320 wide.** From the measured gap: an ordinary room's facts row has 38 px to spare at 412, so it stops fitting below about 374 wide; the old room at the cap has none to spare at 412. Nothing in that row wraps or shrinks. The facts row breaks first.
- A pressed look, motion, a real keyboard, a phone's own typeface.

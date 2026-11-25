# Direction F, "Field guide": the critic's measurements

Written by the critic (Claude Fable 5.2), 2026-11-14. The first version of this file was written before I read the designer's `NOTES.md`. The shared scenes were then corrected by the lead (data hash `ef37b6f1` became `7a178387`), and **every number below was taken again on the corrected scenes**; where a number changed, the new one is here. The direction's own files did not change between the two passes (`direction.js` and `direction.css` are dated 15:06, before both).

**How.** The pages were opened from disk in the Chromaphore browser, headless, with a temporary profile. `docs/plans/ui/round2/critique/f/measure.js` was loaded into `sheet.html?d=f&appearance=light` and `...=dark` (in the browser only). It reads computed styles and drawn rectangles of every element of every frame: text colour against the composited fills of its ancestors; the rectangle of each `[role=button]`, `.f-press` and the message field; each text line's rectangle against every clipping ancestor and against the cards that lie over the conversation; each colour drawn, converted to hue, saturation and lightness. `docs/plans/ui/round2/critique/f/experiment.js` drew extra frames with the direction's own `render` for what no scene shows: the page 320 wide, the page 206 wide (a 412 screen at 200 % web zoom), the name sheet and the members' list over the `long-names` room, and the room of 200 at other ages. Pictures are in `docs/plans/ui/round2/critique/f/pictures/`; the two whole sheets are `docs/plans/ui/round2/critique/f/sheet-light.png` and `docs/plans/ui/round2/critique/f/sheet-dark.png`.

**Density.** The browser's launches had 1 and 1.5 device pixels to a CSS pixel. Sizes differ between the two by under one pixel (a 1 px edge is two-thirds of a pixel at 1.5), so heights are given rounded: the conversation is 682 at one and 682.7 at the other.

## 1. The pages are sound

| | light | dark |
|---|---|---|
| `data-ready` | true | true |
| `data-error` | empty | empty |
| `data-check` | 0 | 0 |
| scenes | 28 (28 frames, 0 red boxes) | 28 (28 frames, 0 red boxes) |
| data hash | 7a178387 | 7a178387 |

Both font faces loaded (`Barlow Semi Condensed F` 500 and 600).

## 2. Touch targets (B11)

114 pressable rectangles per appearance (every `[role=button]`, `.f-press` and the message field). **None is under 48 by 48, and no two in one layer are closer than 8.**

| Thing | Drawn size |
|---|---|
| Send | 72 by 48 |
| Message field | 300 by 48 |
| Own name (the tag) | 226 to 332 by 48; 290 by 49 with the 40-character name |
| Members control | 48 to 154 by 48 (48 wide when the reader is alone: a count and no marks) |
| Close | 68 by 48 |
| Try again | 92 by 48 |
| Continue, Open settings | 200 by 48 |
| "14 new messages" | 151 by 48 |
| Use it here | 106 by 48 |
| Another nickname | 158 by 48 |

Smallest gaps: own name to members control exactly 8 (19 scenes); field to Send 12; "Try again" to the field and to Send 22; "14 new messages" to the field 19.

**Looks pressable and is not (seen, not in the markup):** the hollow rounded square before a family's heading in the members' sheet is 14 by 14 and reads as an unticked checkbox ("☐ Mammals 91"); the 20 by 20 hollow square at the head of the standing card reads as a checkbox before a label ("☐ Connecting to the server…", scene `reconnecting`); the four 14 by 14 hollow squares under "1.8 km" (`no-room`, `no-room-again`) read as empty boxes to fill in.

## 3. Contrast (B12)

**Text: 1,798 text nodes per appearance, 55 distinct pairs, no failure.** The lowest:

| Ratio | What | Colours | Appearance |
|---|---|---|---|
| 5.13 | "Send" when it cannot send; the field's hint "Message"; the time on a run | #61686D on #F3F4F3 | light |
| 5.55 | "Send" on the reader's hue 3 | #FFFFFF on #87620F | light |
| 5.78 | the adjective in the own-name tag; "Getting another name…" | #4F565B on #E0E3E4 | light |
| 6.40 | "Send" on the reader's hue 2 | #FFFFFF on #315EA6 | light |
| 6.77 | every secondary text on paper | #4F565B on #F3F4F3 | light |
| 6.21 | "Send" off; hint; time | #8F969B on #111314 | dark |
| 6.25 | the adjective in the tag | #ABB1B5 on #2A2F31 | dark |

**Marks and edges that carry meaning (3:1). Failures:**

| Ratio | Scene | Element | Colours |
|---|---|---|---|
| **1.17** light, **1.37** dark | every scene with a room | The fill of a quiet press against the page: the own-name tag, the members control, "Try again", and Send with nothing typed. It has no edge. The clipped corner, the one sign that it is pressable, is drawn in the page's colour against this fill, so the corner has the same ratio | #E0E3E4 on #F3F4F3; #2A2F31 on #111314 |
| **1.29** light, **1.25** dark | the 9 scenes with a change card, and both sheets | Close: the same fill on a card or a sheet | #E0E3E4 on #FFFFFF; #2A2F31 on #1A1D1F |
| **2.10 to 2.39** light (all 8 hues), **2.72 to 2.99** dark (4 of 8 hues) | `members-open` | An away member's mark, drawn at opacity 0.5 | e.g. #9DBB99 on #FFFFFF |
| **2.29 to 2.46** light | `people-changed`, `left-alone`, `moved`, `moved-typing`, `no-room-again` | The struck mark of a name that is gone, at opacity 0.55 (dark passes, 3.34 to 3.63) | e.g. #93B48F on #FFFFFF |

Passing: a full mark on paper 4.92 to 6.22 light, 7.72 to 10.1 dark; on a card or sheet 5.42 to 6.85 light, 7.02 to 9.19 dark; on the tag's grey 4.20 to 5.31 light, 5.61 to 7.35 dark; outline marks of own lines 5.80; dashed and solid slot edges 3.49 light, 4.28 dark; the off-state dashed edge of Send and of the field 3.49 / 4.28; the field's underline 16.2 / 16.0; pips 4.39 to 17.8; ticks 5.13 and 16.2; the ink press 16.2 / 16.0; Send in the reader's hue against the page 5.03 and 5.80 light, 9.84 and 8.74 dark.

Decorative rules, not counted: the hairline under the top bar and over the composer, 1.31 light and 1.50 dark; row rules in the sheet 1.45 / 1.37. The cards stand apart by a 1 px edge at 3.49 / 4.28, their fill against the page being 1.10.

Smaller fault: a mark's cut-outs are painted in the page's colour, but the reader's mark in the tag and the marks in the members control sit on the tag's grey (#F3F4F3 cut-outs on #E0E3E4 in light, #111314 on #2A2F31 in dark): a band that runs to the mark's edge ends in a notch of another grey.

## 4. Nothing cut or covered

- **No text is cut by its own box in any of the 28 scenes, in either appearance,** apart from what is meant: the conversation scrolled out at the top, the refused message held to three lines with an ellipsis, and the members' list of 200 running on below the sheet (4,318 px of list in an 818 px sheet).
- **One text runs outside its place: the room's age in the room of 200** (`two-hundred`, `reading-older`, `members-open`, both appearances). "8 hours 30 minutes" breaks onto two lines, 28 px in a row 20 px high, and its second line hangs **6.3 px below the top bar**: the rule under the bar runs through the word "minutes" (pictures `zoom-old-room-top-light.png`, `zoom-old-room-top-dark.png`).
- **The 40-character name as the person's own** (`long-names`, picture `zoom-long-name-top-light.png`): whole in the tag, on two lines at 17 px on 19 ("Antidisestablishmentarian" 176 px, "Hippopotamus 2" 110 px). The tag grows from 48 to 49 and the top bar by 1 px. The two lines fill the tag from edge to edge: the three squares under the name sit flush on the tag's bottom edge (0 px under them; 7.5 px in every other scene). In the transcript the name is whole; in a run head that also holds a time, "(you)" drops to a second line.
- **Covered by the change card** (it lies over the newest end of the conversation, by the settled layout):

| Scene | Card height | What is under it |
|---|---|---|
| `quiet-two` | 70 | The whole of "No messages yet. Only messages sent while you are here are shown.": the conversation is blank above the card |
| `moved`, `moved-typing` | 86 | The same sentence |
| `people-changed` | 118 | The 2 newest messages, the reader's own last one and its "Sent." among them; a third is sliced through the name |
| `merged-in` | 138 | The 3 newest messages |
| `left-alone` | 111 | 2 of the room's 3 messages |
| `name-changed` | 70 | The reader's newest message; the one above is sliced |
| `name-no-more` | 86 | The same |
| `no-room-again` | 86 | Nothing |

- **Covered by the standing card** (top of the conversation, 8 px below the top bar; 48, 60, 85 and 116 high in `reconnecting`, `report-unanswered`, `offline`, `replaced`): 1 or 2 of the oldest messages in view. In the 8 px strip between the top bar and the card, sliced text shows: `offline` (a line with its top 6 px gone), `report-unanswered` (10 px gone), `replaced` (a name with 13 px gone); in `reconnecting` the foot of a mark.
- **"14 new messages"** (`reading-older`) lies over the end of the last line in view.
- **`keyboard-open`:** the composer and the newest message are both in view; nothing lies over them.

## 5. Colour alone

No pair of states differs by hue alone.

| Pair | Also told by |
|---|---|
| Send can send / nothing typed / cannot send | a dark filled block / a pale filled block (5.0 to 1 between the two fills in lightness) / a dashed outline |
| An own line on its way / with the server / not delivered / refused / delivered | outline / outline half filled / dashed outline / outline with a slash / full mark, and the words under the line |
| Here / away in the list | faded mark, greyer word, and "(away)" |
| The name before / now | strike-through, a bar across the mark, an arrow |
| Changes of name left / used | filled / hollow squares |
| Ten minutes / an hour on the age rule | 7 px / 14 px tall |
| The reader's own lines / others' | "(you)" after the name and the reader's mark. Nothing else: no tint, no side |
| Before a name is dealt | dashed, solid or crossed slot, and the sentence |

Two members whose marks have one shape are told apart by hue alone, and then by their names: see section 12.

## 6. Height

| Scene | Top bar | Conversation | Composer | Messages wholly in view |
|---|---|---|---|---|
| `busy-twelve` | 102 (142 with the 40 px inset) | 682 of 915 | 67 | 11 |
| `two-hundred` | 102 | 682 | 67 | 22 |
| `long-names` | 103 | 681 | 67 | 5 (all there are) |
| `keyboard-open` | 63 (103 with the inset) | 445 of 615 | 67 | 7, and 1 cut at the top |
| `moved-typing` | 63 | 445 | 67 | 0 (empty room; the card takes 86) |

Round 1's floor was about 455 of 615 with the keyboard open: this is 10 px under it.

## 7. The rules

In the 242 lines of rules and the script: **no grid, float, table, fixed or sticky; no gradient, blur, filter or blend; no hover, focus or active look; no pseudo-element; no image; no transition or animation; no clock, network, timer, observer or storage.** One shadow, on the sheet that opens over the page (`0 -6px 24px rgba(0,0,0,0.18)`), which also has a 1 px edge at 3.49 and a scrim behind it. The only `url(` is the two embedded font faces.

Outside the letter of `RULES.md` or unproven in the toolkit:
- `display: inline-flex` (4), `inline-block` (4), `block` (1), `-webkit-box` (1, for the three-line clamp). The rules allow `flex`, `none`, `contents`.
- Corner radii in per cent, each corner its own (`50% 8% 50% 8%` and the like), on every mark that is not a mammal.
- A dashed border on one side only: the off field's underline (`border-bottom: 2px dashed`) and the dashed diagonal of an off button's clipped corner.
- Borders of 1.5 px (pips, off buttons, the empty tag, the dial, the unknown squares): drawn at 1 px on a screen of one device pixel per unit and at 1.33 at 1.5, so their weight depends on the phone.

**Words that come from neither `say` nor `sayNew` nor a name or number in the model:** "Mammals", "Birds", "Reptiles and amphibians", "Sea life", "Insects" (the family headings in `members-open`, and "Mammals" under the name in `name-open`). Also not in the model: which animal belongs to which family (a table of 50 animals in the script; anything else is a mammal).

**A name re-ordered** (by experiment: no scene opens a sheet on a numbered name): in the name sheet and the members' list a name with a number is shown with the number after the adjective ("Antidisestablishmentarian 2" over "Hippopotamus"; "Otter: Mellow 2"), where the name is "Mellow Otter 2". Pictures `test-long-name-sheet.png`, `test-long-name-members-moved-keyboard.png`.

## 8. What the scaffold cannot draw, tried by experiment

**320 wide (B14)**, pictures `test-narrow-*.png` (each scene at 320 beside itself at 206) and `test-age-320-wide.png`:
- The facts line does not wrap (`white-space: nowrap`, `overflow: hidden`, a fixed 20 px): in the room of 200, "Reaches 1 km or more from you" loses its last 15.3 px.
- **In the room of 200 the age in words is cut off by the edge of the screen.** The 48 ticks end at x = 304 of 320; the words begin at 312, break onto three lines, lose 5 to 36 px of each line, and hang 20 px below the top bar.
- The own name wraps to two lines and the top bar grows from 102 to 109. The 40-character name as the person's own is cut by 27.1 px at the tag's right edge, with no ellipsis.
- The merged-in card grows to 190. No sideways scrolling anywhere.

**206 wide, which is a 412 screen at 200 % web zoom (B13):**
- The reach sentence loses 105 to 129 px: most of it.
- **The reader's own name is gone.** The members control does not shrink and the tag does: the tag is 27 to 42 px wide and shows only the mark (and is then under 48 wide). With the 40-character name the tag is 84 wide and the name loses 141 px.
- With no room the page does not scroll: in `before-location` the last eight lines of the explanation and **Continue are cut off below the frame**; in `no-room` the nearest-room block is gone.
- The merged-in card (346) is taller than the conversation (219) and lies over the top bar.

What breaks first with large text on a phone, from the CSS: the facts line (fixed height, no wrap), then the tag giving way to the members control, then the fixed 20 px age line.

**The name sheet and the members' list over the 40-character name** (`test-long-name-sheet.png`, `test-long-name-members-moved-keyboard.png`): nothing is cut. On the plate the adjective breaks inside the word ("Antidisestablishm / entarian 2"). In the moved card both names fit on two lines each. With the keyboard open the bar is 64 and the conversation 445.

## 9. The settled layout (round 2, measure 1)

- **One column:** every name and every message starts at x = 48 (36 in the dense form of the room of 200), every status line at 48, every mark at x = 12. Nothing sits on a second side.
- **Top bar:** one line of facts (here, away, reach), then the own name as a press, then one press with up to four marks and the count, then a line for the room's age. **102 px, 142 with the status inset; round 1's was 169.** 103 (143) with the 40-character name. 63 (103) with the keyboard open, where the facts and the age are dropped. With no room the bar keeps its 102 px to hold the connection sentence and an empty tag.
- **The change card:** one card just above the composer, absolutely placed in the conversation's box. The conversation is 682 px in 24 full-height scenes (681 in `long-names`, 749 in `before-location`, which has no composer) and 445 in both keyboard scenes, card or no card. Every card has Close (68 by 48). Heights 70 to 138.

## 10. The colour allowed (measure 2)

Every colour value in the stylesheet and every colour computed on the page:

| Token | Light | Hue, saturation, lightness | Dark | Hue, saturation, lightness |
|---|---|---|---|---|
| paper | #F3F4F3 | 120°, 4 %, 95 % | #111314 | 200°, 8 %, 7 % |
| sheet | #FFFFFF | none | #1A1D1F | 204°, 9 %, 11 % |
| ink | #15181A | 204°, 11 %, 9 % | #ECEEEE | 180°, 6 %, 93 % |
| ink-2 | #4F565B | 205°, 7 %, 33 % | #ABB1B5 | 204°, 6 %, 69 % |
| ink-3 | #61686D | 205°, 6 %, 40 % | #8F969B | 205°, 6 %, 58 % |
| rule | #D3D7D9 | 200°, 7 %, 84 % | #303538 | 202°, 8 %, 20 % |
| rule-strong | #7C8388 | 205°, 5 %, 51 % | #737A7F | 205°, 5 %, 47 % |
| quiet | #E0E3E4 | 195°, 7 %, 89 % | #2A2F31 | 197°, 8 %, 18 % |
| h0 | #3B7733 | 113°, 40 %, 33 % | #86C67C | 112°, 39 %, 63 % |
| h1 | #B0412A | 10°, 61 %, 43 % | #F28B6F | 13°, 83 %, 69 % |
| h2 | #315EA6 | 217°, 54 %, 42 % | #91B2F2 | 220°, 79 %, 76 % |
| h3 | #87620F | 42°, 80 %, 29 % | #E0B75B | 42°, 68 %, 62 % |
| h4 | #A3305B | 338°, 55 %, 41 % | #EF8FB4 | 337°, 75 %, 75 % |
| h5 | #1A7470 | 177°, 63 %, 28 % | #68CAC4 | 176°, 48 %, 60 % |
| h6 | #626C1B | 67°, 60 %, 26 % | #BBC667 | 67°, 45 %, 59 % |
| h7 | #7B5131 | 26°, 43 %, 34 % | #D5A581 | 26°, 50 %, 67 % |
| scrim | rgba(21,24,26,0.42) | | rgba(0,0,0,0.6) | |
| shadow | rgba(0,0,0,0.18) | | the same | |

**Where a hue (saturation 39 % and up) is drawn:** on the fill or the outline of a member's mark; on the half-fill and the slash of the reader's own line marks; and on **Send when a message is typed** (`moved-typing`: hue 3; `keyboard-open`: hue 2). Nowhere else: no text, no surface, no rule, no other button. The greys carry a faint cool tint, 4 to 11 % saturation around 200°.

**The eight hues against each other.** All eight sit at one lightness: the largest contrast between any two is 1.26 to 1 in light and 1.31 in dark (28 pairs). So with colour removed, hue tells nothing. Closest in hue: rust and bark 16° apart (13° in dark), ochre and bark 16°, ochre and olive 25°.

## 11. Invented things (measure 3)

| Thing | The value it draws | Does it change across scenes | Can the value be read back |
|---|---|---|---|
| A member's mark: outline | The family of the name's animal (the script's own table) | Yes: leaf for Falcon, Kestrel, Heron; rounded square for Otter, Wombat; dome for Gecko; and so on. The reader's changes from square to leaf when Curious Otter becomes Wistful Heron (`name-no-more`) | Only with the members' list open, where each family's heading wears its outline |
| A member's mark: figure and hue | The cue number: 12 figures by `cue mod 12`, 8 hues by `cue × 3 mod 8` | Yes: the reader is cue 6 (two stripes, blue) in the busy room, cue 1 (a band, ochre) in `quiet-two`, `moved` and `long-names`, cue 9 (two spots, ochre) in the room of 200 | No, and need not be: it is an identity, not a quantity |
| The reader's own line mark | The message's state: outline, half, dashed, slashed, full | Yes: `busy-twelve` (on its way), `people-changed` (sent), `busy-twelve-failed` (refused; not delivered) | With the words under it |
| Three squares under the own name | `another.changesLeft` | Yes: 3 filled in a fresh room, 2 in `name-changed`, 0 in `name-no-more` | Not from the top bar alone; yes beside "Another nickname" in the name sheet |
| The age rule | `room.ageMs`: one tick per ten minutes, a tall one each hour, at most 48 | Yes: 0 ticks at 20 seconds, 1 at 20 minutes, 3 at 38, 4 at 42, 5 at 53, 48 with eight tall at 8 hours 30 | Roughly, up to eight hours; the words beside it say it exactly |
| Marks in the members control | The first four members here who are not the reader | Yes: 1 mark in a room of 2, none alone, 2 in a room of 4 | As "some of who is here"; yes |
| Adjective light, animal bold | `nameParts` | Yes | Yes |
| The big name plate | The reader's mark at 112 px, the two words at 34 px, the family's word | One scene only (`name-open`) | Yes |
| The members' list by family and animal | `nameParts` of every member, here and away | One scene only (`members-open`) | Yes |
| The dial with a needle | `nearest.bearing` | One value only: both scenes with a nearest room are 1.8 km north-east | Yes, as a compass; but the phone's own heading is not known, so "up" is north on the screen and nowhere else |
| The row of hollow squares under the distance | `nearest.peopleCount` (4), up to 12 | One value only | **No:** nothing says they are people, and the sentence beside them does not give a count |
| The empty slot | That no name is dealt yet; its edge says why: dashed (not asked, or no position), solid (finding, or nobody near), crossed (refused, or the room is gone) | Yes, three forms over seven scenes | **No:** three forms stand for six states, and nothing explains them |
| The slot on the standing card | The connection: solid (connecting), dashed (no connection; unanswered report), crossed (open elsewhere) | Yes | With the sentence only |
| **The grey bars beside each empty slot** | Nothing. They stand where a name will be | **No: the same in all seven scenes with no room** | Decoration, and it has the look of a page that is still loading |
| **The clipped corner** | Nothing from the model: it marks what can be pressed | The same on every press | It is a signal, not a fact. On grey presses it is drawn at 1.17 to 1 |
| The arrow between the old name and the new | Nothing: a conjunction | | Plain |

## 12. Members' marks (measure 4)

- **How many:** 5 outlines (but the outline is set by the name, not chosen), 12 figures, 8 hues. A figure-and-hue pair repeats from cue 24, a figure from cue 12: the stride deals 24 of the 96 figure-and-hue pairs. So within one family there are 24 marks, 12 of them different in shape.
- **The room of 12** (`busy-twelve`, cues 0 to 11): 12 marks, **no two alike, and no two alike in shape.** With all colour removed (`grey-busy-top.png`) each still differs from its neighbours at 24 px.
- **The room of 13** (`people-changed`, cues 0 to 13 less one): none alike in shape.
- **The room of 17** (`merged-in`, cues 0 to 16): no two wholly alike, but **three pairs alike in shape and different only in hue:**

| Pair | Shape | Hues | Where both are in view |
|---|---|---|---|
| Breezy Falcon (cue 0), Ardent Toucan (cue 12) | a plain leaf | moss, berry: 135° apart | side by side in the members control; with colour removed, one mark twice (`grey-merged-top.png`) |
| Calm Heron (cue 1), Glad Pelican (cue 13) | a leaf with a band across | **ochre, bark: 16° apart, 1.24 to 1** | Heron in the members control, Pelican in the card (`zoom-merged-top-and-card-light.png`, `zoom-merged-card-light.png`) |
| Jaunty Lemur (cue 2), Serene Koala (cue 14) | a rounded square with a band down | olive, slate: 150° apart | Lemur in the control and the transcript, Koala in the card |

- **The room of 200:** 166 of the 200 share their whole mark, shape and hue, with at least one other member, in 50 groups; 188 share their shape. 91 of the 200 are mammals and have 24 marks between them.
- **At small sizes:** the figures are drawn on a 12-unit grid. At 16 px (the dense transcript) a "window" is a 6.7 px hole and a "spot" a 4 px one; at 18 px (the list, the members control) 7.5 and 4.5. A "row of spots" is three 3.3 px dots at 16 px.

## 13. Buttons, fields, chips (measure 5)

| Thing | What it is here | Look against what is beside it |
|---|---|---|
| A main action (Continue, Open settings, Use it here, Another nickname, "14 new messages") | A square-cornered block of ink with its top-right corner cut off, label in white condensed semi-bold, set to the left | 16.2 light, 16.0 dark |
| A quiet action (Close, Try again, Send with nothing typed) | The same block in pale grey, no edge | **1.17 / 1.29 light, 1.37 / 1.25 dark** |
| Send with something typed | The same block filled with the reader's own hue | 5.03 to 5.80 light, 8.74 to 9.84 dark |
| Send that cannot send | A dashed outline of the block, the cut corner dashed too | 3.49 light, 4.28 dark |
| The own-name press, the members press | The pale grey block again, holding a mark and a name, or four marks and a count | **1.17 light, 1.37 dark** |
| The message field | No box: a 2 px underline in ink with the hint above it | 16.2 / 16.0 |
| A chip (a name in a card) | No box at all: a 20 px mark and the name | not a control |

## 14. Type (measure 6)

- **Barlow Semi Condensed** (Medium 500, SemiBold 600, embedded): every name (adjective 500 in grey, animal 600 in ink), every button label, the count, the headlines of the no-room pages (26 px), the distance (30 px), the sheet titles (22 px), the plate (34 px), the members' list.
- **The system's face:** every message (16 px on 22; 15 on 21 in the dense form), the facts line (13), the status under an own line (13), the card's sentences (14), notes and hints.
- **Smallest text: 12 px**: the room's age in words, the time on a run, "Getting another name…".

## 15. A young room against an old one

| Scene | Age | Ticks | Width of the ticks | The age in words |
|---|---|---|---|---|
| `quiet-two` | 20 seconds | 0 | 0 | 12 px, grey, one line |
| `long-names` | 20 minutes | 1 | 2 px | the same |
| `busy-twelve` | 38 minutes | 3 | 14 px | the same |
| `moved` | 53 minutes | 5 | 26 px | the same |
| `two-hundred` | 8 hours 30 minutes | 48, eight of them tall | 292 px of a row 388 wide | 12 px, bold, ink; **two lines, hanging 6.3 px below the bar** |

The room of 200 drawn again at other ages (`test-age-5h.png` and the three beside it):

| Age | Ticks | Width of the ticks | The age in words |
|---|---|---|---|
| 5 hours | 30 | 183 | one line |
| 6 hours 40 minutes | 40 | 243 | one line |
| 7 hours 50 minutes | 47 | 286 | two lines, 6.3 px below the bar |
| 8 hours | 48 | 292 | one line (short words) |
| 26 hours 10 minutes | 48 | 292 | two lines, 6.3 px below the bar |

From eight hours on the rule is the same 48 ticks whatever the age. Nothing else on the page changes with the room's age.

## 16. More from the members' list

83 animal rows under 5 families (Mammals 91 members in 41 rows, Birds 59 in 22, Reptiles and amphibians 21 in 7, Sea life 11 in 6, Insects 18 in 7). In 4 of the 83 rows two members wear the same mark, shape and hue, side by side: Badger, Marten, Tiger, Pelican. The fullest rows: Marten 7, Swan 6, Iguana 6. The reader's own entry ("Daring (you)", under Pangolin) is 1,408 px down the list, under the first screen and most of the second.

## 17. Facts from the model used above

Room ages: `quiet-two` 20 seconds; `long-names` 20 minutes; `busy-twelve` and its family 38 minutes; `left-alone` 42 minutes; `moved` 53 minutes; the room of 200, 8 hours 30 minutes. In `long-names` the reader is "Antidisestablishmentarian Hippopotamus 2", cue 1. `offline` has `composer.maySend` true and `canPressSend` false, so the direction draws Send as it does in any room with nothing typed.

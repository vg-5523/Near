# Critique of direction B, "Bubbles"

Written by the critic of direction B, 2026-11-14, against `docs/plans/ui/phase1/brief.md`, `docs/plans/ui/phase2/structure.md`, `docs/plans/ui/phase3/directions.md`, `docs/plans/ui/phase3/mockups/RULES.md` and `docs/plans/ui/phase3/words.md`. Only direction B was opened. Nothing of the designer's, the scaffold's or the repository's was changed.

The findings come after the measurements. Part 1 was written before the designer's notes were opened. After they were opened I added the one measurement marked as such, and re-ran the same script when the scaffold changed a second time, which added the scene `moved-typing` and its numbers.

## Part 1. Measurements

### How they were taken

- Chromaphore, headless, temporary profile, the pages opened from disk: `sheet.html?d=b&appearance=light` and `...=dark`. View 1920 by 945, one device pixel to one CSS pixel.
- A script of mine, `docs/plans/ui/phase3/critique/b/measure.js`, was added to the open tab as a script element (the tab only; no file changed). For each frame it scrolls the frame into view and reads:
  - **Text:** every text node, its line rectangles, its computed colour, and the ground behind it, made by laying every background found at that point (`elementsFromPoint`) from the bottom of the page up to the text's own element. Large text is 24 and up, or 18.5 and up at weight 700 or more.
  - **Marks:** every element with a fill or a border: the fill against what is behind it, the edge against what is behind it, and the edge against its own fill.
  - **Targets:** the drawn rectangle of everything with `data-press`, and of what looks pressable without it (chips, list rows, the sheet's grab bar). The distance between two is the larger of the horizontal and the vertical gap.
  - **Cuts:** each text line against the overflow boxes of its ancestors; names whose box is narrower than their text; text lines of different nodes that overlap by more than 2 pixels both ways; children that reach outside their parent.
  - **Words:** each text on screen against every string and number of that scene's model.
- **The data changed twice while I worked.** The lead announced one change; a second followed, which added a 28th scene, `moved-typing`. Light was measured at hash `8572f9b3`; both appearances at `2c9d1e9a` (27 scenes); and both again, with the same script, at `5c88ffeb` (28 scenes). **The numbers below are as they stand at `5c88ffeb`.** Nothing measured in the 27 earlier scenes changed between the three hashes. The two probes at the end of this part were run at `2c9d1e9a` and cover those 27 scenes.
- Pictures, all in `docs/plans/ui/phase3/critique/b/` and all at `5c88ffeb`: `sheet-light.png` and `sheet-dark.png` (the whole sheets); `row01-light.png` to `row10-light.png` and the same for dark (three frames each, in the sheet's order); `moved-typing-light.png` and `moved-typing-dark.png`. The four `probe-…png` are from `2c9d1e9a`.
- Layout is the same in both appearances, so sizes and heights are given once.
- Borders written as 1.5 px in the CSS are drawn 1 px wide in these pictures (the browser rounds them at this density). On a phone they would be thicker than pictured.

### 1. The pages are sound

| | light | dark |
|---|---|---|
| `data-ready` | true | true |
| `data-error` | empty | empty |
| `data-check` | 0 | 0 |
| `data-address-error` | absent | absent |
| scenes, frames, error boxes | 28, 28, 0 | 28, 28, 0 |
| data hash | `5c88ffeb` | `5c88ffeb` |

The same four attributes read true, empty, 0 and absent at `2c9d1e9a` with 27 scenes. A reload of the light sheet with the browser's network recorder on recorded 0 requests.

### 2. Touch targets (B11): no failure

- 101 things marked pressable in each appearance (97 in the first 27 scenes, 4 in `moved-typing`). 8 of them lie under an open sheet (4 in `members-open`, 4 in `name-open`).
- Every one is 48 or 52 high. The narrowest is the "+8 ›" button, 64 by 48. Send is 73.2 by 48; the field 306.8 by 48; "Close" 71.5 by 48; "Try again" 99.2 by 48; "Use it here" 107.1 by 48; the "14 new messages" pill 178.3 by 48; the own-name chip 177.8 to 209.4 by 48; the count button of the large room 142.5 by 48; the wide buttons 348 to 372 by 52.
- Nearest neighbours: exactly 8.0 between the field and Send (every scene with a composer), and between the own-name chip and the count button (`two-hundred`, `reading-older`, `keyboard-open`, `moved-typing`). Nothing nearer than 8.

**Looks pressable, is not marked so:**

| Element | Scene | Size | Note |
|---|---|---|---|
| Other members' chips in the room strip | 14 scenes | 131 to 347 by 48 | Same shape and height as the own-name chip beside them, which is pressable |
| The own-name chip drawn a second time | `quiet-two` (in the joined block), `moved` and `moved-typing` (in the moved block), `name-open` (in the sheet) | 48 or 52 high | Identical to the pressable one in the strip |
| The arrivals' chips in the merged block | `merged-in` | 5 chips, 121.5 to 181 by 36 | If these were ever made pressable they are 12 short |
| The sheet's grab bar | `members-open`, `name-open` | 40 by 4 | Promises a drag; nothing in the direction says what dragging does |
| The dimmed page behind a sheet | `members-open`, `name-open` | whole page | Not pressable, so "Close" is the only drawn way out |
| The quiet lines "+ … arrived." and "− … left." | `people-changed`, `left-alone` | 157 to 255 by 29 | An outlined pill that starts with "+" |

### 3. Contrast (B12)

**Text: no failure in either appearance.** 84 distinct ink-and-ground pairs in each.

Lowest ten, light:

| Ratio | Text | Ink on ground | Size / weight | Scenes |
|---|---|---|---|---|
| 4.64 | "!" in the small warning disc | `#FFFFFF` on `#B25F00` | 12 / 800 | `busy-twelve-failed`, `offline`, `replaced` |
| 4.64 | "!" in the standing band's disc | `#FFFFFF` on `#B25F00` | 15 / 800 | `offline`, `report-unanswered` |
| 5.14 | "Send", off | `#5B5E69` on `#E4E5EA` | 16 / 650 | 25 scenes |
| 5.37 | "Mellow Otter (away)" chip | `#5B5E69` on `#F6E6EB` | 15 / 500 | `long-names` |
| 5.40 | "Tireless Ocelot (away)" chip | `#5B5E69` on `#F5E8E5` | 14 / 500 | `merged-in` |
| 5.46 | grey text on the accent tint: the reach line, the old name, the arrow, the block's foot | `#5B5E69` on `#ECEAFD` | 14 to 18 / 400 | `merged-in`, `moved` |
| 5.47 | "Lively Iguana (away)" chip | `#5B5E69` on `#F0ECE0` | 15 / 500 | `moved` |
| 5.62 | "Message" hint | `#5B5E69` on `#EEEFF3` | 16 / 400 | 16 scenes |
| 5.99 | grey text on the header: the reach line, "1 away", the "·" | `#5B5E69` on `#F6F6F9` | 14 to 18 | 17 scenes |
| 6.46 | grey text on the page: times, "Sending…", sheet notes | `#5B5E69` on `#FFFFFF` | 12 to 15 | most scenes |

Lowest, dark:

| Ratio | Text | Ink on ground | Scenes |
|---|---|---|---|
| 5.42 | "Lively Iguana (away)" chip | `#A4A7B2` on `#36311E` | `moved` |
| 5.67 | "Mellow Otter (away)" chip | `#A4A7B2` on `#3C2832` | `long-names` |
| 5.68 | white on the accent: own messages, "Continue", "Open settings", "Send", the new-messages pill, the "→" in the moved block | `#FFFFFF` on `#5A4FE6` | 15 scenes and more |
| 5.71 | "Tireless Ocelot (away)" chip | `#A4A7B2` on `#3B2927` | `merged-in` |
| 6.29 | "Send" off; "Message" hint | `#A4A7B2` on `#24262D` | 25 and 16 scenes |
| 6.34 | grey text on the accent tint | `#A4A7B2` on `#25223F` | `merged-in`, `moved` |

The smallest text is 12 (the time beside a name; the "!" and "×" inside the 17-pixel discs).

**Marks: five under 3:1.**

| Mark | What it is beside | Light | Dark | Scenes |
|---|---|---|---|---|
| **The composer's field when it can be written in** (fill only, no edge) | the page | **1.15** | **1.27** | every room scene but `replaced` (20) |
| **The moved block's round glyph** (the disc behind "→") | the block's tint | 6.06 | **2.68** | `moved`, `moved-typing` |
| **The merged block's glyph, its filled circle** (also at 0.9 opacity, the only opacity in the direction) | the block's tint | 6.06 | **2.68** | `merged-in` |
| **The "room ended" block's glyph:** a dashed edge drawn on a fill of the same colour | its own fill | **1.00** | **1.00** | `no-room-again` |
| **The size rings in the header, lit against unlit** (the only thing that tells the four sizes apart in the glyph) | each other | **1.90** | **1.82** | every room scene |

Also measured, for the owner's information more than as failures:

| Mark | Beside | Light | Dark |
|---|---|---|---|
| Others' message blocks, the fill | the page | 1.15 | 1.27 |
| Others' message blocks, the 4 px coloured edge | the block; the page | 4.52 lowest; 5.19 lowest | 6.45; 8.18 |
| Members' dots (all nine colours, every ground they sit on) | their ground | 4.39 lowest (teal on the accent tint) | 5.85 lowest (on the member's own tint) |
| Hollow dot of an away member | its chip | 4.73 lowest | 5.85 or more |
| Own-name chip, its 2 px edge | header; its own tint | 6.65; 6.06 | 8.17; 7.01 |
| "+8 ›" and the count button, the edge | header | 3.50 | 4.49 |
| The composer's field when off, the dashed edge | page | 3.78 | 4.86 |
| Own message block | page | 7.17 | 3.37 |
| Own block against others' block | each other | 6.24 | 2.66 |
| Not-delivered block, dashed edge | page | 4.64 | 10.83 |
| Refused block, solid edge | page | 6.69 | 8.62 |
| Warning disc in the standing band | band | 4.23 | 8.93 |
| Send, off, the fill (an inactive control) | page | 1.26 | 1.27 |
| Send on against Send off, the two fills | each other | 5.70 | 2.66 |
| A sheet's surface | the dimmed page behind it | 2.87 at best (`name-open`) | 1.00 to 1.06 |
| A sheet's 1 px top edge | the dimmed page | 1.17 to 1.32 | 5.02 to 5.13 |
| Dashed rings of the waiting pages | page; the tinted disc | 3.78; 3.20 | 4.86; 3.86 |

### 4. Nothing cut or covered

- **Overlapping text: none.** The 32 overlaps the script reports are all in `members-open` and `name-open`, between the page's text and the opaque sheet over it.
- **Names shortened: none in the 28 scenes.** The 40-character name fits its chip at 412 wide (the chip is 347 wide).
- **Text cut:** only at the top edge of the conversation, which is the list scrolled, and on 5 lines in the larger chips (`quiet-two` twice, `moved`, `moved-typing`, `name-open`), where 17-pixel text sits on a 20-pixel line inside a clipped box and loses 1 pixel of its line box above or below. No letter is visibly cut here; on Android a line shorter than its text can clip descenders.
- **Nothing reaches outside its parent** except the scrolled conversation and the scrolled member list.
- **`keyboard-open`:** the page is 615 high. The composer is at 544 to 615, wholly in view. The newest message ends at 532, 12 above the composer. The draft and its caret are inside the field.
- **`moved-typing`:** the same page and composer. The moved block is 260 high and lies at 225 to 485 in a conversation that runs from 166 to 544: wholly in view, 59 clear above and below. The draft ("wait which side of the fountain are") is in the field and Send is on.

Three drawing faults found on the way:

| Fault | Scene, element | Number |
|---|---|---|
| The diamond dot touches the name it marks | `two-hundred`, `reading-older`, `members-open`: the name inside a block, 36 times | Gap from dot to name: **−0.4** for a diamond, 6.0 for a circle or a square. The script's inline margin for a diamond overrides the 6 px in the CSS |
| The "room ended" glyph is a solid grey disc, not the dashed ring the CSS's later rule asks for | `no-room-again` | Fill `#5B5E69` under a dashed edge of `#5B5E69`: the earlier, more specific rule keeps the fill |
| The class the own-name chip gets when the name has just changed styles nothing | `name-changed` | No computed property differs from the chip in `busy-twelve` |

### 5. Colour alone

| The two states | What differs besides colour |
|---|---|
| Own message / someone else's | Side, a name row above the others', the coloured edge only on others' |
| Own message: on its way / sent / not delivered / refused | The words; a ring, a tick, a "!" disc, a "×" disc; the block turns hollow with a dashed edge (not delivered) or a solid edge (refused) |
| Standing: quiet / warning / danger | The words; three dots in a ring, a "!" disc, a "×" disc |
| A member here / away | "(away)" in the label; a hollow dot; lighter weight |
| The reader / anyone else | "(you)"; a 2 px edge; first place; heavier weight |
| One member / another | The name. Then colour and shape, **which do not always differ:** see below |
| Own name: at rest / being asked for / just changed | At rest and asking: a dashed edge and a ring. **Just changed: nothing on the chip;** a line in the conversation says it |
| Composer on / off | Dashed edge, other words |
| "Another nickname" on / off | Dashed edge in the CSS; **not drawn in any scene** |
| **Send on / off** | **Nothing but the fill and the ink.** The two fills differ 5.70:1 in light, which carries it; **2.66:1 in dark** |
| **Size rings lit / unlit** | **Half a pixel of width.** 1.90:1 and 1.82:1. The size is also in words beside the glyph |
| Waiting: nobody near / looking / no position / refused | The centre's shape (filled, hollow, dashed, crossed) and a tinted disc for "nobody near"; and the words |
| Arrived / left | "+" and "−", and the words |
| The three blocks: joined / moved or merged / ended | Their glyph and their words; the edge colour |
| Warning / danger | "!" and "×" |

**How often colour and shape both repeat** (worked out with the direction's own hash and checked against the dots drawn): 9 colours by 3 shapes make 27 pairs. In `busy-twelve`, 12 members: two pairs of members share both (Calm Heron and Whimsical Tapir; Zippy Gecko and the reader). In `merged-in`, 17 members: four groups, 8 members. In `two-hundred`: every member shares both with others; of the 30 who speak, four groups do. Among the five who speak in `busy-twelve`, two share a colour (Breezy Falcon and Sunny Kestrel, rose) and differ by shape.

### 6. Height

| Scene | Page | Room header (with the 40 inset) | Standing | Conversation | Composer | Messages wholly in view |
|---|---|---|---|---|---|---|
| `busy-twelve` | 915 | 222 | none | **598** (65 %) | 95 | **8** of 25, none cut |
| `keyboard-open` | 615 | 166 | none | **378** (61 %) | 71 | **5**, and 1 cut |
| `moved-typing` | 615 | 166 | none | 378 | 71 | none yet; the moved block, 260 high, whole |
| `two-hundred` | 915 | 166 | none | 654 | 95 | 14, and 1 cut |
| `reading-older` | 915 | 166 | none | 654 | 95 | 13 |
| `offline` | 915 | 222 | 80 | 518 | 95 | 6, and 1 cut |
| `replaced` | 915 | 222 | 78 | 520 | 95 | 7 |
| `name-no-more` | 915 | 292 | none | 528 | 95 | 7, and 1 cut |
| `merged-in` | 915 | 222 | none | 598 | 95 | 5 (the block is 250 high) |
| `moved`, `long-names` | 915 | 278 | none | 542 | 95 | |

A message costs about 75 pixels in the ordinary layout and about 47 in the dense one. The header is 126 with one row of chips, 182 with two, 238 with three, before the inset.

### 7. The rules

**In the CSS and the script, against `RULES.md` as it stands after the scaffold's correction:**

- None of: grid, float, tables, fixed or sticky position, gradients, blur, filters, blend modes, hover, pseudo-elements, images, icon files, `url()`, fonts, transitions, animations, media queries.
- One shadow, on the sheet that opens over the page: `0 -4px 24px rgba(0,0,0,0.18)`. The sheet also has a dimmed page behind it and a top edge. Allowed.
- The script reads no clock, timer, observer, network, storage, window size or scene name. It reads `model.ui` and the model.
- **Outside what the rules list:**
  - `display: inline-flex` in 13 rules. The rules allow only `flex`, `none` and `contents`. As a box in a row it builds the same; **as a dot inside a line of text it does not** (next point).
  - `vertical-align: 1px` on the dot inside the dense name, a coloured box set inside a text line. React Native has no such property.
  - Font weights 550, 650 and 800. The app's toolkit takes weights in steps of 100, and the phones' own typefaces do not have all of them.
  - `:first-child` once (the pile's first dot), which the data could tell a box. `!important` twice. Both harmless.
- **Lines the rules gained after the designer drew** (not a fault of the direction; listed so they are not lost):
  - *Times.* The direction shows `timeShort` beside each name, a form the app does not have. The name row wraps, so the long form has room.
  - *Characters as marks.* Nine are used as marks: "·", "›", "+", "−", "↓", "✓", "!", "×", "→". Each stands for an icon and will not look the same on a phone.
  - *Nothing outside its parent.* Kept: measured, nothing does.
  - *Transforms.* The diamond and the slash through the refused centre are rotated boxes. Allowed.

**Words on screen that come from neither `model.say` nor `model.sayNew` nor a number or name of the model:**

- The nine characters above.
- "+5", "+8", "+9", "+11", "+13" on the button that opens the member list: a number the direction works out (members not drawn as chips), with a plus sign. It is not a number of the model.
- Nothing else. Every sentence is the model's.

### What the scaffold cannot measure: 200 % text and 320 wide

The scaffold draws 412 wide at one text size. I reason from the CSS, and I also ran two probes with the direction's own `render`, in the open tab only: one handed `env.width` 320 in a 320-wide frame, one at 412 with every font size and line height doubled and every box left as written, which is what a phone's text-size setting does. A probe is not the scaffold's picture, and the doubled one does not re-run the script's guess at how many chips fit. Pictures: `probe-long-names-320.png`, `probe-replaced-320.png`, `probe-busy-twelve-text200.png`, `probe-replaced-text200.png` in my folder.

**320 wide (B14): holds.** In all 27 scenes probed nothing leaves the frame sideways, no target falls under 48, none is nearer than 8, no text overlaps. What gives first:

- The 40-character name is cut in its chip: 236 shown of 295 needed, ending "Antidisestablishmentarian Hippo…". **The cut takes the end of the name, which is where the number that tells two members apart sits.** (`long-names`.)
- In the conversation the same name wraps, and its dot is left alone on a line above it.
- The header of the room of 200 needs two rows for two controls (chip 209 and count 142.5 in 288), so it is 222 high, not 166.
- In `replaced` the sentence beside "Use it here" has about 133 pixels and runs to five lines; the band is 151 high.

**200 % text (B13): does not hold as drawn.** Fixed in the CSS: chips 48 high on one line with an ellipsis; discs of 17, 24 and 32 with a letter inside; the header and the standing band never shrink and never scroll. What breaks, first to last:

1. **The header takes the page.** `busy-twelve`: header 415, conversation 383, 3 messages. `keyboard-open`: conversation 175, 1 message. `moved`: header 527, and the moved block's sentence about the new name is cut off at the bottom of what is left. `name-no-more`: header 561.
2. **With a standing band there is nothing left.** `offline`: band 251, conversation 132, no whole message. **`replaced`: band 439, conversation 24, and the composer is pushed 90 pixels off the bottom of the page.**
3. **The long name is cut to "Antidisestablishmentar…"** in its chip (328 of 590).
4. Letters outgrow their discs: "!" and "×" are 25 high in a 17 disc, 32 in a 24 disc; "→" 40 in a 32 disc. On Android the disc clips them.
5. `no-room-again`: the block, the 184-pixel rings and the sentence need 916 in 683; the middle is centred and clipped, so the top or the bottom goes.

### One measurement taken after the notes were opened

The notes say two members in `long-names` share a colour. Checking that led to one more measurement, of how far each member colour is from the app's own state colours (CIE76 distance in Lab; under about 10 two small marks read as one colour):

| Member colour | Nearest state colour | Light | Dark |
|---|---|---|---|
| **amber** `#A55200` / `#F2A24C` | the warning mark `#B25F00` / `#F4B860` | **6.3** | **11.5** |
| **brick** `#A8402A` / `#F09078` | the danger red `#B0261B` / `#FF8E84` | **14.1** | **8.9** |
| plum `#8B3BA3` / `#D396E6` | the accent ink `#4A3DD6` / `#ADA6FF` | 34.9 | 18.6 |

Inside the member set the nearest pairs are amber and brick (22.0 light), ochre and amber (23.3 light, 23.8 dark) and ocean and slate (26.7 dark).

## Part 2. Findings

### Must fix before the owner sees it

Each is inside the designer's own two files. The first eight are faults a measurement caught; the last four are cheap and would be seen.

| | Scene | Element | Measured or seen | Cure |
|---|---|---|---|---|
| 1 | `no-room-again` | The glyph of the "room ended" block | A solid grey disc with nothing in it: its dashed edge is the colour of its own fill, 1.00:1. It reads as a missing picture. `row06-light.png`, right-hand frame | Let the later rule win: `.dir-b .b-block.ended .b-block-glyph` with a transparent fill and the dashed edge |
| 2 | `two-hundred`, `reading-older` | The diamond mark before a name inside a block, 36 times | Gap to the name −0.4, against 6.0 for the circle and the square. `row04-light.png` | Give the diamond its 6 px in the script, where its inline margin is set |
| 3 | Every room scene but `replaced` | The composer's field when it can be written in | Fill against the page 1.15 light, 1.27 dark, and no edge. The field that is off, with its dashed edge at 3.78, is easier to see than the field that is on | A solid edge in the strong line colour: 3.78 light, 4.86 dark |
| 4 | `moved`, `moved-typing`, `merged-in`, dark | The round glyph of each block | Accent fill on the accent tint: 2.68 in dark (6.06 in light). The merged one is also at 0.9 opacity | In dark, fill the disc with the accent ink (7.01 on the tint) and set the mark dark on it; drop the opacity |
| 5 | Every room scene | The size rings in the header | Lit against unlit 1.90 light, 1.82 dark, and half a pixel of width. The glyph cannot be read without colour | Draw the unlit rings dashed, as the first screen's glyph already does (`rings(level, 40, true)`) |
| 6 | Any room | Member colours amber and brick | Amber is 6.3 from the warning mark in light; brick is 8.9 from the danger red in dark. A member's edge or dot in either reads as "something is wrong". The brief asks for members' colours to be a set apart from the app's own marks | Drop or move the two; 7 colours by 3 shapes still makes 21 |
| 7 | 25 scenes, dark | Send on against Send off | Nothing differs but the fill and the ink; the fills are 2.66 apart in dark (5.70 in light) | Give the off Send the dashed edge every other "off" thing in this direction has |
| 8 | Probe at 200 % text; `long-names` at 320 | The standing band with a button; the chips; the lettered discs | `replaced`: band 439 high, composer 90 off the page. The 40-character name cut in its chip at 320 wide and at 200 %, from the end, where the telling number is. "!" and "×" 25 high in a 17 disc | Stack the band's button under its words. Give chips a least height, not a fixed one, and let a name take two lines. Size the discs from the text |
| 9 | `merged-in` (not visible: the scene brings 5) | The merged block's chips | The script draws one chip for every arrival with no limit. Five chips make the block 250 high; a merge that brings 60 would fill several screens | Stop at a set number and end with the count, as the room strip does |
| 10 | Every room scene | The own-name chip | It opens the name sheet and nothing says so: the list button has "›", this has nothing. Beside it sit chips of the same shape and height that do nothing | A "›" on the own chip, or a flatter look for the chips that are not pressable |
| 11 | `finding-position`, `reconnecting` | The quiet standing mark | Three dots in a ring: on both platforms that is the sign for "more". It is 24 across and not pressable | The hollow ring the direction already uses for "on its way" (a message being sent, a name being asked for) |
| 12 | `members-open` | "Close" | At 324, 190 on a 915 page, the top right corner of a sheet 750 high, and the only drawn way out. The dimmed page is not marked pressable; the grab bar is 40 by 4 and unexplained. An iPhone has no back | Mark the dimmed page as closing the sheet, and say what the grab bar does or remove it |

### Weaknesses that are the direction's nature

What the owner should be told when comparing.

1. **It shows the fewest messages.** 8 in the room of 12, in 598 pixels, about 75 pixels a message. 5 with the keyboard open, in 378. The header takes 182 pixels to show three names of eleven, and they are the first three by key, not the people talking: in `busy-twelve` five members speak and two of them are among the chips.
2. **It is two layouts with a hard switch at 25 members.** Up to 24: named chips, a name row over each group. From 25: a count button, names inside the blocks, one block per message. A room that hovers at 24 and 25 would change its header and the shape of every message as one person walks in or out. The designer's answer to the risk is real (14 messages a screen in the room of 200), but it is a second design to build and test, and nothing softens the switch.
3. **In a large room the two sides carry little.** With 200 people the reader's own messages are rare, so the page is one column of blocks down the left, 86 % wide, with the chrome of bubbles and less text per screen than a plain stream would give.
4. **Changes are told inside the conversation, and they are tall.** The joined block is 218 high, the merged 250, the moved 260. That is right for being moved. For a merge, where the structure says "nothing needed", it leaves 5 messages on a full page and would leave about 128 pixels with the keyboard open (no scene shows a merge with the keyboard open).
5. **The second cue repeats.** 27 marks. In the room of 12 two pairs of members share colour and shape, one pair including the reader; in 17, four groups. The name is the only cue that is always different.
6. **The five waiting pages look alike.** The same rings in the same place; a centre mark about 20 pixels across and one tint tell them apart, with the sentence. The designer says so.
7. **Two things a person needs sit high.** "Use it here" in `replaced` is at 289, 237, in the top third, while the composer below it is dead. "Close" on the member list is higher still.
8. **Large text and a phone held sideways are where it would break first,** because the header never shrinks or scrolls. Sideways was not drawn; by the heights measured, a page 412 high would give the conversation about 95 to 150 pixels before the keyboard opens.
9. **It leans on dashed lines for five meanings** (composer off, not delivered, name being asked for, alone, unlit or waiting rings). It is a consistent idea, and it depends on something React Native does not control: dash length differs between Android, iOS and the web.

### Strengths

1. **Being moved is told completely and at once** (`moved`): the old name struck through, an arrow, the new name as the reader's own chip, "Your name here is Brisk Panda.", and that the earlier messages are not shown. It is the brief's hardest moment and this is a whole answer to it. **It holds mid-sentence too** (`moved-typing`): with the keyboard open the block, 260 high, is wholly in view in 378, the half-written message is still in the field, and Send is on.
2. **The reader's own name never leaves the screen.** It is the first chip in all 21 room scenes, including `keyboard-open` and `moved-typing`, and one press opens a low sheet with the sentence, the note and "Another nickname" (at 823, in reach of a thumb).
3. **A message's state is on the message, in three ways at once:** words, a mark (ring, tick, "!", "×") and the block itself, which turns hollow with a dashed or a solid edge. "Try again" is on the line and 48 high.
4. **Every measured number of B11 passes:** 101 targets, none under 48, none nearer than 8, in both appearances; and at 320 wide by probe.
5. **Every text passes B12 in both appearances,** the lowest at 4.64. The contrast tables in the notes reproduce exactly from the tokens.
6. **Counts are honest.** "11 here · 1 away" everywhere; the large room's button says 200 while the line beside it splits 165 and 35.
7. **Empty has a face that is neither an error nor a spinner:** the rings, one sentence, and a composer that is visibly off and says why in its own place.
8. **Alone in a room** is said in a band directly over the composer, where the person is about to write, and the composer stays on.
9. **Reading older messages is left alone:** the "14 new messages" pill sits in padding of its own (76 pixels) and covers no message.
10. **Dark is as finished as light.** No state is weaker there except the two glyphs in item 4 above.
11. **No invented sentence.** Every word is the model's; the only additions are nine characters used as marks and "+8".

### Contradictions with the designer's notes

| The notes say | Measured |
|---|---|
| "The busy room of 12 shows about 10 messages above the composer." | **8**, none cut, in 598 pixels (`busy-twelve`, both appearances) |
| Dense mode "shows about 16 messages a screen, against 11 before the switch." | **14** whole and 1 cut, in 654 pixels (`two-hundred`). The "11" has no scene |
| "The header is at most 2 lines of chips." | **3 lines** in `moved` and `long-names`, header 278. The notes' own last section says "up to three lines" |
| "In `long-names`, Mellow Otter and Mellow Otter 2 share the colour rose." | Mellow Otter is a rose circle (`#B32D5C`), Mellow Otter 2 a **brick** diamond (`#A8402A`). They differ in both; the two reds are 33.4 apart |
| "Every pair passes." | Every pair in the notes' tables does. Five pairs that are not in the tables do not: must-fix 3, 4, 5 and the glyph of 1 |
| "Nothing only by colour" (four cases listed) | Send on and off, and the rings lit and unlit, differ by colour only |
| The script's comment: two members "rarely share both" colour and shape | Two pairs in a room of 12. The notes themselves are franker than the comment |
| "hash `8572f9b3`", 27 scenes, and the pictures in the designer's folder | The data is now `5c88ffeb`, 28 scenes. The designer's two pictures predate both changes: `people-changed` has since gained "Sent. ✓" and `moved-typing` is not in them. Not a fault of the direction; they need retaking. Mine are at `5c88ffeb` |

Everything else in the notes that I could measure agrees: the 97 targets of the 27 scenes and their sizes, the token contrasts, the member colours, nothing clipped sideways, the keyboard scene.

Not in the notes, and now asked for by `RULES.md`: which icon each of the nine characters stands for, and that `timeShort` is a form the app does not have.

### Faults of the scaffold, the words or the brief

1. **No scene shows:** a time divider (no conversation has a gap of 5 minutes, so the direction's divider is never drawn); "Another nickname" when none are left (the off look exists only in the CSS); a draft in the composer while offline or reconnecting, so "Send must not look as if it works" (state 18) cannot be judged, and the model lets Send be pressed offline; a quiet room the person did not just enter; a merge that brings many people; a merge with the keyboard open; an away member in the strip of the room of 12. (Being moved while typing was missing when I began and was added as `moved-typing` while I worked.)
2. **The scaffold changed twice while this critique was being made,** at about 12:13 and 12:31 by the files' times. I was told of one change. The second added a scene, and I found it only by checking the files' times before reporting. A critique finished between the two would describe 27 scenes at a hash that is no longer the scaffold's.
3. **Approximate location.** The brief's first principle says the design names this state. There is no scene and no words for it, and the direction does not name it.
4. **The scaffold draws one width and one text size,** so B13 and B14 can only be probed. A `width` and a text-scale parameter on `one.html` would let them be measured.
5. **Borders of 1.5 px are drawn as 1 px** in every picture.
6. **Words** (not compared, noted for phase 4): in `replaced` the sentence says "Reload the app to use it here." beside a button that says "Use it here"; in `offline` two sentences in one band both end "The app keeps trying."; the not-delivered sentence is two lines under every such message.
7. **B12 leaves open** whether a text field's fill counts as "a control's edge". I counted it.
8. `RULES.md` allows `display` of `flex`, `none` or `contents` only; a direction drawn in a browser needs `inline-flex` to make a box in a row hug its content. The rule could say so.

### What I could not check

- Anything on a phone, an emulator or in React Native. The typeface here is this machine's.
- A pressed look, any motion, the budgets B1 to B10.
- A screen reader. The markup carries `role="status"` on the standing band and the waiting page, `role="log"` on the conversation, and a name on every pressable; nothing was listened to.
- Sideways. Text at 200 % and 320 wide only by the probes described above.
- The time divider, and the other undrawn things in the list above.

## Part 3. The judgement in full

### State by state

| | State | Scene | Learns the one thing in a second? | Can do it? | Anything that must not be there? |
|---|---|---|---|---|---|
| 1 | Before location | `before-location` | Yes: a 28-pixel sentence, then what others see | "Continue", low | No |
| 2 | Looking for a position | `finding-position` | Yes, but three "…ing" lines at once (connecting, position, room) | Wait | Nothing moves in a picture. The quiet mark looks like "more" |
| 3 | Location refused | `permission-refused` | Yes | "Open settings", one button | No |
| 4 | No position | `no-position` | Yes | Wait | No blame |
| 5 | Room not yet known | `finding-room` | Yes. Apart from "nobody near" by a hollow centre and no tint | Wait | No |
| 6 | Nobody near | `no-room` | Yes: one sentence, what ends it | Wait; the composer says why it is off | No estimate, no people, not an error |
| 7 | Just placed | `quiet-two` | Yes: count, both names, "You are Curious Otter here." | Read, write | The block repeats the two chips drawn 240 pixels above it |
| 8 | A quiet room | `quiet-two`, `moved` | Yes | Composer on | No cheering. The plain form, without a block, is not drawn |
| 9 | A room talking | `busy-twelve` | Yes; own messages are unmistakable | Read, write; `reading-older` holds the place | No |
| 10 | Very large room | `two-hundred` | Yes: "165 here · 35 away", a button "200 ›" | One press to the list | No names in the strip |
| 11 | People came or went | `people-changed` | Yes, quietly; three or more collapse to a count | Nothing needed | The pills look a little like tags to press |
| 12 | Merged | `merged-in` | Yes, hard to miss | Nothing needed | Too tall for "nothing needed" |
| 13 | Moved | `moved`, `moved-typing` | Yes, all three things, and with the keyboard open the whole block is in view | Carry on; the half-written message is kept and shown | No. The best frames of the sheet |
| 14 | Room ended | `no-room-again` | Yes: a block above the usual waiting page | Wait | The grey disc |
| 15 | Alone | `left-alone` | Yes, over the composer | Wait, or write | No "delivered" is shown |
| 16 | Own message | `busy-twelve`, `busy-twelve-failed`, `people-changed`, `offline` | Yes, on the message | "Try again" on the line | Not by colour alone |
| 17 | Reconnecting | `reconnecting` | Yes; the room stays | Read | The "more" mark |
| 18 | Offline | `offline` | Yes | Wait | Send with a draft is not drawn |
| 19 | Opened elsewhere | `replaced` | Yes | "Use it here" | No dead end; the control is high |
| 20 | Name | `name-asking`, `name-changed`, `name-no-more`, `name-open` | Yes: dashed chip; a line "You are now…"; a note in the header | "Another nickname" in the sheet | The name is never hidden. Its chip does not say it opens |
| 21 | Keyboard | `keyboard-open` | Yes: newest message and the draft | Type, send | Composer clear of the keyboard, padded once |
| 22 | Large text, narrow | probes | 320: yes. 200 %: no | | A name is cut where it tells two apart |

### Principle by principle

1. **Open on the room:** kept. Approximate location is not named.
2. **Knows where they stand:** kept; every state has words, a mark and a way on. Lit and unlit rings, and Send on and off, lean on colour.
3. **Answered in place:** kept, fully.
4. **What is read does not move:** kept in `reading-older`. A merged block arriving at the newest message pushes five messages' worth; that is allowed by the principle but heavy.
5. **The conversation is for messages:** partly. Who is here is outside the stream. The joined, moved and merged blocks, the arrival pills and the name line are all inside it.
6. **Who they are, who is who:** kept for the reader's own name. Two cues everywhere and the same everywhere; the second repeats in a room of 12, and two of its colours are the app's warning and danger.
7. **Honest:** kept.
8. **Peer to peer:** not judged in this phase.
9. **Calm:** kept. One accent; nothing moves; the waiting page is the calmest. A busy room has accent blocks, an accent chip, tinted chips and coloured edges at once, which is the top of what "calm" allows.
10. **Thumb first:** kept for writing, sending, retrying, the new-messages pill and the name sheet. Not for "Use it here" and the member list's "Close".
11. **Fast:** cannot be judged from pictures. Fitting chips to two lines needs text measured before it is laid out, which in React Native means a second pass and a possible jump (B8b).
12. **Everyone can read and use it:** targets and text yes; five marks no; 200 % no.
13. **Most things left out:** kept. No profile behind a chip, no map: the rings are a size, not a place on one.

### Where no app is a guide

1. **Nobody chose the room.** The joined block says how many, shows the names and says who the reader is. It hangs the welcome on the people, which is all there is. Sound.
2. **The room changes mid-sentence.** Being moved: the strongest thing in the direction, and `moved-typing` shows it holding with the keyboard open: the block takes 260 of 378 and is whole, the draft stays. What that frame does not show is who is in the new room: the strip has folded to the reader's chip and "+5". A merge: clear and heavy, and not drawn with the keyboard open, where its 250 would leave about 128 for messages. The strip of chips changes without a word.
3. **The name changes with the room.** Old name struck, new name as the chip: yes. On taking another name the chip itself gives no sign; the line in the conversation carries it.
4. **Empty is normal.** A calm page with an identity. Nothing to do, which is the owner's open question, not the designer's.
5. **Size as a place.** The words carry it ("Reaches about 150 m from you"). The rings are the right picture, centred on the reader and saying nothing of anyone else, but at 40 pixels and 1.9:1 they are decoration; and the same rings also mean "waiting" and "you" (the name line), which is one glyph for three things.
6. **Strangers who can see each other.** The marks change with the room, so nobody is followed from room to room. In a small room this direction puts every name on a chip at the top, which makes the group more present than a count would. Nothing here eases the moment of looking up in a classroom; nothing worsens it.
7. **The browser as an equal.** Nothing depends on hover or a gesture. The grab bar means nothing with a mouse.

### The bet and the risk

The bet is small rooms that feel like talking to people. In rooms of 2 to 6 it is the most natural page one could ask for, and `moved`, `quiet-two` and `left-alone` show it. The risk was fewer messages and two sides meaning less among 200. The designer answered the second with a second layout, honestly described; it works (14 a screen) and costs a hard switch at 25. The first is not answered between 7 and 24 members, which is where a school corridor or a lecture hall would sit: 8 messages a screen, under a header that names three people.

### Can it be built in React Native as drawn

Yes, with these not surviving as pictured:

- **The name inside a dense block** is a coloured box set in a line of text and nudged by `vertical-align`. React Native can set a view in text but cannot nudge it; it will sit on the baseline. A character would be safer.
- **Fitting chips to two lines and counting the rest** needs each name's width before layout. The picture guesses 7.1 pixels a letter.
- **Dashed edges:** only on boxes whose four sides match (they do), with a dash length the platform chooses. The 184-pixel dashed rings and the dashed circle marks will look different on each platform and rough on Android.
- **Weights 550, 650 and 800** become 500, 600 or 700 as each phone's typeface allows. Every "650" label will be heavier or lighter than drawn, and the widths the chip guess rests on will move.
- **A 4-pixel edge on one side of a box with unequal corners** draws as a crescent here; it needs trying on Android.
- **The nine characters** are stand-ins for icons.
- **The shadow** on the sheet cannot be given an offset on Android; in dark it is invisible anyway and the 1-pixel edge does the work.

### Does it meet the standard

It is close on the calm pages and short of it on the busy ones.

- **Rhythm.** Ten text sizes (12, 13, 14, 15, 16, 17, 18, 20, 21, 28) and seven weights (400, 500, 550, 600, 650, 700, 800). A product of the kind the owner means has five or six sizes and three weights. 15, 16 and 17 sit side by side in chips, buttons and blocks.
- **Edges.** Two side margins at once: the header, the standing band and the name rows start at 16; the message blocks, the composer and the alone band at 12. The eye sees the step between the chips and the first block.
- **Hierarchy.** In a busy room the heaviest things are the reader's own chip and the chips of three arbitrary members; the thing a person came for, the newest messages, starts 222 pixels down. The field a person writes in is the faintest control on the page.
- **Unfinished:** the grey disc in `no-room-again`; the diamond jammed against names in the large room; a small bold name against larger regular text on one line there, which reads like a log.
- **A developer's tool?** Not in its look. Hairline dashed rings at this size lean towards a wireframe; at 1.5 on a phone less so.
- **Childish?** No. Circles, squares and diamonds in nine colours are playful and stop short of it.
- **Familiar** is its real quality: nobody of 14 to 22 would need a second look to use it. That is also why it shows least that this app is unlike a chat with friends: that the room is a place, and that it changes.

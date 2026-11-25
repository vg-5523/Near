# Direction B, "Bubbles": notes

Written by direction B's designer (an agent), 2026-11-14, and revised twice the same day: after the critic's report (`..\..\critique\b\critique.md`) and after the re-check (`..\..\critique\b\recheck.md`) with the lead's call on cue numbers. Every choice below is the designer's own unless it says otherwise. Drawn from the data at hash `57d405a6` (28 scenes). Every number here was measured again after the last revision.

Files: `direction.js`, `direction.css`, `pictures/sheet-light.png`, `pictures/sheet-dark.png`. No font file: the system typeface throughout.

## The idea, and how it answers its two risks

The page is a few people talking.

- **Own messages** sit on the right in solid accent blocks.
- **Everyone else's** sit on the left in neutral blocks with a 4-px edge in the sender's colour. They are grouped by sender, and runs break after 3 minutes. The sender's mark and name open the first block of each run, on the same line as the text.
- **The room** sits at the top: the count and the size, then the person's own chip (outlined, with "›"; it opens their name). After it come flatter chips of the other members, and a button with the total that opens the full list.
  - **One height for a given room.** The strip depends on who is here, never on who spoke last.
  - **Up to 6 members:** everyone is named, on up to three lines, in the room's order.
  - **Above 6:** one line, the own chip and as many members as fit (in the room this is usually just the list button). The header is 169 px from the top of the screen in every room above 6, and with the keyboard open in any room.
  - A probe that reorders the messages of `busy-twelve`, `long-names`, `left-alone` and `two-hundred` six ways each found one height per room: 169, 249, 169, 169.
- **The composer** sits low.

The two risks:

- **Fewer messages per screen.** The name goes inside the block rather than on a row above it, which saves a row and a gap per sender. The header of a room above 6 keeps to one line. The room of 12 shows 13 whole messages above the composer (8 in the first round), and 7 with the keyboard open (5 in the first round). The room of 200 shows 13 (14 in the first round).
- **Two sides mean less among 200.** The page is now **one layout from 2 to 200**. Nothing switches at a member count, so a room hovering at 24 to 25 changes nothing. In a large room most runs are one message, so the page is naturally dense. The person's own blocks stay on the right, because finding one's own messages is the job two sides still do among 200. The other job two sides do, showing who is answering whom, carries little in a room that size, and the notes say so.

## Where no app is a guide

- **The room changing under the person.** Being moved and another room merging in each get one fuller block, accent-edged on an accent tint, once.
  - **Moved:** the old name struck through with its old mark (from `previous.readerCue`), "→", then the new name as the person's own chip, followed by `newName` and, without the keyboard, `noMessages`. The block is 260 px tall, and 198 px with the keyboard open (`moved-typing`), where it sits whole in a 335-px conversation.
  - **The move at the composer too.** Just above the field a small pill, "→" in a disc with `newName` ("Your name here is Brisk Panda."), and the field's edge turns accent and 2 px. A person typing sees that the room and their name changed where they are looking, and Send stays on: the draft is kept and goes to the new room. The pill costs 40 px of the conversation.
  - **An empty conversation** is centred with spacers that give way, so a block taller than the room starts at its top rather than being cut at both ends (the re-check's 200 % probe).
  - **Merged:** the sentence, with up to three arrivals as chips and "+N" for the rest. It is 166 px tall. With the keyboard open the chips drop, and the block is 82 px (probe below).
  - **Arrivals and departures:** a quiet centred line, "+" or "−" with the words, with no outline.
- **Their name changing.** The own chip is first in every room scene.
  - **Asking for another:** the chip's outline turns dashed and a line under the chips says `nameAsking` with a still ring.
  - **Refused:** the line says the refusal with a grey "×" disc. It is drawn as the model's `refusal`, not as danger.
  - **A new name taken:** an accent pill in the conversation says `nameChanged`.
- **Empty as the normal state.** "Nobody near" gets the big rings on a tinted disc, the one sentence, and the composer visibly off. The four pages before any room answer "what is happening, and what can I do" with a short list of the app's steps, each with its own mark:
  - done: "✓" in a filled disc;
  - working: a still accent ring;
  - next: a dashed grey ring;
  - stuck: "!" in a warning disc;
  - refused: "×" in a danger disc.

  So looking for a position, waiting for the room, no position found and location refused each show where it stops. "Open settings" sits low, above the composer. Where the report speaks, the room's own line (`noRoomState`) is left out (the lead's call).
- **Size as a place.** A 36-px glyph of four rings beside the size phrase.
  - Lit rings are solid and 2.5 px; unlit rings are dashed and 1.5 px, so the size reads by shape as well as colour.
  - It lights 1 to 4 rings: up to 50 m, up to 150, up to 400, and above that, including the 1 km cap. The band edges are mine.
  - The same rings, larger, are the waiting pages, with a different centre for each standing:
    - nobody near: a filled dot on a tinted disc;
    - looking: a hollow ring;
    - no position found: "!" in the warning disc (it replaced a small dashed ring that drew as three specks);
    - refused: a crossed ring.
- **The second cue** (the lead's call on its source, 2026-11-14). A colour and a shape from the member's `cue` number, which the server gives with their name:
  - `cue` on members and on arrivals and departures, `senderCue` on messages, `room.readerCue`, and `previous.readerCue` for the struck name.
  - Nothing is hashed.
  - 7 colours × 4 shapes (circle, square, diamond, bar) = 28 pairs.
  - The colour is the number mod 7, in the order slate, ochre, ocean, rose, teal, plum, fern, each far from the next and fern from slate. The shape is the number mod 4.
  - 7 and 4 share no factor, so numbers 0 to 27 give 28 different pairs, and **two numbers next to each other always differ in both colour and shape**.
  - A room repeats no pair until it has more than 28 members.
  - **Past 28** the pairs come round again: number 28 looks like number 0, 29 like 1, and so on. In the room of 200 each pair is shared by 7 or 8 people, and the name is the only cue that is always different. A larger palette would not change that at 200, and a number drawn beside each name would be a word the model does not give.
  - Each mark sits in a square box of its own size, so every shape takes the same room and the same gap.
  - The same mark appears in the chip, at the start of the member's first block, in the list and in the merge block; their colour also edges their blocks.
  - An away member gets a hollow mark and the model's "(away)".

## Colour tokens and measured contrast

Measured by script from the token values in `direction.js` (WCAG relative luminance), 170 pairs, **no failure**. "Mark" means a mark that carries meaning, which needs 3:1.

| Pair | Light | Dark |
|---|---|---|
| ink on ground / surface / bubble | 17.90 / 16.59 / 15.57 | 17.11 / 15.83 / 13.49 |
| ink on accent tint / warning tint / danger tint | 15.13 / 16.32 / 15.65 | 13.60 / 14.11 / 15.00 |
| muted on ground / surface / bubble / accent tint | 6.46 / 5.99 / 5.62 / 5.46 | 7.98 / 7.38 / 6.29 / 6.34 |
| text on the accent fill (own blocks, Send, Continue, Use it here, the new-messages pill) | white 7.17 | `#0E0F13` 8.82 |
| accent ink on ground / accent tint | 7.17 / 6.06 | 8.82 / 7.01 |
| warning text / danger text on ground | 6.80 / 6.69 | 10.83 / 8.62 |
| letter in a disc: on warning / danger / grey / glyph fill | 4.64 / 6.69 / 6.46 / 7.17 | 10.83 / 8.62 / 7.98 / 8.82 |
| **mark:** block glyph fill on the accent tint (critic's must-fix 4) | 6.06 | 7.01 |
| **mark:** strong line on ground / surface / danger tint (the field's edge, Send when it cannot send, the list button, unlit rings, dashed "off" edges) | 3.78 / 3.50 / 3.31 | 4.86 / 4.49 / 4.26 |
| **mark:** strong line on the accent tint (the unlit rings of the "nobody near" disc) | 3.20 | 3.86 |
| Send with nothing typed: muted on its quiet fill (bubble) | 5.62 | 6.29 |
| The move note at the composer: ink on the accent tint; its "→" disc | 15.13; 7.17 | 13.60; 8.82 |
| **mark:** the field's accent edge after a move, on ground | 7.17 | 8.82 |
| "!" on the warning disc at the centre of `no-position` | 4.64 | 10.83 |
| **mark:** own block against others' block | 6.24 | 6.96 |
| **mark:** own block on ground | 7.17 | 8.82 |
| **mark:** warning on ground / warning tint | 4.64 / 4.23 | 10.83 / 8.93 |
| **mark:** danger on ground / danger tint | 6.69 / 5.85 | 8.62 / 7.56 |
| member marks on ground | 5.19 to 6.89 | 8.33 to 9.86 |
| member marks on a block | 4.52 to 6.00 | 6.57 to 7.78 |
| member marks on their own tint | 4.40 to 5.78 | 5.92 to 6.70 |
| member marks on the accent tint | 4.39 to 5.83 | 6.62 to 7.84 |
| ink on any member tint | 14.86 to 15.21 | 11.62 to 12.17 |
| muted (an away chip) on any member tint | 5.37 to 5.49 | 5.42 to 5.67 |

**Token values.**

| Token | Light | Dark |
|---|---|---|
| ground | `#FFFFFF` | `#0E0F13` |
| surface | `#F6F6F9` | `#17181D` |
| bubble | `#EEEFF3` | `#24262D` |
| line (decorative) | `#DEDFE5` | `#2E3038` |
| strong line | `#80838E` | `#7C808C` |
| ink | `#16171C` | `#F1F2F5` |
| muted | `#5B5E69` | `#A4A7B2` |
| accent | `#4A3DD6` | `#ADA6FF` |
| on accent | `#FFFFFF` | `#0E0F13` |
| accent tint | `#ECEAFD` | `#25223F` |
| glyph fill / ink | `#4A3DD6` / `#FFFFFF` | `#ADA6FF` / `#0E0F13` |
| warning text / mark / tint | `#8A4B00` / `#B25F00` / `#FFF3E0` | `#F4B860` / `#F4B860` / `#2B2113` |
| danger / tint | `#B0261B` / `#FDECEA` | `#FF8E84` / `#2E1716` |

**Member colours** (light / dark), in the order the cue number takes them (number mod 7). Amber and brick were dropped (critic's must-fix 6), and ochre was darkened in light:

| Cue mod 7 | Colour | Light | Dark |
|---|---|---|---|
| 0 | slate | `#4D5B70` | `#A6B4C8` |
| 1 | ochre | `#786000` | `#D6B84A` |
| 2 | ocean | `#1D6BB0` | `#68B2F0` |
| 3 | rose | `#B32D5C` | `#F38BB0` |
| 4 | teal | `#0B7A73` | `#4CC7BB` |
| 5 | plum | `#8B3BA3` | `#D396E6` |
| 6 | fern | `#2D7A31` | `#78C67C` |

Shapes by cue mod 4: circle, square, diamond, bar.

Their nearest app colours (CIE76):

| Member colour | Nearest app colour | Light | Dark |
|---|---|---|---|
| ochre | the warning mark | 29.5 | 15.4 |
| ochre | the warning text (the re-check's figure) | 21.2 | — |
| plum | the accent | — | 18.6 |
| rose | the danger red | — | 26.4 |
| slate | the app's own grey for quiet marks (from the re-check) | 7.4 | 7.4 |

Every alarm colour is above the critic's line of about 10, so slate never reads as a warning. It does read as the quietest member colour, but its shape, which changes with the number, still marks it. Inside the set the nearest pair is ocean and slate, at 26.7 in dark; in cue order they are two apart.

## One accent and two alternates

| Accent | Light fill | White on it | vs others' block | Dark fill | Dark text on it | vs others' block |
|---|---|---|---|---|---|---|
| **Iris** (drawn) | `#4A3DD6` | 7.17 | 6.24 | `#ADA6FF` | 8.82 | 6.96 |
| Lagoon | `#0A6C86` | 6.00 | 5.22 | `#6FD0EA` | 10.84 | 8.55 |
| Berry | `#A8255F` | 6.79 | 5.91 | `#F59AC3` | 9.39 | 7.40 |

On its own tint, Lagoon measures 5.22 light and 7.86 dark; Berry measures 5.78 and 7.64. Lagoon sits near the member colour teal and Berry near rose: picking either would mean dropping that member colour.

## Type

The system typeface. Six sizes and three weights (400, 600, 700), in dp:

| Size | Used for |
|---|---|
| 13 | status under a message, time divider, quiet event lines, list headings |
| 15 | chips, size phrase, standing bands, block bodies, notes |
| 16 | messages, the field, buttons, step lines |
| 18 | room count, block titles, the waiting sentence, intro body |
| 22 | sheet titles |
| 28 | first screen's title |

One side margin, 16, everywhere: header, bands, conversation, composer, sheets.

## Everything a person presses, measured

Read from the rendered DOM by script over all 28 frames, in light and in dark (93 targets in each):

| Target | Size |
|---|---|
| Send | 74 × 48 |
| The field | 298 × 48 |
| Own chip, with "›", opens the name | 185 to 216 × 48 |
| The list button (marks, total, "›") | 106 to 124 × 48 |
| Try again | 100 × 48 |
| N new messages | 180 × 48 |
| Close, at the bottom of each sheet | 380 × 52 |
| The dimmed page above a sheet, which also closes it | 412 wide, 48 or more tall |
| Another nickname | 380 × 52 |
| Use it here | 380 × 52 |
| Continue | 364 × 52 |
| Open settings | 380 × 52 |

- None is under 48 on either side, and none is nearer than 8 to another. Under an open sheet only the sheet's own targets count.
- Others' chips are 32 high, flat, with no edge and no "›". They are not pressable, and now look it.
- **Pressed look** (cannot be pictured here): the fill darkens by one step (accent → 12 % ink over it; neutral → bubble), with no movement.

## Checked

**The sheets.** Both: `data-ready` true, `data-error` empty, `data-check` 0, no `data-address-error`, 28 frames, no red box, hash `57d405a6`. I looked at the frames I changed in both appearances and at both whole sheets.

**Nothing cut**, by script on **both** sheets:

- no element clipped while clipping its content;
- no element outside the frame;
- no box outside its parent, except the scrolled lists and the rotated diamond and slash, which stay inside their mark box.
- One inline run is flagged: the sender's bold name inside a message reaches 0.8 px above its paragraph's box, at most. That is the line box of bold text, nothing is cut, and in the app it is nested text, not a box.

**Header and messages in view:**

| Scene | Header (with the 40 inset) | Whole messages | Conversation height |
|---|---|---|---|
| `busy-twelve` | 169 | 13 | 651 |
| `two-hundred` | 169 | 13 | 651 |
| `reading-older` | 169 | 10 | 651 |
| `keyboard-open` | 169 | 7 | 375 |
| `merged-in` | 169 | 10 | 651, block 166 |
| `offline` | 169 | 10 | 569 |
| `moved` | 249 (all six named) | — | 531, block 260 |
| `moved-typing` | 169 | — | 335, block 198, move note 40 |
| `long-names` | 249 | 5 | 571 |
| `name-asking` / `name-no-more` | 203 / 219 (the note under the chips) | 12 / 12 | 617 / 601 |

**Probes**, drawn in the open tab only with the direction's own `render`; no file changed:

- **A merge with the keyboard open:** block 82, 6 whole messages in 375.
- **320 wide:** `long-names` and `replaced` have no name cut, no sideways scroll, and every target still on the page.
- **Every font size and line height doubled (200 % text):** no name cut and no target off the page.
  - `busy-twelve`: header 369, conversation 431.
  - `replaced`: conversation 231, bottom panel 315.
  - `long-names`: header 465.
  - **`offline`: band 303, conversation 128.** That one is still tight.

**Nothing only by colour:**

- Own message states: words, a mark, and the block's edge (filled, dashed or solid).
- Send: on is filled in the accent. With nothing typed it is a quiet grey fill with muted words, and the field shows its hint. When it cannot send (no room, no connection) it has a dashed edge.
- Rings lit and unlit: solid and 2.5 px against dashed and 1.5 px.
- Pre-room steps: five different marks.
- Away members: a hollow mark and "(away)".
- The own chip: "(you)", an edge and "›".

## Drawn that the app does not hold today (by `notHeldToday` name)

| Name | What is drawn |
|---|---|
| `beforeLocation` | The first screen |
| `openSettings` | The button |
| `retry` | Try again on the line |
| `useHere` | The button in the bottom panel |
| `newBelow` | The pill. The list stops at the last message seen |
| `arrivalsAsLines` | The quiet "+" and "−" lines, and the merge block's arrival chips, which do not claim who came with the other room |
| `previousRoom` | The struck-through old name and its old mark in the moved block |
| `cueNumber` | Every member's colour and shape, from the server's number |

Not drawn: `ownLineTime`, `lengthLeft`, `reachedHowMany`, `changesLeft`, `whoseNameChanged`, `whichRoomMerged`, `aboutToMove`, `lookingOrReporting`, `whyNotDelivered`.

**Also beyond today's app:**

- **Send drawn off while the connection is down** (`reconnecting`, `offline`). Today the app lets it be pressed then. Drawing it off is a behaviour change. For offline it answers the structure's state 18. For reconnecting it also answers the structure's open doubt D5 (whether to write while reconnecting), by drawing; that is the lead's to confirm. The field stays writable and the draft is kept.
- **"Opened somewhere else" said in the composer's place**, with "Use it here", rather than in a band at the top.

## Words not from `model.say` or `model.sayNew`

Every sentence is the model's. Standing alone on screen are:

- numbers: the room's total on the list button, the times, and "+2" in the merge block, which is worked out (arrivals not drawn as chips);
- names;
- characters used as marks, each a stand-in for an icon from one set (Material Symbols Rounded, say; a request, nothing drawn from it):

| Character | Stands for |
|---|---|
| "›" | chevron-right: opens something |
| "+" | person-add: arrived |
| "−" | person-remove: left |
| "→" | arrow-forward: moved, and old name to new |
| "↓" | arrow-downward: newer messages below |
| "✓" | check: sent, and a step done |
| "!" | priority-high / error: not delivered, warning |
| "×" | close / cancel: refused, a step failed |
| "·" | a separator, no icon |

## What the rules did not allow, or the model lacked

- **Times.** `timeShort` is a form the app does not have. The only time on the page is the centred divider, at the start of the conversation and at gaps of 5 minutes or more. It is centred with the whole width free, so `12:39:58 PM` fits.
- **The pressed look** cannot be pictured.
- **Fitting chips to the lines there are** guesses each name's width (7.1 px a letter). The app would measure the text first, which in React Native means a first layout pass.

## Where the direction could not keep the brief, plainly

- **The second cue in a room over 28.** Pairs repeat in the room of 200, each shared by 7 or 8 people. Up to 28 none repeats.
- **Seven colours.** Two members can share a colour and differ only by shape (in `busy-twelve`, Jaunty Lemur and Plucky Wombat are both ocean, a diamond and a square). They are never next to each other in the numbering.
- **A room above 6 names nobody in the header.** In the room of 12 the strip holds only the person's own chip and the list button with the total. Who is talking is read from the conversation, and the list is one press away. Rooms of 6 or fewer name everyone, on up to three lines (249 in `moved` and `long-names`).
- **The move note costs 40 px of the conversation** in `moved` and `moved-typing`, for as long as the move is the last change. The scenes do not say when it goes; I would let it go with the first message sent or received in the new room.
- **Large text.** The header never shrinks, so at 200 % `offline` leaves 128 px for the conversation. In the app, at a large font scale, the chip strip should fold to one line, as it does with the keyboard. The scaffold cannot picture that.
- **Changes are told inside the conversation, and the moved block is tall** (260 px). That is right for being moved; the merge block was cut to 166 px for that reason.
- **Dashed lines carry "off", "not delivered", "next", "unlit" and "alone".** Dash length differs between Android, iOS and the web.
- **Not measured:** sideways, a phone, a screen reader.

## After the critique

Each must-fix, and what was done:

| | Must-fix | Done | Number that now holds |
|---|---|---|---|
| 1 | Room-ended glyph a solid grey disc (1.00) | The glyph is its own element: no fill, a dashed grey ring inside | Ring: muted on surface 5.99 light, 7.38 dark |
| 2 | Diamond touching the name (gap −0.4) | Every mark sits in a square box of fixed size; the gap is the row's | Gap 6 for every shape |
| 3 | The field invisible when on (1.15 / 1.27) | A solid 1.5 edge in the strong line | 3.78 light, 4.86 dark |
| 4 | Block glyphs 2.68 in dark; opacity 0.9 | Glyph fill is its own token, the light lavender in dark with dark ink; no opacity anywhere | Glyph on tint 6.06 light, 7.01 dark |
| 5 | Rings lit vs unlit 1.90 / 1.82, colour only | Unlit rings dashed and 1.5 px, lit solid and 2.5 px | Differ in shape; each ring is 3.5 or more on the header |
| 6 | Amber and brick near warning and danger | Both dropped; 7 colours × 4 shapes = 28 | Nearest member colour to a state colour: 15.4 (ochre to warning, dark) |
| 7 | Send on vs off 2.66 in dark, colour only | Off Send has a dashed edge and muted words; on is filled | Edge 3.78 / 4.86. Dark on fill is now 8.82 against the page |
| 8 | 200 %: band with button 439 high, composer off the page; long name cut; letters outgrow discs | "Use it here" moved into the composer's place; chips have a least height and wrap; discs are sized from their text | Probe at 200 %: no target off the page, no name cut; `replaced` conversation 231 |
| 9 | Merge block draws every arrival | Up to 3 chips, then "+N"; no chips with the keyboard open | Block 166, and 82 with the keyboard |
| 10 | Own chip does not say it opens | "›" in the own chip; others' chips flat, 32 high, with no edge | — |
| 11 | Quiet mark looked like "more" | A still hollow ring, as for "on its way" | — |
| 12 | Close top right, the only way out | Close is a wide button at the sheet's bottom; the dimmed page above closes too; grab bar removed | Close 380 × 52 at the bottom |

**What I eased:**

- **The header** first named the people who spoke last. The second round replaced that with one fixed height per room (below).
- **One layout at every size:** no switch at 25.
- **Each page before a room has its own answer:** the steps list.
- **The page more generally:**
  - Dark own blocks are no longer close to others' blocks (6.96, was 2.66).
  - One side margin, 16.
  - Six sizes and three weights.
  - Flex only, with no `inline-flex` and no `vertical-align`.
  - The joined block no longer repeats the chips drawn above it.

**What I left, and why:**

- **The repeats of the second cue:** reasons above.
- **The header's height at large text:** the scaffold cannot draw a phone's font scale.
- **Changes told inside the conversation:** that is the direction.

**The critic's lines that contradicted the earlier notes, now corrected:**

- messages per screen (8, now 11);
- dense mode (gone);
- "at most 2 lines" (3 for rooms of 6 or fewer, stated);
- the Mellow Otters (they now differ in both colour and shape);
- "every pair passes" (every pair now listed, and passes);
- "nothing only by colour" (Send and the rings now differ by shape);
- the hash (then `5c88ffeb`, now `57d405a6`).

### Second round, after the re-check (2026-11-14)

| | Asked | Done | Number that now holds |
|---|---|---|---|
| 1 | Marks from the server's cue number, not a hash (the lead's call) | Every mark and block edge from `cue`, `senderCue`, `room.readerCue`, `previous.readerCue` and the `cue` of arrivals. 28 pairs indexed by number: colour mod 7, shape mod 4 | No pair repeats in any room of up to 28. Neighbouring numbers differ in colour and shape. Past 28 the pairs come round (28 = 0); the room of 200 shares each pair among 7 or 8 people |
| 2 | Header jumps 24 as people speak | The strip no longer follows speakers. Rooms of 6 or fewer name everyone; larger rooms keep to one line | One height per room across reordered messages (probe). Room of 200: header 169 (166 in the first round, 225 in the second), conversation 651, 13 whole messages (14 first, 12 second) |
| 3 | `moved-typing`: nothing at the composer | A pill above the field, "→" with `newName`, and the field's edge turns accent and 2 px | The move is said 8 px above the field; conversation 335 with the 198 block whole |
| 4 | `no-position` centre three specks; Send dashed in 24 of 28 frames | The centre is the "!" warning disc. Send with nothing typed is a quiet solid fill; dashed only when it cannot send | Dashed Send now only in frames with no room or no connection (8 of 28: the six with no room, `reconnecting`, `offline`) |
| 5 | Retake and re-measure | Both sheets at `57d405a6`; measurements above | 93 targets each, none under 48 or nearer than 8; no colour pair fails (lowest that carries meaning: strong line on the accent tint, 3.20 light) |

Also from the re-check:

- **The re-check's 200 % `moved` block was cut at both ends.** An empty conversation now centres with spacers that give way, so a tall block starts at the top.
- **Reconnecting.** The notes now say that drawing Send off while reconnecting answers doubt D5.
- **The re-check's other contradictions:**
  - The header heights are now listed by scene.
  - The unlit rings on the tint (3.20 / 3.86) are in the table.
  - The gap from each shape to its name is 6 from the mark's box and 6.5 to 8 from the drawn shape.

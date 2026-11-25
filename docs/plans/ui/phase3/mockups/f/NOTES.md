# Direction F, "Field guide"

Written by the designer of direction F (Claude Opus 5.5), 2026-11-14, round 2; revised the same day after the critic's report (`..\..\..\round2\critique\f\critique.md`). Pictures: `pictures\sheet-light.png` and `pictures\sheet-dark.png`, 28 scenes each, data hash **`7a178387`**, `data-ready` true, `data-error` empty, `data-check` 0, no red box, in both appearances.

## The idea, in one sentence

Everyone in a room is a specimen of the name the room dealt them: each person's mark is made from their animal's family and their cue number, the room is read like a field guide, and around the marks there is only ink, paper and grey.

On the busiest screen (`busy-twelve`) it is three things: the column of marks down the left edge, the room's census by family under the top bar (6 mammals, 4 birds, 1 reptile, 1 sea animal, each as its outline), and the reader's own mark filling in as a message goes.

## The layout the owner settled, and how this direction fills it

- **Transcript, one column.** Every run starts at the same left edge with the sender's mark (24) and name; text at a 36-pixel indent; consecutive lines from one person share the head; a time shows at the first line and after a gap of five minutes (my default). **The reader's own lines** carry their mark on every line (14 px on continuation lines), their name underlined in their own hue, and the model's "(you)" in bold. In a room of 40 or more (my threshold) the transcript turns dense: a 16-pixel mark and the name inline before the text.
- **Top bar**, 103 px below the 40-px inset in a room (143 in all), 63 with the keyboard, 33 with no room:
  1. the facts line ("11 here", "1 away", "Reaches about 150 m from you"; it wraps at narrow widths rather than cut);
  2. the name row: the reader's dealt name as a tag that says it is theirs, `sayNew.youAre` set as "You are" over "Curious **Otter** here.", with the three change squares beside "You are"; then the members tag, two or three members' marks and the count;
  3. the room's label: its **census by family** on the left and its **age** on the right.
  With the keyboard open the facts and the label fold away and the name row stays.
- **Change of room**: one card at the foot of the conversation, above the composer: the sentence, the old name struck with its mark barred, an arrow built from boxes, the new mark, and `sayNew.newName`; Close. **The card now sits in the conversation's foot, not over it**: the list ends above it, so the newest messages stay in view while it is open. The conversation's box (the area between the top bar and the composer) does not change size; the list's end lifts by the card's height, as it would for a new line.
- **Standing** (reconnecting, offline, opened elsewhere, a report unanswered, alone in a room): a strip flush under the top bar, over the conversation, in words, with "Use it here" when opened elsewhere.

## Each invented thing: the fact it draws, and its one home

| Invented thing | The fact | Its one home; elsewhere |
|---|---|---|
| **The member's mark** | The animal's family (outline) and the cue (marking and hue) | 112 px on the name sheet; 30 in the top bar, 24 at a run's head, 18 in cards and the guide, 16 in the dense transcript and the merge line, 14 on the reader's continuation lines |
| **The census** | How many members of each family are in the room (`room.members`, `nameParts.animal`) | The top bar's third row; again at the head of the field guide |
| **The name in two weights** | `nameParts`: two words dealt separately | Every name |
| **"You are … here." on the tag** | `sayNew.youAre`, drawn whole | The top-bar tag; the joined card; the name sheet's title |
| **Change squares** | `another.changesLeft` | Beside "You are" on the tag; the name sheet (12 px); the cards after a name was taken or refused |
| **The reader's mark filling in**: outline = sending, half-filled = sent, solid = delivered, dashed = not delivered, crossed = refused | Each own message's state | On every line of the reader's own, with the model's status words and "Try again" |
| **The age**: one tick per doubling of the room's age from a minute, darker past an hour, ink and thicker past a day; then the age in words, larger and bolder past an hour and past a day | `room.ageMs`, `room.ageText` | The top bar's third row, right |
| **The merge line**: a rule across the conversation with the newcomers' marks set into it | `change.arrived` when `roomsEndedInto` > 0 | The transcript, at the moment of the merge |
| **The field guide**: the reader first, then members under their animal, animals under their family | `room.members`, `nameParts`, `isAway` | The members sheet |
| **Send in your own hue** | The reader's cue in this room | Send, when there is something to send and the connection is up |
| **Pictures for the states with no room** (below) | The report kind, the connection, the previous room, the nearest room | The pages with no room |
| **The clipped corner with an edge** | That a thing can be pressed | Every pressable box, and nothing else |

### The states with no room, each its own picture

A person with no room has no name yet, so these pages have no name tag: the top bar is only the connection line.

| Scene | Picture | Headline | Can do |
|---|---|---|---|
| `before-location` | The five family outlines a name can come from, in grey | `introWhat`, then `introLocation` | Continue |
| `finding-position` (connecting) | A finder of four dashed corners, empty | "Finding your position…" | Wait |
| `finding-room` (connected) | Four solid corners with an ink point: the position is found | "Finding out which room you are in…", then the position line | Wait |
| `no-position` | Dashed corners with a dashed point | The report: the phone couldn't find where it is | Wait |
| `permission-refused` | Solid corners round a no-entry block | The report | Open settings |
| `no-room` | The nearest room's distance, large ("1.8 km"), under the sentence | `say.noRoom`, then `nearestGroup` | Wait |
| `no-room-again` | The name the person had, its mark barred and the name struck | `roomEnded`, then `noRoom`, then the nearest room | Wait |

The pages with no room scroll, so nothing is cut at large text sizes.

## How the members' marks are made, and how many there are

- **The animal decides the outline**, by its family: mammals a rounded square; birds a leaf (two opposite corners round); sea life a drop; reptiles and amphibians a dome, like a shell; insects a diamond. The families are mine, by look rather than by zoology (seal, dolphin and narwhal are sea life). An animal outside today's lists ("Hippopotamus") is a mammal.
- **The cue decides the marking**, one of **24**: plain, a band across, a band down, two slants, a window, a spot, two stripes across or down, a cross, a saltire, two spots falling or rising, four spots, a row or a column of spots, three stripes across or down, a frame, a band between two spots (across or down), a slant between two spots (each way), a corner spot. Bands run past the edge and are cut by the outline. The marking is `cue mod 24`, so **no two members of a room up to 24 share a shape**, whatever their animals.
- **The cue also decides the hue**, one of 8: `(3 × cue + floor(cue / 24)) mod 8`. Neighbouring cues never share a hue, and **a whole mark repeats only after 192 cues** (8 hues × 24 markings).
- **The hues alternate a light step and a dark step** (even indices light, odd dark), so two members with one marking (cue c and c + 24) always differ in grey by 1.8 to 1 (light) or 2.0 to 1 (dark), and so do neighbours.
- **Measured on the scenes** (script over the models): no two members alike in shape in any room up to 17 (`merged-in` included); in the room of 200, 2 members share a whole mark with another (was 166).
- **The adjective decides nothing in the mark**; its home is the light half of the name.
- When the reader takes another name, their cue stays, so their hue and marking stay and the outline follows the new animal.

## Palette

Ink, paper and greys for every surface, control and line of text; colour only in the members' marks and in what is the reader's own (their mark, their message states, the underline of their name, Send).

| Token | Light | Dark | Job |
|---|---|---|---|
| `--paper` | `#F3F4F3` | `#111314` | The page |
| `--sheet` | `#FFFFFF` | `#1A1D1F` | Cards, strips, sheets |
| `--ink` | `#15181A` | `#ECEEEE` | Text; the primary control's fill |
| `--ink-2` | `#4F565B` | `#ABB1B5` | Second text; family outlines; the finder |
| `--ink-3` | `#61686D` | `#8F969B` | Times, hints, ticks, the merge rule |
| `--edge` | `#61686D` | `#8F969B` | The edge of every quiet pressable, its clipped corner included |
| `--rule` | `#D3D7D9` | `#303538` | Dividers |
| `--rule-strong` | `#7C8388` | `#737A7F` | Dashed edges of things that cannot be used; card borders |
| `--quiet` | `#E0E3E4` | `#2A2F31` | The quiet pressable's fill |
| `--on-ink` | `#FFFFFF` | `#111314` | Text on ink |
| `--h0`…`--h7` light | moss `#48802D`, rust `#82331F`, slate `#3C73C0`, teal `#0F5452`, berry `#C44473`, olive `#4D4F17`, ochre `#966B15`, bark `#6A4328` | | Even: the light step; odd: the dark step |
| `--h0`…`--h7` dark | `#93CF75`, `#D46347`, `#A8C1E3`, `#1A9590`, `#E6B0C4`, `#878B28`, `#E7B859`, `#B97548` | | The same eight, in two steps |
| `--on-hue` | `#FFFFFF` | `#111314` | "Send" on the reader's hue |

**Why these.** The eight hues are the pigments of animals, as on a field guide's plates. They are set in two lightness steps so that the marks still differ when colour is taken away. The neutrals are cool greys, not cream.

**Contrast, computed (WCAG), light / dark:**

| Pair | Light | Dark | Needs |
|---|---|---|---|
| ink on paper / sheet / quiet | 16.18 / 17.84 / 13.82 | 16.00 / 14.55 / 11.64 | 4.5 |
| ink-2 on paper / sheet / quiet | 6.77 / 7.46 / 5.78 | 8.60 / 7.82 / 6.25 | 4.5 |
| ink-3 on paper / sheet | 5.13 / 5.66 | 6.21 / 5.65 | 4.5 |
| **edge of a quiet pressable** on paper / sheet / its own fill | **5.13 / 5.66 / 4.39** | **6.21 / 5.65 / 4.52** | 3 |
| on-ink on ink | 17.84 | 16.00 | 4.5 |
| rule-strong on paper (dashed off edges) | 3.49 | 4.28 | 3 |
| family outline (ink-2) on paper / sheet | 6.77 / 7.46 | 8.60 / 7.82 | 3 |
| light-step hues on paper / sheet / quiet | 4.31 to 4.33 / 4.75 to 4.77 / 3.68 to 3.70 | 10.09 to 10.13 / 9.17 to 9.22 / 7.34 to 7.37 | 3 |
| dark-step hues on paper / sheet / quiet | 7.79 to 7.90 / 8.58 to 8.71 / 6.65 to 6.75 | 5.04 to 5.11 / 4.58 to 4.64 / 3.66 to 3.71 | 3 |
| "Send" on each hue | 4.75 to 8.71 | 5.04 to 10.13 | 4.5 |
| a hue against its neighbour (grey difference) | 1.80 to 1.83 | 1.98 to 2.01 | — |
| strike bar (ink, with a 1 px ground border) on paper | 16.18 | 16.00 | 3 |

No mark is faded any more: away members and struck names keep their marks at full strength (away is told by the word "(away)" and a grey name; a name no longer here by an ink bar and struck words). Nothing in the table falls under its floor. Just passing: the quiet pressable's edge against its own fill is 4.39 (light), and the light-step hues against the quiet fill are 3.68 to 3.70.

## Typeface

**Barlow Semi Condensed**, Medium (500) and SemiBold (600), SIL Open Font License 1.1, copyright 2017 The Barlow Project Authors, from `github.com/google/fonts` (`ofl/barlowsemicondensed`); the `.ttf` files and `OFL.txt` are in `fonts\`, embedded in `direction.css` as `data:` URLs. It sets names, control labels, counts, the age, headlines and the guide; it was chosen because it is a label face that fits the 40-character name on one line. **The messages are the system's face at 16 on 22** (15 on 21 dense), as are the facts line and every sentence in a card or strip.

## Controls

- **A pressable box has an edge and one clipped top-right corner.** The quiet kind is a pale fill with a 1.5-px edge in `--edge` (5.13 to 1 against the page, 6.21 in dark), and the clip's diagonal carries the same edge. The main action is an ink block with the clip. Send with text typed is the reader's hue. Something that cannot be pressed is a dashed outline in `--rule-strong` with grey words.
- **Send is off while offline or reconnecting** (the lead's ruling, 2026-11-14), whatever `canPressSend` says; the field stays writable and keeps the draft.
- **The field** is a writing line on a 2-px ink rule; dashed and grey with the model's reason when nothing can be written.
- **No chips, no pills.**

## Sizes of pressable things (measured, light; dark the same)

All at least 48 by 48 and at least 8 apart, in every frame (86 pressables per sheet; pairs under a sheet's scrim not counted against the sheet's own).

| Control | Drawn size |
|---|---|
| The reader's name tag | 258 to 332 × 49; 332 × 69 for the 40-character name |
| The members tag | 115 to 122 × 49 with marks; 73 × 49 with one mark; 48 × 49 with the count alone |
| Send | 72 × 48 |
| Close | 70 × 48 |
| Try again | 94 × 48 |
| Use it here | 106 × 48 |
| Another nickname | 158 × 48 |
| 14 new messages | 151 × 48 |
| Continue, Open settings | 200 × 48 |

## How much the conversation keeps

| Scene | Box (px) | Messages wholly in view |
|---|---|---|
| busy-twelve | 681 | 11 |
| two-hundred | 681 | 21 |
| keyboard-open | 445 of 615 | 7 |
| people-changed, merged-in, name-changed, name-no-more (a 56-px card open) | 681, list area 619 | 10 |
| moved, moved-typing (a 103-px card) | 681 / 445, list area 572 / 336 | empty room |
| Top bar | 103 below the inset; 124 for the 40-character name; 63 with the keyboard; 33 with no room | |

Cards: the joined card is 65 px; arrivals, departures, a merge, a name taken or refused 56; a move 103.

## A merge joins conversations

The owner decided on 2026-11-14 that when rooms merge, everyone keeps the conversation and it carries on. In `merged-in` the transcript continues; a rule across it with the five newcomers' marks set into it marks the moment, and the 56-px card at the foot says `sayNew.merged`. **The absorbed side, not drawn (no scene yet):** their own earlier messages would stay above the same kind of rule, now with the older room's members' marks set into it (up to a count, as in the members tag); the census and the age would change under them, the age jumping to the older room's (a room of 200 that is 8 hours old would show its ticks and its bold "8 hours 30 minutes old"); their name would stay unless it clashed, in which case the moved card would show the struck name and the new one, as for a move. The card's sentence would be the lead's ("Your room joined an older room"), which the model does not yet hand out.

## What is drawn that the app does not hold today (by `notHeldToday` name)

`cueNumber` (every mark), `roomAge` (the age), `changesLeft` (the squares), `nearestGroup` (the distance), `beforeLocation`, `openSettings`, `retry`, `useHere`, `previousRoom` (the struck name in the moved card and on `no-room-again`), `newBelow`. `arrivalsAsLines` in part: the merge line marks a merge in the transcript; arrivals and departures are told in a closable card. Not drawn: `whichRoomMerged`, `whoseNameChanged`, `reachedHowMany`, `lengthLeft`, `ownLineTime`, `aboutToMove`, `lookingOrReporting` (the finder tells finding-position from finding-room by the connection state, which the model holds), `whyNotDelivered`. The head count of the nearest room is no longer drawn.

## Every word of my own on screen (each a request)

- **"old"** after the room's age ("38 minutes old"), as the lead allowed on 2026-11-14.
- The five family names in the guide and under the name sheet's plate: "Mammals", "Birds", "Reptiles and amphibians", "Sea life", "Insects".
- No other. "You are … here." on the tag is `sayNew.youAre` split around the name, not reworded. Numbers stand alone from the model. In the guide, a name with a number is shown whole ("Mellow Otter 2"), never re-ordered.

## Choices of mine

- `before-location` draws no composer.
- `finding-position` and `finding-room` are one model but for the connection; the finder and the order of the two sentences follow the connection.
- A refused (too long) message is cut to three lines at its end.
- `name-open` opens a sheet titled with `youAre`; the plate sets a long word at 22 px so it breaks only between words.
- The field guide lists the reader first, under the facts and the census.
- At widths under 380 and for a name over 24 characters the members tag drops its marks and keeps the count.
- No compass: the nearest room is a distance and the model's sentence, which names the direction in words.

## The self-test

**Busiest screen, `busy-twelve`:** 1. Less than before: the census row, the patterned marks, the two-weight names and the edged tabs with a clipped corner are this app's; the skeleton is any chat's, by the owner's layout. 2. No. 3. One sentence, and three places to point to on this screen; there are still several small codes (marks, squares, ticks, census). 4. No. **5. Partly**, as before: square corners and a condensed sans sit near the "hairlines and no corners" cluster; the edged pale tabs and the colour of the marks pull it away, but a critic could still place it there. 6. No. 7. No: the tag now says "You are … here."; the members tag is pressed in one try. 8. No. 9. No; age is celebrated, nobody's attendance is counted. 10. No.

**Emptiest screen, `finding-position`:** 1. Partly: a finder and a sentence. 2. No. 3. The idea is absent here by design: no name has been dealt. 4. No. 5. As above. 6–9. No. 10. Each state with no room now has its own picture.

## Where the direction could not keep the brief

- **Shape alone holds to 24 members, not beyond.** In the room of 200, 116 members share a shape with another (they differ in hue or name); 2 share a whole mark.
- **The age ruler is a log scale:** it never fills, but a month-old room has 16 ticks to a day-old room's 11, so the step between them is small; the words and their weight carry most of the difference.
- **The room's size is still a sentence**, not drawn.
- **The 40-character own name** makes the top bar 21 px taller (three lines in the tag).
- **The quiet edge against its own fill is 4.39** in light; enough, not generous.
- **No phone was used.** The pictures are the scaffold's page in a headless browser at 1.5 device pixels per CSS pixel. At 320 wide (tried by narrowing the frames) nothing was cut and the top bar grew to as much as 161 px below the inset by wrapping; 200 % zoom was not tried again.

## After the critique

| # | Must-fix | What I did | Holds now |
|---|---|---|---|
| 1 | Grey buttons not seen as pressable (1.17) | Every quiet pressable has a 1.5-px edge in `--edge`, the clipped corner's diagonal included | 5.13 light, 6.21 dark against the page; 5.66 / 5.65 against a card |
| 2 | The old room's age broke out of the bar | The age is one line that never wraps; the ticks are a log scale (one per doubling) and give way | 0 texts below the bar in 56 frames; "8 hours 30 minutes old" on one line |
| 3 | Nothing said which name is the reader's | The tag shows `youAre`; the joined card shows `youAre`; the moved card shows `newName`; the reader's lines carry their mark on every line and their name underlined in their hue | Seen in every room scene |
| 4 | Seven states with no room, three pictures, grey bars | Bars removed; no name tag with no room; seven pictures (table above) | 7 different pictures |
| 5 | Two members alike in the room of 17 | 24 markings, hues in two lightness steps | No shared shape in any room up to 17; pairs differ in grey 1.8 to 2.0 |
| 6 | The card hid the empty-room sentence | The empty sentence is at the top of the conversation; cards sit in the foot, not over it | Seen in `quiet-two`, `moved`, `moved-typing` |
| 7 | Arrivals card 118 to 138 px over the newest messages | One line per sentence, names only in the sentence, marks before it; 56 px; in the foot, not over messages. `roomAlone` moved to the standing strip, which stays | 56 px; 10 messages in view in `people-changed` |
| 8 | Hollow squares read as checkboxes | Standing strip has no glyph; family outlines are filled; the nearest room's head-count squares are gone | — |
| 9 | Faded marks under 3 to 1 | No mark is faded; away is a word and a grey name; gone is an ink bar with a ground border | Lowest mark 3.66 (dark-step hue on quiet, dark) |
| 10 | Sliced text above the standing card | The strip is flush under the top bar | 0 px gap |
| 11 | 24 of 96 pairs used | 24 markings × 8 hues, hue stepped once more every 24 cues | A whole mark repeats after 192; 2 in the room of 200 (was 166) |

**Fix before it is built:**
- 200 % zoom and 320 wide: the facts line and the label row wrap instead of cutting; the name tag keeps at least 60 % of the row and drops nothing; the members tag drops its marks before the name shrinks (by width, from `env.width`); the pages with no room scroll, so Continue is never cut. Tried at 320: nothing cut. 200 % not tried again.
- Numbered names: the guide shows "Mellow Otter 2" whole; the plate puts the number after the animal ("Hippopotamus 2") and sets long words at 22 px so "Antidisestablishmentarian" stays whole.
- The reader's entry is first in the guide, above the families.
- A mark's cut-outs take the colour of what the mark sits on (page, card, sheet or the quiet tag).

**The two weaknesses the lead would not leave:**
- **The field guide on the main page:** the census row under the name, every family present as its outline with its count. It is where a person learns what the outlines mean (they see their own leaf among "4 birds") and what kind of room it is at a glance. It also heads the guide.
- **An old room worth something:** the age is a log-scale ruler that keeps growing past a day (a tick per doubling, ink and thicker past a day), and the words grow from 14-px grey to 15-px bold past an hour and 18-px bold past a day, with "old" after them. It still reads as a ruler more than a trophy; see "could not keep".

**Corrected from the first notes:** the top bar with no room is 33 px below the inset (no name tag), not 108; tag widths are as measured above; the slot's outline states are gone; the contrast table now includes the quiet pressable's edge and every mark; shape holds to 24, not 12; the "pause sign" on the plate is gone with the new marking order (the reader in the busy room wears a spot).

**Left, and why:** the arrivals card keeps Close (the brief asks that everything that opens closes); the reader's own lines stay at the left edge (the owner's layout) and are told by mark, underline and "(you)"; the room's size is still the model's sentence, since nothing in the brief asked for it again and a drawing of distance risked reading as a map.

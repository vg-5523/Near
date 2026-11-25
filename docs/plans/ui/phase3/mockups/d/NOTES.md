# Direction D, "Ledger": notes

By the designer of direction D, round 2. First drawn 2026-11-14 and redrawn the same day after the critique (`docs/plans/ui/round2/critique/d/critique.md`). Every choice here is the designer's own unless it says otherwise. The pictures show data hash **7a178387**, the corrected scenes.

## The idea, in one sentence

You read the room off a plate of instruments at the top of the page. It leads with the head count as tally strokes, one per person, hollow for those away. Under that is the room's name, its birth minute on a nameplate that gains standing as the room ages, and on the right how far the room reaches, as a scale bar. With no room, the same instruments sit at rest.

On the busiest screen (`busy-twelve`, `two-hundred`) it is the plate under the status strip: black in light, light grey in dark. Everything below the plate is plain paper and type.

## Invented things: the fact each draws, and its one home

| Thing | Fact | Full-size home | Elsewhere |
|---|---|---|---|
| **Tally** | `room.liveCount` and `room.awayCount`: one stroke per person here, bundled in fives with a bar across; hollow strokes for those away. An arrival is one more stroke | The members sheet: every person a stroke (165 solid, 35 hollow) | The members control, where it shows at most three fives of here and one five of away, then breaks off with two cuts while the words carry the number. Also the strokes added or removed in the arrived and left notice, and four strokes for the nearest room |
| **Nameplate** "Room 16:02" | `room.beganAtShort`, the room's birth minute, as its name, after the word "Room" (a request, below). It gives a nameless room a handle to say aloud. The word and the plate keep it from reading as the time | The members sheet, at 32 px | The plate's second row; in the keyboard row it is dropped |
| **The nameplate's standing** | `room.ageMs`, in five steps, each about four to six times the last: under 1 hour, plain lettering. 1 to 4 hours, framed. 4 to 24 hours, a filled plate (the plate turned over). 1 to 7 days, filled with one outer frame. 7 days and on, filled with two outer frames. Beside it, `room.ageText` | The nameplate | Nowhere |
| **Scale bar** | `room.reachM`: one cell per 50 m, alternately solid and hollow like a map legend's, broken off at the cap with two cuts. Cells are 6 wide, or 3 on a phone under 360 wide | The members sheet | The plate's first row, over the reach sentence. Thinner for the nearest room's distance. Drawn at rest with no room |
| **A few members' marks** | The first three members in the room's order who are here and are not the reader, by their `cue` | The members control | Nowhere |
| **Members' marks** | `cue`, see below | Message lines and the members list | 12 px in the arrival and departure rows |
| **The stamp** | Who is you: the reader's own mark is cut out of a solid tile (ink on paper, paper on the plate) | Own message lines | The name button, the name sheet (40 px), the moved card |
| **Instruments at rest** | No room. The tally's line with five empty slots, and the scale bar's empty cells, larger than in a room and drawn solid, not dashed. There is no name row, because there is no name until there is a room | The plate in every scene without a room | Large, as the picture for `no-room`. For `finding-room`, the same line with one hollow stroke standing in its first slot |
| **Pips** | `another.changesLeft`: three squares, solid while a change of name is left, hollow once used | The name sheet, on "Another nickname" | The refusal card in `name-no-more` |
| **Message state glyphs** | `status.kind`: pending is a grey square with a dot, sent is a solid grey square, not delivered is a square half filled, refused is a square struck through. Each has the model's words beside it | On the line | Nowhere |
| **Standing glyphs** | `connection.state`: reconnecting is two bars with a gap; offline is a bar ending in a stop; opened elsewhere inverts the whole band and adds a solid square; a report gone unanswered is three dots | The band at the top of the conversation | Nowhere |
| **Crosshair** | The position: short arms while looking (`finding-position`), arms broken in two when the phone cannot find it (`no-position`), struck through when location is refused (`permission-refused`) | Those three pages | Nowhere |
| **Bearing box** | `nearest.bearing`: a 3 by 3 square with the centre framed (you) and the one cell of the eight in the nearest room's direction filled | `no-room`, `no-room-again` | Nowhere |

## The language of controls

- **A button is a ruled box whose foot is a double rule:** a 2 px frame, and a second 2 px rule 2 above the bottom edge, the way a ledger marks a total. Close, Try again, Open settings, Use it here, Another nickname and "14 new messages" all take this form. So do the name button and the members control on the plate, framed in the plate's grey. Pressed (`name-open`, `members-open`), the plate control fills with the tile's grey and its frame turns to the plate's ink.
- **A solid button is a square slab with the same double foot inside it:** Send and Continue.
  - **Ready to send:** an ink slab with paper words.
  - **Nothing typed:** a grey slab with a 2 px ink frame and ink words. Its edge is now the ink frame, 16.42 and 13.04 to the page.
  - **Cannot send:** a grey frame with grey words and no foot.
- **A field is a line to write on:** a 2 px ink rule, or a 1 px grey rule when nothing can be written. There are no end ticks, no dashes and no one-sided dashed borders anywhere.
- **No pills, no chips, no corner brackets.** Nothing has a corner radius except the marks' curves.
- **Notices.** Strong ones (moved, merged, joined, new name, a refusal of a name) are one card with a 2 px ink frame just above the composer, closable. Quiet ones (who arrived, who left, alone) and the connection band share one stack at the top of the conversation, the band first, so neither covers the other.
- **The two sheets** drop from under the plate, over the conversation and the composer, on a dimmed page, with a 2 px ink edge and the one allowed shadow. The plate stays in view with the control that opened them.

## The palette: no hue

Every colour has equal red, green and blue. Light is grey paper, black ink and a black plate. In dark the page goes dark and the plate turns over: a light plate with black ink, so the instruments stand apart in both appearances (plate against page 16.42 light, 12.13 dark).

| Token | Light | Dark | Job |
|---|---|---|---|
| `ground` | #efefef | #262626 | the page |
| `ink` | #111111 | #eeeeee | messages, names, marks, frames, rules |
| `pencil` | #575757 | #a8a8a8 | times, hints, notes, the old name, the off controls |
| `faint` | #808080 | #808080 | marks of members who are away; used pips. Never text |
| `sheet` | #fafafa | #303030 | cards, sheets, the top stack |
| `quiet` | #b4b4b4 | #4a4a4a | the fill of Send with nothing typed |
| `rule` | #c8c8c8 | #444444 | separators: the composer's top rule, minute rules, list rules |
| `plate` | #111111 | #e6e6e6 | the plate |
| `plate-ink` | #f0f0f0 | #111111 | everything on the plate |
| `plate-pencil` | #9c9c9c | #555555 | the away count, the age, hollow strokes, the plate controls' frames, instruments at rest |
| `tile` | #2c2c2c | #d0d0d0 | a pressed plate control |

Measured (WCAG ratio), every pair that carries text or meaning:

| Pair | Carries | Light | Dark |
|---|---|---|---|
| ink on ground | text; marks; button frames; field rule; quiet Send's edge | 16.42 | 13.04 |
| pencil on ground | text; off Send and off field | 6.28 | 6.36 |
| ink on sheet | text in cards and sheets | 18.09 | 11.38 |
| pencil on sheet | notes, old name | 6.92 | 5.55 |
| faint on ground | away marks (mark) | 3.43 | 3.83 |
| faint on sheet | away marks in the list, used pips (mark) | 3.78 | **3.34** |
| ground on ink | Send, "14 new messages", the opened-elsewhere band, the stamp | 16.42 | 13.04 |
| ink on quiet | the quiet Send's word | 9.11 | 7.64 |
| plate-ink on plate | everything on the plate | 16.57 | 15.13 |
| plate-pencil on plate | away count and age (text); hollow strokes; frames | 6.88 | 5.97 |
| plate on plate-ink | the filled nameplate; the stamp on the plate | 16.57 | 15.13 |
| plate-ink on tile | a pressed control's words | 12.25 | 10.83 |
| plate-pencil on tile | the away count on a pressed control | 5.09 | **4.83** |

A script went through all 1,413 pieces of text in each appearance. The lowest is "35 away" on the pressed members control: 5.09 in light, 4.83 in dark.

## The typeface

**Barlow Condensed SemiBold**, by Jeremy Tribby and the Barlow Project. It is under the SIL Open Font License 1.1 and came as a single file from `https://raw.githubusercontent.com/google/fonts/main/ofl/barlowcondensed/BarlowCondensed-SemiBold.ttf`, with its licence beside it. Both are kept in `font\`, and the face is embedded in `direction.css` as "Ledger Instruments". It is drawn after California's road and transit signs, which are made to be read at a glance, and it is condensed, so the counts, the nameplate, the age and the reach fit the plate. It sets only the instruments. Messages, names and every sentence are in the phone's reading face, with messages at 16 px on 22.

## Members' marks

There are twenty silhouettes, all built from boxes, radii, borders and turns, in this order:

disc, checker (two squares corner to corner), diamond, arch, washer (a square with a round hole), bow, twin (two discs side by side), leaf, trapezoid, a disc with a diamond hole, a square half cut on the diagonal, three pips, dome, stack (two discs one above the other), a square with a bite, kite, parallelogram, wedge, two small diamonds, lozenge.

- **How a mark is chosen.** A member's mark is number `cue % 20`, so none repeats in a room of 20 or fewer. The cue numbers in the corrected scenes reach 18.
- **Kept out of the set.** None is a control's sign or a letter. Taken out after the critique: two bars (pause), hollow square (checkbox), three bars (menu), plus, slash, T, L, the hollow ring, the half-filled disc (it reads as a light and dark switch), the hexagon and the quarter disc.
- **How alike they are**, measured on the 16 px marks as drawn (rendered at 1.5 pixel ratio, the share of ink not in common: 0 the same, 1 nothing shared):
  - disc and diamond, 0.21, the closest pair;
  - trapezoid and dome, 0.24;
  - disc and bite, 0.26;
  - washer and diagonal square, 0.27;
  - every other pair 0.28 or more.

  The critique's closest pair was 0.18.
- **The reader's own mark** is stamped: the shape cut in paper out of a solid tile. In 13 scenes that is the twin discs. Away members' marks are drawn in `faint`.
- **The picture:** `pictures\marks.png`, the twenty at 16 px and three times that.

## The transcript

One column, as the owner chose. Every line starts at one edge with its mark, and consecutive lines from one person share one name. A time shows on the name line after a gap of five minutes or more. In a room of 50 or more it goes dense: the name sits inline before the text, and a grey rule with the minute marks each new minute. The reader's own lines carry the stamp and the model's "(you)", with the text one weight heavier. States sit under the line in glyph and words, with "Try again" on the line.

## Rules for a long name and a narrow phone (item 6 and 7)

- **The plate never has a fixed height.** Its rows are at least 48 tall and grow with what they hold.
- **The reader's name wraps.** The sentence breaks at word ends, and a single word longer than the line breaks inside itself. The name button takes all the width the nameplate leaves.
- **The reach sentence** sits in a column at most 120 wide, so it always breaks into two lines ("Reaches about 150 m" / "from you"), whatever is beside it.
- **What gives way first.** The members control sheds before the name does:
  - its tally caps at three fives and one five of away;
  - the three marks are dropped on a phone under 360 wide;
  - with the keyboard open and a sentence over 36 characters, its tally is dropped and only the words stay.
- **Under 360 wide** the scale bar's cells are 3 wide, not 6.
- **Tried through `render`:**

  | Case | Plate bottom | Conversation | Notes |
  |---|---|---|---|
  | The 40-character name as the reader's own, keyboard open, 412 wide | 117 | 436 | The name takes three lines; nothing overlaps or hangs |
  | The same name in the room of 200 | 175 | 652 | |
  | The room of 200 at 320 wide with the long name | 213 | 614 | |
  | 320 wide with the keyboard open | 98 | 447 | |

  No case had a control under 48 or two controls nearer than 8, and nothing hung outside its parent.

## Sizes of everything pressed (measured by script in every frame, both appearances)

| Control | Size |
|---|---|
| Send | 76 × 48 |
| Continue | 384 × 48 |
| Members control | 65 to 220 × 49 to 50 |
| Name button | 260 to 309 × 48 to 50 |
| Close | 76 × 48 |
| Try again | 106 × 48 |
| Open settings | 140 × 48 |
| Use it here | 116 × 48 |
| 14 new messages | 185 × 48 |
| Another nickname | 222 × 48 |

None is under 48. The nearest two are 8.2 apart: the members control and the name button, one above the other.

## Heights

| Scene | What stays at the top (with the 40 inset) | Conversation | Messages wholly in view |
|---|---|---|---|
| busy-twelve | 154 | 673 | 11 |
| two-hundred | 156 | 671 | 21 |
| keyboard-open | 98 | 455 | 8 |
| moved-typing | 98 | 455 | (no messages) |
| no-room, before-location | 108 | 719 | |

This round's plate is 20 taller than the first (154 against 134). That pays for the count leading, the nameplate getting its own place, and every control being a whole button. It is still under round 1's 169. With the keyboard open the conversation keeps 455, round 1's best and the floor.

## Checks run

- `data-ready` is true, `data-error` empty and `data-check` 0 in light and dark, with hash 7a178387.
- A script ran over every frame in both appearances:
  - no button is under 48 × 48, and none is nearer than 8 to another;
  - no text element is wider than its box, and nothing is outside the frame;
  - nothing hangs past its parent, apart from inline text and a mark's own clipped parts;
  - every computed colour (text, fill and four borders) has equal red, green and blue.
- I looked at every frame in both appearances.
- I ran the stress cases above through `render`, as well as five ages of the room of 200 (`pictures\ages.png`, light above and dark below: 20 minutes, 2 hours, 8 hours 30, 72 hours 35, 240 hours), and the connection band together with the arrivals strip, which now stack.
- Pictures: `pictures\sheet-light.png`, `pictures\sheet-dark.png`, `pictures\marks.png`, `pictures\ages.png`.

## What the app does not hold today, drawn here (by name in `notHeldToday`)

- `roomAge`: the nameplate's standing and the age words.
- `cueNumber`: every member's mark, and the three in the members control.
- `changesLeft`: the pips.
- `nearestGroup`: the nearest-room block.
- `previousRoom`: the struck old name with its mark (`moved`, `moved-typing`, `no-room-again`).
- `newBelow`: "14 new messages".
- `retry`: Try again.
- `beforeLocation`, `openSettings`, `useHere`.
- **Not drawn:**
  - `arrivalsAsLines`: arrivals are a notice for the change only.
  - `ownLineTime`, `lengthLeft`, `reachedHowMany`, `whichRoomMerged`, `aboutToMove`, `whoseNameChanged`.
  - `lookingOrReporting`: `finding-position` and `finding-room` differ by the connection state, which the model holds.

## Words of my own on screen: one request

- **"Room"**, before the birth minute on the nameplate ("Room 16:02"). The app has no word for the moment a room began, except inside its long sentence ("since 16:02"). Without a word the tiles read as a clock that is wrong (critique item 3); with "Room" the minute reads as the room's name, which is the idea. If the lead prefers a word for "began", "since" would also work; "Room" is my recommendation, because it makes the minute a name and not a time.
- **Everything else is the model's:** the sentences, names, numbers, `ageText`, `distanceText`, the labels with "(you)" and "(away)", and the two words of a name (`nameParts`) set on two lines in the name sheet.

## Choices a reader should know

- **Offline:** the model lets Send be pressed, but the structure says Send must not look as if it works there. So Send is drawn off and the field stays writable. The report's "did not answer" sentence is left out in `offline`, where the connection's sentence says it.
- **The no-message line:** permission refused and no position leave `model.say.noRoomState` out, as the lead allows.
- **The members control** now shows three members' marks beside the tally and the counts, as the settled layout asks (item 10).
- **The refused message** (619 characters) is cut after three lines at its end.
- **The nearest room** shows its people as four strokes and "4". The sentence does not say this. What the block may give away is the owner's open question.
- **Close on both sheets** is at the top right; Android's back also closes them.

## The self-test (busiest `busy-twelve`, emptiest `before-location`)

1. **Could it belong to fifty other apps?**
   - Busy: no. A tally where avatars would be, a nameplate called by a minute and a ruled double foot on every button belong to this app. The transcript below is ordinary on purpose.
   - Empty: the plate at rest (empty slots, empty cells) is this app's, but it is sparse, and a stranger could read it as a ruler.
2. **Anything the tool gives first?** The reading face is the system's, on purpose. There is one shadow, the one the rules allow, and no icon set, no emoji and no radius. No.
3. **More than a sentence for the idea?** No: the room read off a plate of instruments, led by its count. It still holds four gauges (tally, nameplate, scale bar and the age words), against five before.
4. **Does grouping need cards?** No.
5. **A listed opposite taken?** Less than before, not nothing. The corner brackets and the dashed boxes are gone. The double foot comes from bookkeeping, not from a style menu, and the dark plate turned over is not "near-black with an accent". But square corners and ruled lines still sit near the "hairlines and no corners" cluster; the rules are 2 px, never hairlines.
6. **Messages hard to read?** No: 16 px on 22 in the system face, 16.42 and 13.04 to 1.
7. **Must anything be told?**
   - The count names itself ("11 here"), the name is a sentence, and Send, Close and the rest are labelled boxes.
   - The nameplate needs "Room" to read as a name (the request above).
   - The tally's two cuts mean "more than shown", which the count beside them says.
8. **Movement?** None.
9. **Does a playful touch punish absence?** No. The standing rewards a room's age, never a person's.
10. **Unhappy states neglected?** Each state before a room has its own picture. The plate at rest is now drawn whole, not dashed; it is still the quietest page.

## After the critique

Each must-fix item, and what I did.

1. **The reader's mark was a pause sign, and others read as controls or letters.** *Cured.* The set was redrawn: twenty silhouettes, none a control's sign or a letter (the removed ones are listed under the marks). The reader's mark is now stamped, cut out of a solid tile, so it reads as a badge and not a button.
2. **Two members shared a mark in a room of 17, and the closest pair was 0.18.** *Cured.* There are now 20 marks (cues reach 18), so none repeats in a room of 20 or fewer. The scenes were corrected too, so `merged-in` no longer runs past its size. The closest pair is now 0.21 (disc and diamond); the square, the three bars and the quarter disc are gone.
3. **The tiles read as a clock that is wrong.** *Cured, with one request.* The flap tiles are gone. The birth minute sits on a nameplate after the word "Room" (requested above), smaller than the count and below it. In the keyboard row the nameplate is dropped, so no minute stands alone.
4. **Send with nothing typed was 1.46 to 1 against the page.** *Cured.* It has a 2 px ink frame, 16.42 light and 13.04 dark. Its word is 9.11 and 7.64 on its fill.
5. **Leftovers on the empty plate.** *Cured.* The lone hollow rung and the lone tick are gone, and so are the rungs. With no reach (`left-alone`) nothing is drawn. With no room the plate shows whole instruments at rest.
6. **A long name as the reader's own broke the top bar.** *Cured, by rule.* The plate grows, the name wraps and breaks inside a long word, and the members control gives way first. The busy room with the long own name: plate bottom 156. Keyboard: 117, with the conversation at 436 of 615, nothing overlapping. `long-names` now gives the reader that name, and the scene draws cleanly.
7. **The facts line had nothing to spare.** *Cured, by rule.*
   - The reach sentence always breaks into two lines in a 120 column.
   - The bar's tally is capped.
   - Marks are shed under 360 wide.
   - The scale bar halves its cells under 360 wide.

   At 320 wide, the room of 200 with the long own name draws with nothing outside its parent.
8. **Four things hung outside their parent.** *Cured.* The plaque is gone. The crosshair is drawn at its real size in an 88 box. The tally's cross bar fits its gate, which now has 2 px of padding each side. The scale bar's cuts sit inside a padded break. A script over every frame in both appearances finds nothing past its parent.
9. **Two notices could want the same place.** *Cured.* The connection band and the quiet notices share one stack at the top of the conversation, the band first. Tried through `render` with the band and arrivals together.
10. **The members control showed no members' marks.** *Cured.* It shows the first three members who are here (not the reader), at 14 px, beside the tally and the counts. They are shed only under 360 wide.

**The three weaknesses the lead named:**

- **The hierarchy was upside down.** The count now leads: the first thing in the plate, top left, is the members control, with the tally and "11 here" at 20 px. The nameplate's minute is 21 px but sits second, smaller in area, under the count.
- **The pages with no room looked like a wireframe.** There are no dashed boxes left anywhere. The plate at rest is the same instruments drawn whole and larger: the tally's line with five empty slots, and the scale bar's empty cells. No name row is drawn, because there is no name yet. The page pictures are the large rest tally (nobody near), the same with one hollow stroke in its first slot (finding the room), and crosshairs short, broken or struck.

  It is less of a wireframe; it is still the sparest page, and I would not call it finished.
- **An old room barely looked worth more.** The nameplate's standing has five steps up to a week and beyond. The room of 8 h 30 shows a filled plate, white on black in light and black on light grey in dark, the plate turned over, which no younger room in the scenes has. Past a day an outer frame is added, and past a week a second. Picture: `pictures\ages.png`.

**Also from the report:**

- The corner-tick buttons are replaced by the ruled box with a double foot. "Open settings" is now a 140 × 48 framed box, the heaviest thing on its page after the sentence.
- The split line through the digits is gone with the tiles.
- In dark the plate now stands apart from the page: 12.13 to 1, against 1.29.
- The 2 px strike thickness was removed, so struck names use the plain strike-through.

**Left, and why:**

- **The plate is 154 with the inset,** 20 more than before. Leading with the count and giving every control a whole box cost a row's padding. It is under round 1's 169, and with the keyboard open the conversation still keeps 455.
- **The busy room shows 11 whole messages,** against 12 before, for the same reason.
- **A card still covers the newest lines until closed.** That is the settled layout.
- **Marks past 20 repeat.** In the room of 200 each mark is worn by about ten people, and the names tell them apart.
- **The plate at rest** is the weakest page in my own eyes. A further step would need something real to show while nobody is near, which is the owner's open question.
- **Close at the top right of the sheets** stays where people look for it; Android's back also closes them.
- **The members sheet's full tally** is three rows before the list starts. It is the tally's one full-size home, and I kept it.

**Lines of the first notes the critic contradicted, now corrected above:**

- "No two alike in a room of 18 or fewer": now 20, and true.
- The contrast table is now complete, including the away count on a pressed control.
- Quiet Send's edge is now a real edge.
- The checks now include the long own name, a narrow phone and things hanging outside their parent.
- Mark sizes per place are stated.
- Self-test question 7 is answered honestly.
- The dark plate's separation is measured.

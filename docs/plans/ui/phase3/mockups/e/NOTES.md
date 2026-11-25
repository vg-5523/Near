# Direction e, "Lineage"

Drawn 2026-11-14 by the designer of direction E. The owner chose this direction on 2026-11-14.

**Round 3, below, is the design the app is built from,** revised after the round-3 critique and its two re-checks (`..\..\..\round2\critique\e\round3.md`, `round3-recheck.md`, `round3-recheck-2.md`). A builder needs nothing else: every rule and size is written out here. **The Round 2 record after it is history.** Nothing in it is current where Round 3 speaks, and its sizes, colours, the bar of 68 with three marks, "ink only" figures, messages at 15 on 21, the bearing grid, the merge row "62 high" and the courses are all dead. Every choice is the designer's own unless it says otherwise.

Pictures, every one drawn from the current `direction.js` and `direction.css` on data hash **`e6ecb668`** (35 scenes; `data-ready` true, `data-error` empty, `data-check` 0, no red box, in both appearances, on `compare.html?dirs=e&scene=all`). "Retaken" means taken again after the second re-check's fixes:

| Picture | What it shows | Taken |
|---|---|---|
| `pictures\sheet-light.png`, `pictures\sheet-dark.png` | Every scene | Retaken |
| `pictures\marks.png` | Every figure and colour at transcript size, light and dark | Round 3 re-check (figures unchanged since) |
| `pictures\stack-two-ways.png` | **For the owner to choose:** the head's pile drawn two ways (the growing pile, the default, and the exact count) at 9, 25, 99, 100 and 512 messages and scrolled back, enlarged three times, with one line under each row on what scrolling back does | Retaken |
| `pictures\conveyor.png` | The busy room's 25 messages at five reading positions | Retaken |
| `pictures\long.png` | One evening at 30 messages, at 99, at 512 (300 kept, 212 before) and scrolled back to the 329th | Retaken |
| `pictures\shed.png` | The top bar at text 100, 130, 160 and 200 %: the order in which it sheds its parts | Round 3 re-check (bar unchanged since) |
| `pictures\bar-two-ways.png` | The compact bar and the bar with the reach row, over the busy room, the room of 200 and the keyboard open, with the messages each shows | Retaken |
| `pictures\draft.png` | A draft of one, three and many lines | Round 3 re-check (composer unchanged since) |
| `pictures\ages.png` | The age gauge at nine ages, light and dark | Retaken |

# Round 3

## What the owner asked, and where it is answered

The owner, 2026-11-14: "Messages in the transcript could be a little bigger… I like the tetris-like block concept… The more messages in a convo, the larger the stack. scrolling back through the transcript will appear to unstack the blocks. The line the left side is almost like a conveyer belt tied to the convo's scroll position… it's hard to quickly tell who's who… add some color to the block icons… rooms and users to use different naming schemes." Rooms are now named by call sign, the owner's scheme: one of ten words (Alfa, Bravo, Delta, Echo, Foxtrot, Golf, Kilo, Tango, Uniform, X-ray) and a number from 1 to 99 other than 69 and 88, such as "Kilo 7" or "Uniform 40", the widest.

| Ask | Section |
|---|---|
| Bigger messages | Type |
| Who is who, with colour | Figures |
| The stack and the conveyor | The head: age and pile |
| A room's name | The top bar |
| A merge that joins | Merges |
| The first screens | Before a room |

## The idea, in one sentence

The room is a line: one brass line runs from the room's head at the top left (its age in metal, over its conversation counted in blocks) down the conversation's edge and turns into the line you write on; people are block figures in ink with a footing in one of three dark colours.

## Tokens

| Token | Light | Dark | Job |
|---|---|---|---|
| `paper` | `#F6F6F6` | `#171717` | Ground |
| `raised` | `#FFFFFF` | `#222222` | Cards, sheets, keys, strips |
| `ink` | `#151515` | `#EBEBEB` | Text, figures, controls, the reader's own bricks and knot |
| `grey` | `#5C5C5C` | `#A6A6A6` | Secondary text, quiet Send, away, the pile's courses, a dropped message's outline, slab and hundred outlines |
| `faint` | `#8A8A8A` | `#747474` | Ticks, dotted thread, the former room's line, off outlines |
| `rule` | `#DCDCDC` | `#2C2C2C` | Separators (carry no meaning) |
| `line` (brass) | `#8A6514` | `#D2A64E` | The room's own: its line, gauge, age, name (struck or not) |
| `p0` teal | `#2D9D81` | `#32957D` | Figure colour for cue mod 3 = 0 (lightest) |
| `p1` crimson | `#B33456` | `#C3385D` | cue mod 3 = 1 (darkest) |
| `p2` blue | `#3C78C7` | `#447AC1` | cue mod 3 = 2 (between) |
| `dim` | ink at 42 % | black at 60 % | Behind sheets |

**Contrast of the figure colours** (WCAG ratio, computed):

| | Paper | Raised | Ink beside it |
|---|---|---|---|
| teal, light | **3.11** | 3.36 | 5.44 |
| crimson, light | 5.49 | 5.93 | **3.08** |
| blue, light | 4.13 | 4.46 | 4.09 |
| teal, dark | 4.89 | 4.34 | **3.07** |
| crimson, dark | 3.45 | **3.06** | 4.36 |
| blue, dark | 4.10 | 3.64 | 3.67 |

Every pair is at 3 to 1 or more. **Four** pass by less than 0.12 (in bold): teal on paper in light, crimson against ink in light, teal against ink in dark (3.07) and crimson on raised in dark (3.06, the lowest). That is the price of spreading the three apart in lightness.

**Lightness.** Crimson darkest, blue between, teal lightest: 1.76 to 1 from darkest to lightest in light (1.33 between neighbours), 1.41 in dark (1.18). With colour removed they are three greys in light and nearly three in dark.

**Colour blindness, measured one way** (the earlier critic's): the Machado (2009) model of each kind, then the CIEDE2000 difference between the two colours as seen. Above about 10 two patches are easy to tell apart; under 5 they are hard. The round-3 notes gave figures in another unit; these replace them.

| Pair | Ordinary, light / dark | Missing red cones | Missing green cones | Missing blue cones (rare) |
|---|---|---|---|---|
| crimson / brass | 38.9 / 46.9 | 26.7 / 38.6 | **12.9 / 23.3** (round 3: 5.9 / 20.6) | 13.5 / 25.5 |
| teal / brass | 36.7 / 36.0 | 24.1 / 19.9 | 23.1 / 27.2 | 48.0 / 48.3 |
| blue / brass | 48.6 / 51.1 | 52.2 / 52.0 | 52.4 / 56.0 | 52.7 / 45.6 |
| teal / crimson | 65.0 / 63.1 | 27.2 / 21.4 | 14.0 / 11.9 | 64.7 / 63.7 |
| blue / crimson | 40.0 / 40.3 | 26.4 / 24.4 | 38.6 / 38.4 | 66.4 / 67.3 |
| teal / blue | 35.8 / 32.9 | 34.1 / 31.1 | 28.3 / 25.1 | 10.6 / 8.5 |
| teal / grey text | 30.4 / 25.3 | 23.4 / 11.4 | 17.4 / 12.2 | 30.6 / 25.4 |
| crimson / grey | 25.6 / 33.0 | **3.5** / 28.7 (round 3: 10.0 in light) | 13.4 / 20.5 | 27.3 / 34.4 |
| ink / grey | 23.1 / 17.1 | 23.1 / 17.1 | 23.1 / 17.1 | 23.1 / 17.1 |

**Pairs told apart by shape, not colour.** Three pairs are weak for one kind of colour blindness: crimson against grey for people missing red cones in light (**3.5**, the weakest), teal against blue for people missing blue cones (10.6 / 8.5), and teal against crimson for people missing green cones (14.0 / 11.9, about 5 lower than before the crimson moved). Each was checked against every place the two colours meet, and none of them is the only difference between two things a person must tell apart:
- **Crimson against grey** meets only in the pile and in figures.
  - In the pile, crimson is a filled 4 × 4 brick. Grey is a course (a bar 2 high from the pile's left edge), a dropped message's empty outline, or the exact count's outlined slab (4 × 7) and bar (14 × 3). Filled square against bar or outline every time.
  - In figures, a faint figure (an old name, struck) is grey in every square; a live one is ink in at least half its squares (ink against grey: 23.1 / 17.1 for every kind), beside its colour.
- **Teal against blue, and teal against crimson,** meet only between people: two figures' footings and two senders' bricks. Two people are told apart by their figures' shapes (no two alike in a room of 22 or fewer), never by colour; the colour is a second hint. A brick's colour is the sender's cue mod 3, so three in ten senders already share any one colour: a brick never says who, only that it was someone else (the reader's own are ink).
- **Crimson against brass** is above 12 for every kind, and shape still separates it (above).

**What changed and why.**
- The crimson moved from hue 352 to 344 (from `#BB2C3F` to `#B33456`), at the same lightness. That was the hue that kept the smallest of its gaps, to the brass and to each of the other two colours, largest under both common kinds (11.9 at worst).
- Crimson against brass for people missing green cones is now **12.9** in light (was 5.9) and 23.3 in dark.
- **Beyond colour, shape tells the two apart:** crimson is only ever a figure's footing square or a 4 × 4 brick beside the line; brass is only the line itself, the gauge's wide bars across it and the room's name. They never take the same shape or the same place, so a reader who cannot tell the two hues apart still tells a person from the room.
- The teal is the colour brass turns as it weathers (verdigris); crimson and blue are two old pigments that sit with brass and true greys. None is indigo or violet. Brass is never a person's.

## Type

Overpass (SIL OFL 1.1, variable, in `font\`) for facts, names and controls; the system face for what people write.

| Use | Face | Size / line | Weight |
|---|---|---|---|
| Message text | system | 16 / 22 | 400 |
| Message text, room over 30 | system | 15 / 20 | 400 |
| Name over a message | Overpass | 14 / 19 | 700 (the reader's underlined, 2 px, 3 below) |
| Name set inline, room over 30 | Overpass | 14 / 20 | 700 |
| Time after a gap | Overpass | 12.5 / 19 | 500 |
| Room's name, top bar | Overpass | 16 / 20 | 800, brass |
| Room's age, top bar | Overpass | 13 / 15 | 600, brass |
| Reach row (when shown) | Overpass | 12.5 / 16 | 500, grey |
| "You are … here." in the name key | Overpass | 13.5 / 17 | 400; the name 700 |
| Counts in the members key | Overpass | 13 / 15 | 700 here, 500 away |
| Card sentence | Overpass | 14 / 19 | 500 |
| Arrival, departure, merge rows | Overpass | 13 / 17 | 500, grey |
| Status under one's own message | Overpass | 12.5 / 17 | 500 grey; 700 ink when it failed |
| Buttons | Overpass | 14 to 15 / 18 | 700 |
| First screen, headline | Overpass | 32 / 38 | 700 |
| First screen, sentences | system | 17 / 25 | 400; the last 700 |
| Pages before a room, headline | Overpass | 24 / 30 | 700 |
| Composer draft and hint | system | 16 / 22 | 400 |
| Composer's reason ("You can write when you're in a room.") | Overpass | 13 / 18 | 500, grey |
| "Getting another name…", under the name key (**the smallest text on the page**) | Overpass | 12 / 15 | 500, grey |
| Struck name in a card: person | Overpass | 14 / 18 | 500, grey, struck 2 px |
| Struck name in a card: room | Overpass | 14 / 18 | 700, brass, struck |
| A new name in a card | Overpass | 15 / 18 | 700 (room: 800 brass) |
| Standing strip | Overpass | 13 / 18 | 500; 700 when offline or opened elsewhere |
| Members sheet title | Overpass | 20 / 26 | 700 |
| Members sheet rows (40 high) | Overpass | 15 / 20 | 600; 500 grey when away |
| A sheet's second line | Overpass | 13 / 18 | 500, grey |
| Name sheet sentence | Overpass | 22 / 28 | 400; the name 700 |
| The count on the name sheet | Overpass | 16 / 18 | 700 |
| The name alone in its key (from text scale 1.3) | Overpass | 14 / 17 | 700, up to two lines |
| "No messages yet…" | Overpass | 14 / 20 | 400, grey |
| Pages before a room, the second sentence; the nearest room's sentence | Overpass | 15 / 21 | 500, grey |
| `no-room-again`: the ended room's name, struck | Overpass | 15 / 20 | 700, brass |
| `no-room-again`: the reader's old name, struck | Overpass | 14 / 18 | 600, grey |

Round 3 grew the messages from 15/21 to 16/22, names from 13 to 14, and figures from 20 to 23 (17 to 20 in a room over 30).

## Figures: which shape and which colour a person gets

A figure is a shape of 3 to 6 squares on a 3 × 3 grid whose squares touch side to side, chosen by the member's `cue` number. Port this generator exactly; it fixes which shape each number gets.

1. Number the grid's cells row by row, cell (r, c) = bit r·3 + c. Take every mask from 1 to 511 in ascending order. Keep those with 3 to 6 cells set, all joined side to side.
2. **A mask's class** is the smallest, over its 4 turnings and their mirrors, of the mask moved up and left as far as it goes. A turning maps (r, c) to (c, 2 − r); a mirror maps (r, c) to (r, 2 − c); moving up shifts whole rows while the top row is empty, then whole columns while the left one is.

   There are **22 classes**: 2 of 3 squares, 4 of 4, 8 of 5 and 8 of 6. All 155 masks belong to one of them.
3. **Order within a class:** its masks by how near their squares' average is to the middle cell (|mean r − 1| + |mean c − 1|), then by mask number.
4. **Order of the classes:** sort them by class number, put them in four lists by size, then take the lists in turn: the 1st of size 3, 4, 5, 6, then the 2nd of each, and so on.
5. **The dealing:** first the first mask of every class in that order (22 figures, none alike however turned), then the second mask of every class that has one, then the third, and so on. That gives **155 figures**.
6. **cue → figure:**
   - Figure number `cue mod 155`.
   - When `floor(cue / 155)` is odd (cues 155 to 309), the same shape sits on a full-width bar. With `shrink = round(square / 2) + 1`, every square's top and height are multiplied by `(whole − shrink − 1) / whole`, and the bar is `whole` wide and `shrink − 1` high at `whole − shrink + 1`. At 20 that is squares 6 × 4.5 and a bar 20 × 3 at y 17; at 23, squares 7 × 5.2 and a bar 23 × 4 at y 19.
   - From 310 the dealing repeats.
   - Any room of 22 or fewer has no two members with the same shape at all.
7. **Colour:**
   - Colour number `cue mod 3` (0 teal, 1 crimson, 2 blue).
   - It is worn by the figure's last squares in reading order, never more than half: the last 1 of 3, the last 2 of 4 or 5, the last 3 of 6. The rest are ink.
8. **The reader's own messages:** they carry the reader's figure and colour like anyone's. Their knot on the line and their bricks in the pile are ink.

**Sizes** (square / gap / whole):

| Size | Square | Gap | Whole | Where |
|---|---|---|---|---|
| 14 | 4 | 1 | 14 | Members key, arrival and merge rows, an old name struck |
| 17 | 5 | 1 | 17 | Name key, a new name in a card, the reader in a kept row |
| 20 | 6 | 1 | 20 | Messages in a room over 30, the members sheet |
| 23 | 7 | 1 | 23 | Messages |
| 64 | 20 | 2 | 64 | The name sheet |

- **Away:** the same squares drawn as 1 px outlines (3 px at 64): ink squares outlined in grey, coloured ones in their colour.
- **Faint** (an old name, struck): every square grey.

## The head: age and pile

The head at the top left is two things, one over the other: the room's **age** in brass, in the top bar; and the room's **conversation counted**, a pile hanging from the top of the conversation's gutter just under it. A second pile stands at the line's foot for the messages below the view.

**The age gauge** (in a 40-wide column at the bar's left, the line's centre at x 20; unchanged since round 2):

- **Units, largest first:**

  | Unit | Piece (w × h) | Mark on it |
  |---|---|---|
  | Week | 32 × 10 | A paper stamp 6 × (h − 4), centred, 2 from the top |
  | Day | 20 × 8 | A 1 px paper slot, 3 in from each end and 3 from the top |
  | Six hours | 18 × 6 | |
  | Hour | 14 × 5 | |
  | Ten minutes | 8 × 2 | |
- **Pieces:** the room has one piece of every unit it has reached, the largest first, under a cap. Each piece is centred on the line, the first at y 9, each followed by a 2 gap.
- **The cap:** 3 high at y 4, as wide as the largest piece plus 4 (12 under ten minutes).
- **The count within the largest unit:** small 3 × 3 squares starting 3 below the last piece, `min(6, count − 1)` of them, alternating left (x 13) and right (x 23) of the line, rows 5 apart.
- **The line:** 2 wide, from y 4 down.
- **Limits:** the deepest gauge is 64 in the bar of 68. Every piece below y 20 (the keys' top) stays at least 2 px left of the name key.
- **What it shows:** a minute is the cap alone; an hour, a bar and a hairline; a day, an ingot over three smaller pieces; a week, the broad stamped ingot.

**The pile: two ways, for the owner to choose** (`pictures\stack-two-ways.png`; `options.stack` is "grow", the default, or "exact").

**What both share.**
- **Place:** beside the line, at its left: a box 14 wide at x 2 to 16, on a paper backing, so nothing drawn on the line covers it. The head's pile hangs from the top of the conversation's gutter; the foot's stands in the overlay's gutter (below). Measured over all 35 scenes, both ways and both appearances (140 frames, 124 piles): no knot or tick meets a pile, and no piece of a pile lies outside its box.
- **Bricks:** one per message, 4 × 4, three to a row, 5 across and 5 down, filled in the sender's colour; the reader's own are ink.
- **A dropped message's brick** (a place the phone no longer holds a message for, so it has no sender): an empty 4 × 4 square outlined 1 px in grey.
- **A brick's place** is fixed by its message's number in the whole conversation, never by its position in the pile, so a brick never moves while it stands.
- **The block of bricks is always its full height** whenever it holds a brick: 3 rows in the growing pile, 4 in the exact count, even when fewer bricks than places are drawn. Every brick, in any place, is inside the box.
- **Inside the box, top to bottom:** 2 of space; then the upper pieces (courses, or bars and slabs); 1 of space if there were any; then the block of bricks; then 1 of space. The block moves down as pieces are added above it.

**The growing pile (the default), in one sentence a person can be told:** the coloured bricks are the nine messages nearest the view, and each grey bar above them holds twice as many messages as the one under it.
- **What it counts:** the whole conversation, the messages the phone keeps plus `messagesDroppedBefore`.
- **Bricks:** the nine messages nearest the view, message k (numbered in the whole conversation from 1) in place (k − 1) mod 9. A new message takes the place of the one nine before it, which joins a course: one brick changes and nothing else moves.
- **Courses:** every message further away lies in a course, a grey bar 2 high, 4 apart, starting at the box's left edge. The first course, nearest the bricks, holds 10 messages and each further one twice as many (10, 20, 40, 80, 160, 320 …). Its length is 14 × (how full it is), rounded, never under 2. The courses stand above the bricks, the largest at the top.
- **So it never gets smaller** when a message arrives: a full course stays full and the newest grows. It is not exact, and is not meant to be read as a count.
- **Its size:** 9 messages, 18 high; 25, 27; 99, 35; 512, 43; at 10,000 messages, 10 courses and about 59. It stays inside its place at every length a room can reach.
- **Its weight:** at most nine bricks (144 px² of colour) and courses of up to 28 px² each. The long room's pile weighs 300 against the old room's brass of 444, so an old room's age stays the heavier thing.

**The exact count:**
- **What it counts:** only the messages the phone keeps (at most 300); `messagesDroppedBefore` is not counted.
- **Pieces:** bricks are the last 1 to 10 messages (message k, numbered among those kept, in place (k − 1) mod 10); slabs, 4 × 7 outlined 1 px in grey, 3 to a row, 5 across and 9 down, the 1 to 10 tens before them; bars, 14 × 3 outlined 1 px in grey, 5 apart, the hundreds before those.
- **Its ceiling:** 300 kept is the most it ever counts: 2 bars, 9 slabs and 10 bricks, **62 high**, weighing **382** against the old room's brass of 444. So it stays in its place and under the old room's brass at every length.
- **What that costs:** a long evening reads the same as 300 messages, however long it really is, and the count is of what this phone holds, not of the room's conversation: a phone that joined late counts less. The growing pile does not have this cost.
- **What it still does at a carry:** at the 11th message of every ten, ten bricks become one slab and a brick, and at the 111th of every hundred ten slabs become a bar. The pile gets smaller there, 30 times in 300 messages. A count to hundreds in a corner cannot avoid that and stay exact.
- At 1.5 times a phone's pixel size a bar 3 high with a 1 px outline reads as nearly solid.

**The head and the foot.**
- **The head** counts from the first message of the conversation (in the growing pile, dropped ones included) to the last in view (`lastKeyInView`, else the newest). Because the growing pile counts dropped messages, a new message arriving while the person reads older ones changes nothing at the head.
- **The head at the oldest kept message:** in the growing pile the nine places nearest the view reach back past what the phone keeps; those are drawn as dropped messages' empty outlines (with the view at the 1st kept of 512, 1 coloured brick and 8 outlines, over 204 messages in courses). The exact count draws only kept messages.
- **The foot** holds the messages below the view, by the same rule as the head and the same way up: courses above, bricks under them. Its bricks are the nine messages nearest the view, that is the first nine below it, each in the place its number in the whole conversation gives ((k − 1) mod 9; (k − 1) mod 10 in the exact count, numbered among those kept). They are **not** renumbered from 1 at the view: the first below the view takes whatever place its own number gives, so a brick never moves as the view moves.
- **A foot of fewer than nine** draws only those bricks, in their own places, and keeps the block's full height.
- **The foot is not a count and does not claim one:** the number of *new* messages is the control's ("6 new messages"), and the foot only shows how much lies below.
- **Scrolling back** a screenful (12 messages in the busy room, 17 in `long-conversation`, 25 in a room over 30) lays as many again below the view.
  - **Growing pile:** under about 100 messages the head comes down as you scroll back, a course going every screenful or two. In a longer conversation the head hardly changes (its top course holds 160 or 320 messages, so a screenful takes a pixel or less off it, and the bricks change colour); the pile at the foot is what moves.
  - **Exact count:** the head comes down step by step, a brick a message, and gets smaller at each carry.

**Weight on the sheet** (brass of the gauge / the head's pile, px²):

| Scene | Brass | Pile |
|---|---|---|
| `old-room` (3 days, 8 messages) | 444 | 128 |
| `two-hundred` (8 h 30, 42) | 260 | 204 |
| `busy-twelve` (38 minutes, 25) | 70 | 180 |
| `evening-ninety-nine` (53 minutes, 99) | 88 | 236 |
| `long-conversation` (3 h 38, 512) | 158 | 300 |

The old quiet room's corner (572) outweighs the long evening's (458) and the busy room's (250).

**What the pictures show** (growing pile):

| Picture or scene | Head | Foot |
|---|---|---|
| `conveyor.png`, reading to message 4 of 25 | 4 bricks | 9 bricks, 2 courses |
| … to message 9 | 9 bricks | 9 bricks, 1 course |
| … to message 14 | 9 bricks, 1 course | 9 bricks, 1 course |
| … to message 19 | 9 bricks, 1 course | 6 bricks |
| … at the newest | 9 bricks, 2 courses | none |
| `long.png`, the evening at 30 | 9 bricks, 2 courses | none |
| `evening-ninety-nine` | 9 bricks, 4 courses | none |
| `long-conversation`, 512 at the newest | 9 bricks, 6 courses | none |
| `long-conversation-older`, 329 up to the view | 9 bricks, 6 courses (the top one short) | 183 below: 9 bricks, 5 courses |

**What moves, and when (for the builder).** Motion answers the person's own scroll or send, or shows where something went. With reduced motion nothing travels: pieces appear and go at once.
- **A message arrives at the newest:** its brick takes its place at the head (120 ms fade); the brick it replaces slides up into the newest course (150 ms). If the message is the reader's own, its brick drops in from the message's knot.
- **A course fills:** it reaches full length, and the next course starts above it at 2 px.
- **Scrolling back past one message:** its brick slides down beside the line, from the head's pile to the foot's (180 ms, ease-out), and the head's place takes back the message nine before from its course. Several at once go as one stream, at most 240 ms in all.
- **Scrolling forward:** the mirror.
- **A message that arrives while the person reads older ones:** it lies below the view, so it joins the foot, and the control says how many are new. The head does not change.
- **The gauge:** moves only when the room reaches a new unit. The new piece slides in under the cap (200 ms), and the cap widens with it.
- The line itself never moves; a silence's dashes travel with their row like everything in the list.

## Silence

- **When:** between two messages more than 90 s apart, and from the last message to the present.
- **How it is drawn:** the line runs dashed, with `min(10, floor(log2(gap / 90)) + 1)` ticks 8 × 2, 5 apart from y 7, beside the line at x line + 4 (x 24 to 32). Above a `joined-older` join the ticks are 5 long (x 24 to 29), so they stop 2 short of the older room's brass at x 31.
- **Its height:** 12 + 5 × ticks. 9 minutes is 27, 30 minutes 37, an hour 42, 8 hours 57; it stops at 62.
- **The present:** the room's start time of day plus its age, taken mod 24 hours.

## The top bar

- **Compact (the default), 68 under the 40 inset, 108 in all:**
  - Row 1 (y 1 to 21): the room's name at the left (brass, 800) and its age at the right end of the row (brass, 600, with the word "old"), never side by side. That keeps "Kilo 7" and "38 minutes old" unmistakably two things: 227 px apart in `busy-twelve`.
  - Row 2 (y 20 to 68): the two keys.
- **With the reach row** (`options.reach`), 84 under the inset: the reach sentence (grey) at y 21 to 37 and the keys at y 36. The room's size is also in the members sheet's header sentence either way.
- **What each costs** (`bar-two-ways.png`, measured):

  | Bar | `busy-twelve` | `two-hundred` | `keyboard-open` |
  |---|---|---|---|
  | Compact | 12 messages, 727 px | 25 messages, 727 px | 8 messages, 451 px |
  | With the reach row | 11, 711 | 24, 711 | 7, 435 |

  **Whether the room's size stays on the first screen is the owner's call.**
- **The keys:**
  - A raised surface outlined 1.5 px in ink, with left and bottom edges at 3 px and the bottom-left corner turned (radius 10): a key with its shadow.
  - The name key is flex 1: the reader's figure (17), then "You are … here." On one line up to 30 characters; from 31 to 34, broken before the name; past that, or from text scale 1.3, the name alone on up to two lines, with the sentence as its spoken label. On a phone the same rule runs by measured width, not by count.
  - The members key: two figures (14) and "11 here / 1 away".
  - Open, a key fills with ink.
- **A room's name never looks like a person's:** brass at 800 at the head of the line, with no figure, wherever it stands; struck, it is still brass. A person's name is ink at 700, beside their figure.

**Text at large sizes: the bar sheds in this order** (drawn in `pictures\shed.png`, by the phone's font scale `s`; `options.textScale` in the mock-up):

| Scale | What changes | Bar under the inset |
|---|---|---|
| 1 | Name and age on one row, two keys | 68 |
| Above 1.15 | The reach row (if on) goes | |
| From 1.3 | The name key shows the name alone (the sentence stays its spoken label); the members key drops its two figures and keeps its words | 85 at 1.3 |
| Above 1.5 | The age takes a row of its own, at the right end under the name | 127 at 1.6 |
| 2 | Every row and key taller; nothing cut | 154 at 2.0 |

At every scale:
- **Heights:** the name row is 20 × s; the age's own row is 16 × s; the keys are 17 × s × 2 + 14, never under 48.
- **The room's name:** cut at its end before the age is cut, and never below its first word.
- **Other parts:**
  - Send widens from 56 to fit its word.
  - The composer grows as for a long draft.
  - The gauge and the pile keep their pixel sizes.
- **Measured in the picture:** no text cut and none outside its key, at 1, 1.3, 1.6 and 2.
- **The first screen:** the promise, "Nobody is shown where you are.", stands in the foot directly over Continue. The headline grows with the text to 40 / 46 and no further, and the words start 112 from the top. At 200 % (every text doubled, the headline held at 40) all four sentences are whole and nothing scrolls: the headline at 152 to 342, the first sentence 370 to 470, the second 484 to 684 with the body ending at 693, the promise 693 to 793 and Continue 811 to 867, of 915.

## Merges

- **`merged-in`** (a room joined yours):
  - After the message `mergeAfterKey`, a short brass stretch with its own cap curves into the line from the right.
  - Beside it is one grey row at the messages' edge: "A room of 5 joined yours." and up to six figures (14) of those who came. The conversation carries on.
- **`joined-older`** (the absorbed side):
  - Above the join, every row draws, on the row itself and over its top padding, the reader's former room's line in grey at x 20 (dashed in silences) and the older room's brass line at x 31. Measured in `joined-older`: from the head's pile to the join, x 20 is grey for its whole length and x 31 brass for its whole length.
  - At the join row, from its very top: the grey line runs to a cap at 14, and the brass curves in (14 wide, 30 high, radius 14, its 2 px right edge at x 31 to 33, in line with the brass above) and carries on at x 20 from 28. Measured: no step sideways at the curve, and the ticks above stop at x 29.
  - The head is the older room's (its name, age and gauge), and the pile counts both conversations.
  - The card: the owner's sentence, then the former room's name struck (brass) beside the new one.
- **`joined-older-renamed`:** the same, and the card's sentence names both of the person's names, so under it there is only the new figure with the new name, once.

## The card, the new-messages control and the foot's pile: the overlay

- **What it is:** one stack over the conversation's foot, never resizing it.
  - A row with the foot's pile (in the 40-wide gutter) and the "new messages" key (8 to its right), when there is one.
  - Under it, the card (8 from the left and right).
  - 8 apart, with 8 above and below.
- **The newest line stays clear:** the list ends in an inset of the stack's measured height (its 8 px padding included), so the newest line is 6 clear of the stack's box and about 14 clear of the first thing drawn in it.
- **A card that arrives while the person reads older messages:** both show, the key above the card, 8 apart (probed).
- **The card itself:**
  - Paper-white ground, outlined 1.5 ink, bottom-right corner turned 16, the room's line running through its left edge.
  - Sentence 14/19, then the swaps (an old name struck beside a new one; a room's in brass), then Close as an L-key 12 from the words.

## Before a room

- **The frame:** the reader's dotted thread from top to bottom, and the state's words at y 168, Overpass 700 24/30.
- **A mark on the thread beside the words:**

  | State | Mark |
  |---|---|
  | Looking | An open square |
  | No position | A break |
  | Refused | A bar across, with Open settings under the words |
  | Nobody near | A hollow knot |
- **The empty head at the top of the thread:** a grey cap and six outlined bricks, where the room's head will be.
- **`before-location`:** the first sentence 32/38. The second given as its three sentences on three knots of the thread; the last, bold, is the promise and stands in the foot directly over Continue, so it is on the screen at any text size. The thread turns into Continue at the foot.
- **The next area over** (`no-room`, `no-room-again`):
  - Only what `nearest` holds: the reader's area as a 20 px ink square inside one grey ring, 56 wide, for the areas next to it.
  - No direction, no count, no brass. Nothing is drawn unless `isNextArea` is true.
- **`no-room-again`:**
  - The ended room's brass stub, capped.
  - Its name struck in brass on its own line.
  - Then the reader's old figure and name on theirs.

## Every press (both sheets)

| Press | Size |
|---|---|
| Send | 56 × 48 |
| Message field | 292 × 50 (grows with a long draft) |
| Your name (key) | 250 to 298 × 48 |
| Members (key) | 66 to 114 × 48 |
| Close | 63 × 48 |
| Try again | 89 × 48 |
| New messages | 160 to 166 × 48 |
| Another nickname | 170 × 48 |
| Use it here | 115 × 48 |
| Open settings | 137 × 48 |
| Continue | 340 × 56 |

In both appearances on both sheets:
- None is under 48 × 48 and no two are closer than 8.
- No text is clipped.
- Nothing hangs outside its parent but the scrolling members list and the refused square's slash, which its own square clips.
- No knot or tick meets a pile, and no piece of a pile is outside its box: 0 in 140 frames (35 scenes, both appearances, both ways).

## The page, part by part

1. **Top bar:** as above.
2. **The conversation:** a bottom-anchored list.
   - Every row has a 40 gutter. The line is 2 px brass at x 20, drawn by each row (dashed in a silence; grey with brass beside it before a join).
   - Then a 32 figure column (28 in a room over 30), then the text to 16 from the right.
   - A message head: 10 above, the name 14/19, then the text. A following message in the same person's run has no head.
   - A time on the first message and after a silence.
   - The reader's own runs carry a knot: 8 × 8 ink, on the line (x 16 to 24), with no rim.
3. **The head's pile:** absolute at the top of the conversation's gutter, 2 from the left, 14 wide (x 2 to 16); the foot's in the overlay's gutter at the same x. Knots (from x 16) and ticks (from x 24; a person's arrival tick from x 16) never reach it.
4. **The overlay:** as above.
5. **Composer:** 56 high, plus the 24 inset (0 with the keyboard).
   - The line turns at the left (radius 14) into the writing line, which runs to 72 from the right.
   - Send is 56 × 48 at the bottom right.
   - A longer draft grows the field upward 22 a line, up to 5 lines, then it scrolls.
6. **Sheets:** from the bottom, the page dimmed behind, top-left corner turned 22, one soft shadow.

## Words of my own

Still only **"old"** after the age.

## Not held by the app today

All of these, beside round 2's list:
- `roomName`.
- The cue numbers.
- The room's age.
- A merge's place in the conversation.
- Each message's place against the view (the app has this from its own list).

## The self-test: `busy-twelve` and `no-position`

1. **Could it be any of fifty apps?**
   - Busy: no. A brass head of metal over a counted pile, block figures with coloured footings, a line that turns into the field.
   - Empty: the thread, its break and the empty head are its own; most of the page is paper.
2. **What the tool gives first?** The greys, and the sheet's soft shadow.
3. **One idea?** Yes: the room is a line with its head.
4. **Does the grouping fall apart without outlines?** No.
5. **Left a cliché by its opposite?**
   - Partly: dark is near-black with a warm accent and three dark people's colours.
   - The left-edge line is still the risk. The merge rows are the most commit-graph-like frames, and they are rare.
6. **Messages hard to read?** No: 16/22 at 16.9 to 1.
7. **Would a person have to be told?** What the metal and the pile mean, at first; everything else, no.
8. **Movement that explains nothing?** None; all of it obeys reduced motion.
9. **Does it punish absence?** No.
10. **Is the empty state less cared for?** It is still the plainest frame.

## Where this could not keep the brief, plainly

- **The growing pile is not a count.** Far back in a long conversation a screenful shortens the head's top course by under a pixel; the change is seen at the foot.
- **Four pass by less than 0.12:** teal on paper in light (3.11), crimson against ink in light (3.08), teal against ink in dark (3.07) and crimson on raised in dark (3.06).
- **The empty head on the pages before a room is the one drawing that counts nothing.** It shows where the head will be; the critic called it decoration, and it may go.
- **Seven text sizes between 12 and 16 remain.**
- Nothing has run on a phone, and no motion has been seen.

## After the round-3 critique

Each must-fix and lesser point, with the number that now holds:

1. **The stack stopped meaning anything at 30. Done then as a place-value count; superseded by the re-check section below.**
2. **The pile hid knots and ticks. Done.** The piles stand left of the line; 0 marks meet a pile.
3. **`joined-older`: brass dashes in the grey line. Done.** Silences above the join now draw the grey line dashed, with the brass beside unbroken.
4. **`old-room`'s last silence at the maximum. Done.** The present is taken mod a day; the last silence is 3 ticks, 27 high.
5. **A room's old name in grey. Done.** Struck room names are brass in every card and in `no-room-again`, where the room and the person are on two lines.
6. **The bar. Done.** Compact by default: 108 in all, giving back 12, 25 and 8 messages. The reach row is one option away (`bar-two-ways.png`).
7. **Call sign beside the age. Done.** The name at the row's left, the age at its right end (227 px apart in the busy room), weights 800 and 600.
8. **Colours without colour vision. Done.** Lightness spread 1.76 to 1 (light) and 1.41 to 1 (dark). Separations as in the Tokens table (CIEDE2000): crimson against brass for people missing green cones is 12.9, was 5.9. Every pair at 3 to 1 or more.
9. **The corner's weight. Done.** Bricks are at most nine and the courses are thin: the old quiet corner 572 against the young busy 250.
10. **The nine squares. Done.** One ring and the reader's square, in grey and ink, drawn only when `isNextArea`.
11. **The renamed card said the names twice. Done.** The sentence, then the new figure and name alone.
12. **A card while reading older hid "new messages". Done.** One overlay stack: both show, 8 apart (probed).
13. **Text at 200 %. Done.** The shedding order has its scales above; on the first screen all four sentences and Continue fit at 2.0 (The top bar, last point).
14. **The notes. Done.** This section; the four contradicted lines are gone with the old Round 3 text.

## After the re-check of round 3

Each point of `round3-recheck.md` and the lead's list, with the number that now holds (hash `e6ecb668`, 35 scenes, both appearances):

- **The stack, two ways: done.** The growing pile is the default, in one sentence: "the coloured bricks are the nine messages nearest the view, and each grey bar above them holds twice as many messages as the one under it". It never shrinks as a message arrives, counts the 212 dropped messages, and sits in its place at every length: 43 high at 512. The exact count is cured as far as it can be, with bricks and slabs from 1 to 10, and (since the second re-check) counts only the 300 messages a phone keeps; it still shrinks 30 times in 300 at a carry, and the notes say so. Picture: `stack-two-ways.png`.
- **`joined-older`: grey and unbroken: done.** The lines are drawn on the row, over its top padding. Measured from the pile to the join: x 20 grey all the way (375 px solid or dashed), x 31 brass all the way.
- **Colour blindness in one unit: done.** CIEDE2000 under the Machado model, as the critic measured. Crimson against brass for people missing green cones is 12.9 in light (was 5.9) after moving the crimson to hue 344. Shape tells the two apart in any case: a 4 × 4 square beside the line against bars across it.
- **The promise at 200 %: done.** It stands in the foot over Continue: 693 to 793 of 915, with Continue at 811 to 867. (The sentences above it were then cut; the second re-check's fix is below.)
- **A knot hiding pieces of the count: done.** The piles stand left of the line: 0 knots or ticks meet a pile in 35 scenes.
- **The foot against the control: done by making the foot not a count.** It shows how much lies below, by the same growing rule, and the control alone counts what is new.
- **An arrival while reading back in a full conversation: done.** Dropped messages are counted, so the head up to the view does not change.
- **The notes: done.**
  - The call-sign example is "Uniform 40", and the scheme is spelled out.
  - The figure on a bar, an away figure's outlines, where the gauge's count squares start, and how the foot is numbered are written down.
  - The type table has the smallest text (12 / 15) and the sheets.
  - The bar's order of shedding is drawn in `shed.png`. The thresholds moved, to 1.3 for the name alone, so the name never spills from its key.
- **`draft.png`: retaken** with the round's colours.

**Not taken:**
- The empty head on the pages before a room still counts nothing; it can go.
- Seven text sizes between 12 and 16 remain.

## After the second re-check

Each point of `round3-recheck-2.md` and the lead's list after it. Neither stack was redesigned (the lead's instruction for this round); the hash is `e6ecb668`, with 35 scenes in both appearances.

1. **Two misdraws: fixed.**
   - **A foot of fewer than nine:** the block keeps its full height. Measured: 16 of 16 cases are in their box, both ways, at least 10 from the composer.
   - **The head at the oldest kept message:** in the growing pile the nine places are drawn, and those the phone has dropped are empty grey outlines. At 1 kept with 212 before, that is 1 brick and 8 outlines.
   - Both rules are under "The head and the foot" and "What both share".
2. **The exact count's ceiling: fixed.** It counts only the messages a phone keeps. At 300 it is 2 bars, 9 slabs and 10 bricks: 62 high, weighing 382 against the old room's 444. The cost is written beside it: a longer evening reads as 300.
3. **The pile's margin: fixed.** The pile is at x 2 to 16, so it no longer starts on the screen's first pixel.
4. **The join's two pixels: fixed.**
   - The ticks above the join stop at x 29, against the brass at 31.
   - The curve's right edge is at 31 to 33, in line with the brass above it.
5. **The first screen at 200 %: fixed by fitting, without scrolling.**
   - The headline is held at 40 / 46, and the words start at 112.
   - All four sentences are whole: the second ends at 684, the body at 693, and Continue sits at 811 to 867 of 915.
6. **Colour pairs: written** under Tokens. Each weak pair (crimson against grey at 3.5, teal against blue, teal against crimson) is listed with where it meets. Nothing a person must tell apart rests on any one of them alone.
7. **The notes: corrected to the drawing.**
   - The foot's numbering, the exact count, the edges, the pile's inner spaces, the course's length and token, and the foot's way up.
   - "6 clear of the stack's box", and the screenful at 12, 17 and 25.
   - "Slides down beside the line".
   - The three dead numbers in "After the round-3 critique", the type table's seven missing rows, and the picture table.
   - Measuring again also changed one number: with the reach row, the room of 200 shows 24 whole messages, not 25.
8. **Pictures: retaken.**
   - `bar-two-ways.png` and `ages.png`.
   - `stack-two-ways.png`, with a seventh cell for the scrolled-back foot. The exact caption now says it counts only the 300 messages a phone keeps, and each row has its line on scrolling back.
   - `conveyor.png`, `long.png` and both sheets, because the pile moved 2 px.

**Checked over every scene:** 140 frames (35 scenes, both appearances, both ways) hold 124 piles. No knot or tick meets a pile, and no piece lies outside its box. `compare.html?dirs=e&scene=all` shows 35 frames in light and in dark, with `data-check` 0, no error and no red box.

# Round 2 (the record: history, not current)


## The idea, in one sentence

The room is a line: one brass-coloured line that starts at the room's age in the top bar, runs down the transcript's edge and turns at the bottom into the line you write on, and whose head, branches, seams, dashes and end cap are the room's real life; it is the only colour on the page.

On the busiest screen (`busy-twelve`): the gauge at top left, the line down the left edge with its dashed silences, and its turn into the composer's underline.

## What is invented, the fact it draws, and its one home

| Thing | The fact | Its home |
|---|---|---|
| **The line** | That a room exists. Brass appears only where there is a room; with no room the same place holds a dotted grey thread. One width (2) for every room | Down the transcript's left edge, x = 20 |
| **The age gauge** | The room's age (`room.ageMs`). Each unit of age the room has reached adds one piece of the line's metal under the birth cap, and a piece never goes: ten minutes a hairline (8 × 2), an hour a bar (14 × 5), six hours a thick bar (18 × 6), a day an ingot (20 × 8, with a struck line), a week a broad stamped ingot (32 × 10, with a square stamp). The largest piece hangs first, so the head widens and deepens as the room ages and only ever grows. How many of the largest unit have passed is told by small 3 × 3 squares beside the line under the pieces (one fewer than the count, up to six). The cap is as broad as the largest piece. Every piece below the controls' top edge stays at least 2 px left of them; the deepest gauge is 64 high in a bar of 68. Beside it, `room.ageText` and the word "old" in the line's colour. Drawn side by side at real size in `pictures\ages.png` | Top bar, left, at the head of the line |
| **The turn** | That what you write goes onto the room: the line turns 90° into the field's underline. Dashed while offline or reconnecting, dotted grey with no room | Composer |
| **Silence to scale** | The time between two messages, from `time`: from 90 s, the line runs dashed with one tick for each doubling (90 s, 3, 6, 12, 24, 48 min, 1.6, 3.2, 6.4, 12.8 h). One scale that only grows, and stops at ten ticks, 62 high. The quiet since the last message, to the present, is drawn the same way (present = `room.beganAt` + `room.ageMs`) | On the line, between messages |
| **The knot** | Which lines are the reader's own: a solid ink square on the line at the head of each of their runs, and their name underlined. Not colour, not side | On the line |
| **The branch** | A room merged in (`change.roomsEndedInto`): a short curve of the other room's line joins this one, beside a quiet grey line at the messages' edge: the merge sentence, then the marks of the people who came (up to six; the sentence carries the count). 62 high however many came. It is a row of the conversation, so it stays when scrolling back | In the transcript, where it happened (`merged-in`) |
| **The seam** | The reader was carried in from another room (`previous`): the old room's grey line stops with a cap, a dashed hop carries the reader onto this line at a knot. While the card is up, the row is only this drawing and the card carries the old name struck beside the new one; once the card is closed, the row carries the names | In the transcript (`moved`, `moved-typing`) |
| **The thread** | The reader joined a room (`joined`): their thread meets the line at a knot, beside their mark and name here | In the transcript (`quiet-two`) |
| **The stub** | A room ended for the reader (`roomEnded`, `previous`): a piece of the room's line with an end cap, and under it the reader's mark and name there | `no-room-again` |
| **Members' marks** | `cue`: a shape of 3 to 6 touching squares on a 3 × 3 grid. Away: the same shape hollow | Beside each name; at full size (64) only in the name sheet |
| **Message state squares** | `status.kind`: hollow = on its way, filled grey = sent, half filled = may not have arrived, crossed = refused, each beside the app's own words | Under the message |
| **The bearing grid** | `nearest.bearing`: a 3 × 3 grid, the centre outlined (you), the one of eight that holds the nearest room filled in the line's colour; beside it `nearest.distanceText` large and `peopleCount` as that many small squares and the number | `no-room`, `no-room-again` |
| **The thread's state mark** | No room: the dotted thread, and at the level of the words a mark for the state: an open square (looking), a break in the thread (no position), a bar across it (refused), a hollow knot (nobody near) | The pages with no room |
| **Name slots** | `another.changesLeft`: three squares, filled for each change left, and the number | Name sheet |

## The layout (the owner's, kept)

- **Top bar**, 68 px under the 40 inset (108 in all; round 1's was 169). Row 1 (y 2 to 20): age with "old", then reach. Row 2 (y 20 to 68, no overlap): the person's own name as the sentence `youAre` with the name bold and their mark: on one line up to 30 characters; from 31 to 34, broken before the name so the name and "here." stay together; past 34 (or past 30 while another name is being asked for), the name alone (the sentence stays its spoken label). Then one control with two members' marks and "11 here / 1 away". Both controls are a raised surface inside the L, so they read as things to press.
- **Transcript**: one column, every message from one left edge, mark (20) and name over the text, one name per run, a time only on the first message and after a silence. In a room of more than 30 the name is set inline before the text with a 17 px mark. Rows that are not messages (arrivals, departures, a merge, the reader's own name in a kept row) start their words at the messages' edge, x 68.
- **Change card**: just above the composer, over the conversation, closable; its left edge sits on the room's line. The list ends in an invisible copy of the card, so the newest line always stays 8 px clear of the card, whatever the card's height (in the app: the card's measured height as the list's bottom inset). A merge is no longer a card: it is a line in the conversation (the owner, 2026-11-14: a merge joins conversations).
- **Standing**: a band under the top bar, over the transcript, only while there is something to say: dashed grey outline and hollow square for "connecting" and the unanswered report; solid outline, bold and half square for offline; inverted ink with a crossed square and "Use it here" for opened elsewhere.

## The language of controls

- **Primary** (Send, Continue, Open settings, Another nickname, Use it here, the new-messages control): a solid ink block with one rounded corner, bottom left (14), the other three square, as the line turns at the composer.
- **Secondary** (Close, Try again, and the two top-bar controls): an L: a 2 px ink left edge and bottom edge meeting in a 10 px curve, the word inside. Close and Try again have no fill; the two top-bar controls have the raised surface (white in light, `#222222` in dark). Open, the top-bar control fills with ink.
- **Off**: a dashed grey outline, grey word.
- **Send**: solid ink with something typed; solid grey with nothing typed (quiet, still solid); dashed and grey when it cannot send, which includes offline and reconnecting (the lead's ruling, 2026-11-14). Ready and quiet differ in tone (2.7 to 1 in light, 2.0 in dark), and in whether the field holds text, not in shape.
- **The field** has no box: the text sits on the room's line. Its pressable area is 292 × 56.
- **Cards and sheets**: square corners but one (the card's bottom right, the sheet's top left), a 1.5 or 2 px ink edge. The sheet has the rules' one allowed shadow and a dimmed page behind it; it stands apart without the shadow.

## Palette (tokens; the designer's, with reasons)

| Token | Light | Dark | Job |
|---|---|---|---|
| `--e-paper` | `#F6F6F6` | `#171717` | Ground |
| `--e-raised` | `#FFFFFF` | `#222222` | Card, sheet, strip |
| `--e-ink` | `#151515` | `#EBEBEB` | Text, marks, controls |
| `--e-grey` | `#5C5C5C` | `#A6A6A6` | Secondary text, quiet Send, away |
| `--e-faint` | `#8A8A8A` | `#747474` | Non-text: ticks, dotted thread, empty grid cells, off outline |
| `--e-rule` | `#DCDCDC` | `#2C2C2C` | Separators only (carry no meaning) |
| `--e-line` | `#8A6514` | `#D2A64E` | The room's line and what belongs to it, only |

**Why**: the brief's colour is one, for one thing. Brass is the colour of what gains value with age, the plaque on an old building; in the gauge it becomes ingots. It is neither indigo nor terracotta nor an acid green, and it is muted enough not to glow on dark. The neutrals are true greys, not cream, so the one colour is the only warmth on the page.

**Measured contrast** (WCAG formula, computed by script; the critic's measurements agree):

| Pair | Light | Dark | Need |
|---|---|---|---|
| ink on paper | 16.90 | 15.04 | 4.5 |
| ink on raised | 18.26 | 13.35 | 4.5 |
| grey on paper (text) | 6.19 | 7.36 | 4.5 |
| grey on raised (text) | 6.69 | 6.54 | 4.5 |
| line on paper (age text, 13 px bold) | **4.92** | 7.94 | 4.5 |
| line on raised (card line) | 5.31 | 7.05 | 3 |
| faint on paper (ticks, thread, grid) | **3.19** | 3.84 | 3 |
| faint on raised | 3.45 | **3.40** | 3 |
| paper on ink (primary labels, danger strip) | 16.90 | 15.04 | 4.5 |
| paper on grey (quiet Send label) | 6.19 | 7.36 | 4.5 |

Only just passing: the age text in light (4.92), and the faint marks (3.19 light, 3.40 dark).

## Typeface

**Overpass** (variable, weights 100 to 900), SIL Open Font License 1.1, by the Overpass Project (Red Hat), file `Overpass[wght].ttf` fetched by a plain request from `github.com/google/fonts`, `ofl/overpass/`; kept with its licence in `font\` and embedded in `direction.css` as a `data:` URL (SHA-256 `970717df…0073`). It is used for the room's facts, names, states, buttons and headings. **Messages stay in the system face** at 15/21 (14/19 in a room of more than 30).

**Why**: Overpass descends from the highway signage face, drawn to be read at a glance from a distance. The bar's facts are read like a sign on a route (how old, how far, how many), and the line is a route. The @font-face cannot be scoped under `.dir-e`, so its family is named `e-overpass`. Android may need the weights as separate files (the critic's doubt, not checked).

## Members' marks

From `cue` alone. Each is a shape of 3 to 6 squares on a 3 × 3 grid whose squares touch side to side, so a mark reads as one piece. Dealt in order: first the **22 shapes that differ however they are moved, turned or mirrored**, taking sizes in turn (3, 4, 5, 6, 3, 4, ...), each placed nearest the grid's middle; then every other placement of them, again taking the shapes in turn: **155 marks**. From 155 the same shapes come again sitting on a bar (310 in all), so the room of 200 has no two alike. Any room of 22 or fewer has no two members with the same shape at all, turned or not. Away is the same shape hollow; a person who left is drawn hollow beside "left". Drawn 14, 17, 20 and 64 px wide; ink only.

**Spotting, not only checking.** In a room of up to 30 the mark is 20 px, a solid block shape at the head of each run, the largest dark thing in the column. In the room of 200 it is 17 px beside a bold name; with 200 people a shape is a check of who it is, and the bold name is what the eye runs down. Without colour that is as far as a mark can go; the direction's colour stays on the line.

## Every press, as drawn (read by script on both sheets)

| Press | Size |
|---|---|
| Send | 56 × 48 |
| Message field | 292 × 56 |
| Your name (top bar) | 253 to 301 × 48 |
| Members (top bar) | 63 to 111 × 48 |
| Close | 63 × 48 |
| Try again | 89 × 48 |
| 14 new messages | 165 × 48 |
| Another nickname | 170 × 48 |
| Use it here | 115 × 48 |
| Open settings | 137 × 48 |
| Continue | 340 × 56 |

None under 48 × 48; no two neighbours closer than 8 in any frame (sheets checked apart from the page beneath them).

## Height

- Busy room (`busy-twelve`): the conversation keeps **727 of 915** px, **12** whole messages.
- Room of 200 (`two-hundred`): **727** px, **27** whole messages.
- Keyboard open (`keyboard-open`): **451 of 615** px, **8** messages, the newest ending 6 px above the composer. This is 4 under round 1's best (455): the cost of giving the top bar's two rows their own space (must-fix 2).
- Top bar: 108 px including the 40 inset.

## Nothing cut, nothing hanging

Read by script on the corrected scenes: no text clipped in any frame of either sheet except the refused, too-long message, cut at three lines with an ellipsis at its end on purpose. The 40-character own name in `long-names` is drawn whole on two lines. Nothing is drawn outside its parent, apart from the members list's rows below the sheet's edge (the list scrolls) and the refused square's slash, which its own square clips.

## Nothing only by colour

The line's colour is never alone: a room is also the solid (not dotted) line; age is also the gauge's pieces and the words; the nearest room's cell is also filled where the others are hollow. Away is hollow and "(away)"; own is a knot and an underline; states are squares filled to how far they got, plus the words; standing is outlined dashed, outlined solid or inverted, plus the words; Send is solid or dashed, and quiet against ready is told by the field holding text.

## What is drawn that the app does not hold today (`notHeldToday`)

`cueNumber` (marks), `roomAge` (gauge, age), `changesLeft` (name sheet), `retry` (Try again), `newBelow` (14 new messages), `arrivalsAsLines` (`people-changed` and `left-alone` show who came and went as quiet lines; the merge row in `merged-in` and the seam and thread rows stay in the conversation), `previousRoom` (seam and stub), `nearestGroup`, `beforeLocation`, `openSettings`, `useHere`. Not drawn: `ownLineTime`, `reachedHowMany`, `lengthLeft`, `whyNotDelivered`, `whichRoomMerged`, `aboutToMove`, `lookingOrReporting`, `whoseNameChanged`.

**Wanted and not in the model at all (requests):**
- **How long an ended room lasted**, for the stub in `no-room-again`; `previous` holds only the id and the name, so the stub has no length.
- **When earlier rooms merged in**, so that a branch scrolled back to stands where it happened for merges before this room state. The scenes hold only the merge at this moment.

## How the absorbed side of a merge would look (not in the scenes yet)

The owner decided today that a merge joins conversations. For a person whose room is the one that ended into an older one: their own line runs down as usual to the moment of the merge, then turns sideways and curves into a second, older brass line that comes in beside it (the mirror of the surviving side's branch). From that row on, the older line is the one in the gutter, and the top bar's gauge becomes the older room's, so the person sees their room's age jump to the older room's: they have joined something with a longer life. The row carries the lead's sentence ("Your room joined an older room") and the marks of the people they now share the room with. Their name stays unless it clashes, in which case the row shows the old name struck beside the new, as the seam does.

## Words of my own on screen

- **"old"**, after `room.ageText` in the top bar ("38 minutes old"), so that it reads as an age and not a journey time. A request, allowed by the lead (2026-11-14, one or two words beside the age). It is the constant `AGE_WORD` in `direction.js`.

Everything else is from `model.say` or `model.sayNew`; numbers stand alone (`String(changesLeft)`, `String(nearest.peopleCount)`).

## The self-test, put to `busy-twelve` and `no-room`

1. **Any of fifty apps?** Busy: no; covered words still leave a brass line with a gauge, turning into the field, and block-shape marks. No-room: weaker; a headline and a bearing grid on a quiet page, with the empty instrument (dashed cap, dotted thread, hollow knot) as its own.
2. **Tool defaults?** No default radius (one corner per control), no icon set, no emoji. The system face for messages is a default, kept on purpose for reading. The sheet's soft shadow is the rules' one.
3. **One idea?** Yes, in one sentence. Three inventions sit on it (the line, the marks, the corner controls), held together by line and square.
4. **Grouping falls apart without outlines?** No.
5. **Left one cliché by its opposite?** Partly, and honestly: dark is near-black with one warm accent, close to "near-black with one acid accent", though the accent is a muted brass that never touches a button. Light is ink, paper and thin strokes with nearly no corners, the neighbour of "hairlines and no corners"; each control keeps one curve for a reason. The left-edge line is near the "coloured stripe down the edge" tell, and with the words covered it can read as a timeline or a commit history; it differs in that it is not on a card, runs through the whole page, and its changes are facts.
6. **Messages in the display face, small or low contrast?** No: system face, 15/21, 16.9:1.
7. **Told how to send, go back or see who is here?** Send is a labelled block; who is here is a labelled count on a raised control; Close is a word. That the name opens a sheet is hinted by its raised surface, not said.
8. **Movement?** None is drawn.
9. **Punishes absence?** No. An old room is shown as something with weight; if a list of oldest rooms comes, the gauge is where pressure would attach.
10. **Empty, failed, offline less cared for?** The pages with no room are still the plainest frames.

## Where the direction could not keep the brief, plainly

- **`finding-position` and `finding-room` differ only in the connection line**; the model cannot tell them apart (`lookingOrReporting`).
- **The pre-room pages stay quiet.** Their state's words and mark sit lower and larger, but most of each page is paper.
- **The room's size is only a sentence**; the direction draws age, quiet and change, not reach.
- **Fixed heights**: at 200 % text the top bar breaks first.
- **The draft's caret** is a still bar; **a pressed look** is not pictured (a primary block lightens; an L fills with ink, as the open top-bar control is drawn).
- **A draft longer than one line** is not drawn: the field would grow upward and the line's turn would stay at its foot.
- Nothing was run on a phone or in the app.

## After the critique

The critic's must-fixes, each with what was done and the number that now holds (measured by script on the corrected scenes, hash `7a178387`, both appearances):

1. **An old room broke its age gauge. Cured.** The rungs are replaced by a gauge in units (ten minutes, hour, six hours, day, week), the largest unit stacked (at most 6) with the next unit as a row of squares. Deepest possible: 63 px in the 68 px bar; the 8 h 30 room draws one thick bar and two squares, 22 px. 1 minute, 1 hour, 7 hours, 26 hours, 3 days and a week each draw differently (seen by probe). Nothing hangs out of the bar.
2. **A control's edge ran through the reach. Cured.** The facts row is y 2 to 20 and the controls y 20 to 68: no overlap. The bar is 68 (108 with the inset).
3. **The long own name was cut. Cured.** A sentence longer than 34 characters gives way to the name alone, which fits on two lines ("Antidisestablishmentarian / Hippopotamus 2"); no clipping found.
4. **Silence had no limit and was out of order. Cured.** One doubling scale from 90 s: 9 min 27 px, 10 min 27, 30 min 37, 1 h 42, 3 h 47, 8 h 57, and 62 from 12.8 h on. It never shrinks as the quiet grows.
5. **The first marks dealt were near twins. Cured.** The 22 truly different shapes come first, sizes in turn; the room of 12 (cues 0 to 11) and the merged room of 17 (cues up to 16) have no two members with the same shape, turned or not.
6. **A card's sentence touched Close. Cured.** 12.0 px in every card.
7. **A card covered the newest message. Cured.** The list ends in an invisible copy of the card; the gap between the newest row and the card is 8.0 px in all six scenes with a card.
8. **The field's box was 34 high. Cured.** 292 × 56.
9. **One mark for two arrivals. Cured.** Every arrival's mark is drawn (up to six; past that the sentence's count stands).

**The three weaknesses the lead would not leave:**
- **"Lineage" over-promised.** The line now keeps the room's life in the conversation itself: a branch row where another room merged in (`merged-in`, with the sentence and the five arrivals' marks; the merge is no longer a card, after the owner's decision that a merge joins conversations), a seam row where the reader was carried in (`moved`, `moved-typing`), a thread row where they joined (`quiet-two`). They are rows of the list, so they stay after the card is closed and when scrolling back. The absorbed side is described above.
- **An old room looked heavier, not more valuable.** The line no longer thickens with age. Age is now metal that changes kind: hairlines, bars, then a day's ingot and a week's stamped ingot, under a cap that widens with the largest unit. A room earns its first ingot after a day. A logo can grow from it: a stamped ingot on a line, or the line's head with its cap.
- **Marks could be checked but not spotted.** Within ink: marks are larger (20 in a normal room, 17 in a dense one) and the 22 distinct shapes come first, so in any room of 22 or fewer no two share a shape. In the room of 200 the shape is a check and the bold name is what the eye runs down; said plainly above.

**Also done:** the two top-bar controls carry a small triangle that says they open something; the pre-room pages have the empty instrument and their state mark at the level of the words; "old" after the age. Send is off while offline and reconnecting, and the writing line goes dashed in both (the lead's ruling).

**Left, and why:** the left-edge line and its commit-history reading (it is the idea; the branch and seam rows, the ingots and the block marks make it read more like a place with a history than a log, but the risk stays); reach is still a sentence (drawing it would add a fourth invention); the pre-room pages are still quiet; ready and quiet Send still differ by tone, not shape (the round-1 rule asks for both to be solid); fixed heights at 200 % text.

**Lines of these notes the critic contradicted, now corrected:** the 40-character name (now drawn whole); "no text clipped" (true again on the corrected data); "29 shapes that differ" (it was 22; the dealing now uses 22); the padding "by the card's height" (now true, by the invisible copy); the gauge's home (now inside the bar at every age); Send's three looks (ready and quiet differ in tone, said so); the field missing from the press table (added); the pictures' hash (now `7a178387`).

## After the re-check

The re-check (`..\..\..\round2\critique\e\recheck.md`) found the nine first must-fixes cured and five new ones. Each, with what was done and the number that now holds (measured by script on both sheets, hash `7a178387`, and by probe):

1. **An older room did not look worth more, and shrank at each change of unit. Cured.** The gauge keeps one piece of every unit already reached, each plainly larger than the last (hairline 8 × 2, bar 14 × 5, thick bar 18 × 6, ingot 20 × 8 with a struck line, broad stamped ingot 32 × 10), largest first under a cap as broad as it; the count within the largest unit is told by small squares. The stack only ever grows. Drawn metal (cap, pieces and squares) at the last minute before each promotion, then at the promotion: 10 minutes 36 → 52 px²; 1 hour 88 → 140; 6 hours 176 → 260; 1 day 278 → 426; 1 week 471 → 782. A day's ingot and a week's now differ in width (20 against 32) and height (8 against 10). The nine ages asked for are drawn side by side at real size, light and dark, in `pictures\ages.png`: 1 minute, 59 minutes, 1 hour, 7 hours, 23 hours, 1 day, 3 days, 1 week, 4 weeks.
2. **The gauge's squares ran into the name control. Cured.** The squares stand in two columns either side of the line (x 13 to 16 and 23 to 26). Probed at every minute to a day and every ten minutes to 8 weeks: no piece within 2 px of the controls below their top edge, none into the age's words, the deepest 64 of 68.
3. **The old name struck beside the new one, twice. Cured.** While the card is up it carries the names and the conversation's row is only the seam drawn on the line; once the card is closed the row carries them.
4. **The merge row had no limit and was louder than a message. Cured.** At most six marks; the sentence in the arrival row's grey 13 at the messages' edge (x 68), the marks after it. 62 high for 5, 17, 40 or 150 arrivals (a message with its name is 51). Every row that is not a message now starts its words at x 68 (64 in the room of 200, where the messages start there too).
5. **"here." alone on a line. Cured.** One line up to 30 characters (`two-hundred` now one line, 17 high); from 31 to 34 broken before the name ("Exuberant Chinchilla", by probe: "You are / Exuberant Chinchilla here."); past 34, the name alone. No orphan in any scene or probe; while another name is asked for, 32 of 46 high.

**The lesser points:**
- **Drop-down selectors.** The triangles are gone. The two top-bar controls are a raised surface inside the L, so they read as things to press and promise no menu.
- **The merge as a version-control graph.** The branch is now a short curve with no start cap, and the row leads with the sentence and the marks of the people who came, in the quiet grey of an arrival: people arriving more than a graph.
- **The dashed box on the pages before a room.** Taken out; those pages keep the dotted thread and the state's own mark beside the words.

**Corrected lines of these notes:** the gauge row, the seam row, the branch row, the top-bar description, the controls' description, the press table (name and members), self-test question 7, and the pre-room line.

# Round 3 critique of direction E, "Lineage"

Written by the round-3 critic (Claude Fable 5.2), 2026-11-14, for the lead. It follows `critique.md`, `measurements.md` and `recheck.md` in this folder, `docs/plans/ui/round2/critique/e/`; paths below are inside it unless they start with a drive letter.

Every number is in `round3-measurements.md`, with how it was taken: on hash `67b9a433`, 32 scenes, both appearances, sound on `sheet.html` and `compare.html`, with the direction's two files as last written at 17:02:44 and unchanged when I finished. I looked at every frame of both sheets. The designer's notes were opened only after my own measurements were written down. Each finding says how I know it:

- **measured:** read by script from the drawn page;
- **probe:** the direction drawn again in my own tab from a scene's model with one fact changed, which changes no file;
- **read:** in `direction.js` or `direction.css`;
- **reasoned:** worked out from values, not seen;
- **judged:** from the pictures.

Judgements and suggested cures are the critic's own; nothing here is a decision.

## The verdict in three lines

1. **Does round 3 do what the owner asked?** Four asks of five, yes: bigger messages, colour in the figures, a room's name, a merge from both sides. The fifth is the owner's own idea, the stack that grows with the conversation and unstacks as a person scrolls back, and it holds only in a short conversation: the stack stops growing at 30 messages and stops altogether at 120. No scene is long enough to show that.
2. **At what cost?** The top bar is 16 taller (124, was 108), and that costs exactly one message on every screen measured. The bigger type costs none in the busy room. The owner had asked for a more compact bar.
3. **Would I show it?** Yes, after the five fixes below. Four are small. The first is the stack's rule, and the stack is what the owner will look at first.

## Must fix before the owner sees it

Each can be cured inside `docs/plans/ui/phase3/mockups/e/`. In order of how much it matters.

1. **The stack stops being the owner's stack at 30 messages** (probe; read). The pile under the bar draws only the newest 30 messages as bricks, and each full 30 before them as a grey bar 2 high, up to three.
   - Its height is the same from 28 to 59 messages (63), and the same at 120 and at 500 (75).
   - In a conversation of 500, nothing at the head changes while a person scrolls back from the newest message to the 120th. The pile at the foot is full after 120. Between those two points neither pile changes size.
   - From 30 on, the bricks are a window that slides: each message that arrives, or passes the bottom of the view, changes the colour of 24 to 26 of the 30 bricks.
   - `busy-twelve` has 25 messages and `two-hundred` 42, so every frame on the sheet sits at or under the point where it stops. The designer's notes say so ("told, not drawn"); the owner is shown the pictures.
   - *One cure:* give the pile units as the age gauge has, each plainly heavier than a full set of the one below, so it never stops growing and scrolling back always takes something off; keep each brick in a fixed place (three to a row by its number in the conversation) so that a new message adds one brick and nothing else changes; and add one long conversation to the designer's own pictures, as `pictures\conveyor.png` does for 25 messages.
   - Pictures: `round3-pictures\probes\pile-3-10-27-30-59-60-120-500-messages-3x.png`, `round3-pictures\probes\long-conversation-and-card-while-reading-older.png` (its first two frames: 500 messages at the newest, and scrolled back 200).

2. **The pile hides the mark that says a message is the reader's own** (measured). The pile lies on a paper ground 24 wide over the gutter, and whatever the conversation draws there is gone.
   - The knot of the reader's own message is hidden whole in `busy-twelve`, `two-hundred`, `members-open`, `merged-in`, `name-asking`, `name-open`, `reconnecting` and `report-unanswered`, in both appearances. In `busy-twelve` the first of the reader's three messages in view has no knot and the other two have.
   - A silence's or an arrival's tick is hidden in seven scenes.
   - In `joined-older` and `joined-older-renamed` it covers the top 23 and 33 pixels of the two rooms' lines.
   - *One cure:* keep the first 75 pixels of the gutter for the pile alone, by drawing a row's knot and ticks on the other side of the pile while the row is beside it; or draw the knot over the pile.
   - Picture: `round3-pictures\close\heads-4x-light-quiet-old-busy.png` (third panel).

3. **`joined-older` and `joined-older-renamed`: the former room's line turns brass six times** (measured; read). Above the join the 10 message rows are drawn right: the reader's former room in grey, the older room's brass line beside it. The 6 silence rows between them are not: each draws brass dashes where the grey line should be, and nothing beside. So the grey line is broken by the other room's colour six times and the line beside it is in ten pieces. The script redraws a row by its gutter element, and a silence row has none. *Cure:* redraw the silence rows too. Picture: `round3-pictures\close\joined-older-gutter-3x-light.png`.

4. **`old-room`: the last silence says half a day and the scene says eight minutes** (measured; read). The room's present is 16:40 and its last message is 16:31:45. The foot of the conversation draws the scale's longest silence, 10 ticks and 62 high, which stands for 12.8 hours or more. The script works out the present as the room's start plus its age in seconds since midnight, with no day. It should be 3 ticks, 27 high. This is the sheet's only old room, and silences already take 266 of its 711 pixels. *Cure:* take the present's time of day from the start and the age together. Picture: the last frame of `round3-pictures\probes\long-conversation-and-card-while-reading-older.png`.

5. **A room's old name is drawn like a person's** (measured; judged). A room's name is brass in the bar and as the new name in a card. Its old name, struck, is grey: in the `moved`, `joined-older` and `joined-older-renamed` cards, and in `no-room-again`, where it stands on one line directly before the person's own old name, also grey, also two capitalised words: "Second Wind", a figure, "Curious Otter". There the room's name is struck and the person's is not, though both are gone. The owner asked for the two kinds of name to be told apart. *Cure:* a room's name in brass wherever it stands, struck or not; in `no-room-again` the person on a line of their own. Picture: `round3-pictures\close\no-room-again-2x-light.png`.

## Each thing the owner said, one by one

| The owner said | Answered | By how much | At what cost |
|---|---|---|---|
| "Messages in the transcript could be a little bigger" | Yes | Words 15 on 21 to 16 on 22 (14 on 19 to 15 on 20 in a room over 30). Names 13 to 14. Figures 20 to 23 wide (17 to 20) | None in the busy room or with the keyboard open; 2 of 27 messages in the room of 200 (probe) |
| "hard to quickly tell who's who… add some color to the block icons… most of their blocks black/white but two or three could take on a dark color that fits" | Yes in a room of a dozen; not in the room of 200 | 1 to 3 of a figure's 3 to 6 squares, in one of three colours by cue number. In `busy-twelve` the five other speakers in view are 2 teal, 2 red, 1 blue | Four hues on the page where there was one; the red is more vivid than the brass in light (chroma 55 against 48) |
| "The more messages in a convo, the larger the stack" | To 30 messages; in three small steps to 120; not after | 9 high at 1 to 3 messages, 57 at 25, 63 from 28 to 59, 75 from 120 on | Must-fix 1 and 2 |
| "scrolling back… will appear to unstack the blocks" | In a short conversation | 25 messages: the head goes 57 to 9 and the foot 0 to 51. 500 messages: no change at the head until 120 from the start | The same |
| "The line… is almost like a conveyer belt tied to the convo's scroll position" | In words, not in the pictures | The frames show bricks at the head and at the foot and nothing on the line between; the travel is in the notes (180 ms a brick, 240 ms a stream) | Not yet seen by anyone |
| "transition room names away from the adjective animal model… different naming schemes" | A place for the name, yes. The scheme is the owner's | Brass, 16, weight 800, first row of the bar. The longest in the scenes fits beside the longest age. Cut with an ellipsis past 212 to 261 wide, the age never cut | 16 of bar; one message on every screen |
| Earlier: the top bar "could definitely be a little more compact" | No: it grew | 108 to 124 with the status inset, 68 to 84 without. Round 1's was 169 | |
| Rooms that merge: everyone keeps the conversation, one line marks the moment, the older room survives | Yes, from both sides | One grey line in the conversation on the surviving side; the same place drawn on the line, and a card, on the absorbed side | Must-fix 3 |

## The rest, most costly first

### 1. The top bar grew, and the name could be had for nothing

- **124 with the inset, 84 without; before 108 and 68** (measured). Three rows now: the name and the age (20), the reach (16), the two controls (48). Round 2 had two.
- **What it costs** (measured, probe). The conversation keeps 711 of 915 (was 727) and 435 of 615 with the keyboard open (was 451; round 1's best was 455). Whole messages in view: 11 in `busy-twelve` (was 12), 24 in `two-hundred` (was 27), 7 in `keyboard-open` (was 8). Drawn again with the 16 pixels given back: 12, 25 and 8. So the name's row costs one message on each of the three, and the bigger type costs the other two in the room of 200 and nothing elsewhere.
- **Could the name be had for less? Yes, for nothing** (measured; judged). The name took the first row and pushed the reach to a row of its own. The reach is already said in the members sheet's header ("In a room of 200 that reaches 1 km or more from you, since 08:10:00."), and the designer's own rule for large text drops the reach row first. Without it the bar is 108 again with the name in it. What is lost is the room's size on the first screen, and that is the owner's to weigh. The three on one line do not fit: 383 in 360 in the busy room.
- **Heavier to the eye as well** (judged). The two controls are closed boxes now, with a 3-pixel left and bottom edge. With three rows of words, two boxes and the gauge, the bar is the densest part of the page.
- The reach sits 1 clear pixel above the name control's edge (measured, pixel by pixel). Not touching; tight.

### 2. Who is who: answered for a dozen, not for 200

- **Distinct figures** (measured). `busy-twelve`: 12 of 12 with colour and 12 of 12 with all colour removed; 4 people wear each colour; no pair one square apart shares a colour. `two-hundred`: 200 of 200 both ways (155 shapes, 45 of them on a bar); 67, 67 and 66 people wear each colour; 209 pairs are one square apart in the same colour.
- **Finding the next message from the same sender** (measured; judged). In `busy-twelve`: yes. Eleven rows, six speakers, five of whom speak more than once; colour takes a person to one or two candidates and a 23-pixel shape does the rest. In `two-hundred`: no, and the scene cannot test it: its 24 rows have 23 speakers, 11 of them blue. There the bold name still does the work, as in round 2.
- **With all colour removed** (measured). The three colours have one lightness (1.00 to 1.18 to 1 between them), so in grey they are one grey. A figure keeps "ink squares on a grey footing" and loses which. Identity then rests on shape alone, as in round 2 but 3 pixels larger.
- **Contrast** (measured). Each colour is 3.83 to 5.99 against its ground and 3.05 to 3.59 against the ink squares of its own figure, in both appearances. The red and the blue against ink in light are 3.05: over the line by 0.05.
- **Colour blindness** (reasoned, by a published model of the three kinds; not seen by a person).
  - The two common kinds, missing red or green cones: the three stay three (differences of 15 to 43 where ordinary vision has 24 to 50). The teal turns grey and sits 7 to 14 from the app's grey text colour.
  - Missing green cones, light appearance: the red turns olive and sits 6 from the brass, the colour that is meant to be only the room's. In dark, 16.
  - The teal and the blue differ mostly in the way every eye is weak at for small patches (5 to 6 apart for people missing blue cones, which is rare). The patches are small: 7 pixels in the conversation, 6 in the dense room, 4 in the members control and beside an arrival. I expect the teal and the blue to be confused at 4 pixels by ordinary eyes.
  - Nothing is told by the colour alone, so none of this fails the brief. It thins the help the colour gives. *One cure:* spread the three in lightness as far as the two 3-to-1 limits allow (by my arithmetic about 1.9 to 1 between the lightest and the darkest in light, 1.5 in dark), and move the teal away from the blue.
- **Do they fit the brass?** (judged). In the conversation, yes: three muted colours of the brass's own lightness, each with a reason that can be said (the notes: verdigris is what brass turns into). In the pile they mass together on the room's line, and that corner is now the loudest thing on the page; the red is the strongest colour in the app. The page no longer has one colour. That is what was asked for.
- **A small inconsistency** (read). The reader's own figure wears its cue's colour (teal for Curious Otter), and the reader's bricks in the pile are ink. Other teal people's bricks are teal.

### 3. The stack and the conveyor

- **What each draws** (read; measured).
  - The gauge, in the bar: the room's age. One brass piece per unit reached, largest first.
  - The pile under the bar: how many messages the reader holds from the first to the last one in view, capped as in must-fix 1; each brick its sender's colour, the reader's in ink, in the order sent.
  - The pile at the foot: the same for the messages below the view.
- **Do they change across the six scenes?** (measured). Yes.

  | Scene | Gauge | Head | Foot |
  |---|---|---|---|
  | `quiet-two`, 20 seconds, 0 messages | cap alone, 12 by 3 | none | none |
  | `busy-twelve`, 38 minutes, 25 | 13 by 13 | 25 bricks, 57 high | none |
  | `busy-twelve-older`, view ends at the 8th of 24 | the same | 8, 21 high | 16, 39 high |
  | `two-hundred`, 8 hours 30, 42 | 22 by 22 | 30, 63 high | none |
  | `reading-older`, view ends at the 27th of 41 | the same | 27, 57 high | 14, 33 high |
  | `old-room`, 3 days 4 hours, 8 | 24 by 38 | 8, 21 high | none |

- **Can a person read anything back?** (judged). From the gauge: which unit the room has reached. From the pile: roughly how much has been said, up to 30, and how much of it was theirs (5 ink bricks of 25 in the busy room). Not who: three colours stand for 12 or 200 people. From the foot: how far below the newest message is. Its count is not the count on the control beside it: 16 bricks beside "3 new messages" in `busy-twelve-older`.
- **The pile is the reader's own count** (read). It counts what is on the reader's screen, and a person sees only what was sent while they were in the room. Two people in one room see different piles under one gauge, and a newcomer to an old, busy room sees none.
- **Does a room's age still read?** (probe; judged). Yes, and better than at the re-check. Over 23 ages from nothing to a year the brass only ever grows, each unit up is 1.5 to 1.7 times the fullest of the unit below, it never meets the name control and never leaves the bar. A minute, an hour, six hours, a day and a week are plainly different at real size. It is the same from seven weeks on. Both must-fixes of `recheck.md` on the gauge are cured. Pictures: `round3-pictures\probes\age-gauge-12-ages-3x.png`, `age-gauge-12-ages-1x.png`.
- **Does an old room look worth more than a young one?** (measured; judged). In the brass, yes: 444 square pixels for the 3-day room against 70 for the 38-minute one. In the corner as a whole, no: the young busy room has 750 of bricks under its 70 and the old quiet one 240 under its 444. The designer means this ("age and talk are told apart") and it reads that way once learned. The eye still goes to the bricks.
- **Does the pile collide?** (measured). With the bar: it starts at the bar's bottom edge, 2 below the name control's stroke. With the first message: it ends 8 left of the first figure, at the same height, made of the same squares; in `left-alone` its three bricks look like a fourth figure. With the gutter's marks: must-fix 2. With a card: see "states nobody drew" below.
- **Is the motion written well enough to build?** (read). Nearly. Each move has a cause, a path and a time, and reduced motion is given: nothing travels, piles change at once. What is missing or wrong:
  - The course: the notes say it forms at the 31st brick from a row of three; the rule and the script make it at the 60th message from thirty.
  - What the other 29 bricks do when the window slides, and what the foot's bricks do when one arrives at its top (as scripted, every one moves a place).
  - Where a message that arrives while the person reads older ones goes.
  - Nothing moves in any picture, so nobody has seen the conveyor.

### 4. A room's name

- **Mistaken for a person's?** (measured; judged). Not in the bar: brass, heaviest type on the page, first row, no figure. Yes where it is old: must-fix 5.
- **Fits?** (measured; probe). "Restless Midnight", the longest in the scenes, fits beside the longest age with 76 to spare. A name of 38 characters is cut with an ellipsis and the age is kept whole. At 320 wide "Restless Midnight" is cut beside "8 hours 30 minutes old" and whole beside "38 minutes old". In a card a long name wraps and the list still clears the card.
- **Text at 200 %** (probe: every text doubled, boxes as drawn; not a phone). No name fits. The first row is 20 high for a line of 40, so the name and the age lose their lower half; "Second Wind" needs 198 wide and has 172. The reach loses its lower half. The name sentence spills out of its control over the row above and below the bar. "Send" needs 70 in 56. On the first screen the third sentence and Continue are off the page. The notes give an order in which the bar sheds things at large text; none of it is drawn and none of it has a number. Picture: `round3-pictures\probes\text-200-percent.png`.
- **A name of another shape** (probe; judged). "the 14:07" and "Kilo 7" fit. Both sit 10 pixels from an age that begins with a number, in the same brass: "Kilo 7  38 minutes old", "the 14:07  38 minutes old". The gap and the weight are all that part them. If the owner's scheme has digits or times in it, the age needs more than a gap from the name. Pictures: `round3-pictures\probes\room-names-other-shapes-bars-2x.png`, `room-names-other-shapes-bars-2x-b.png`.

### 5. A merge, from both sides

- **Against `words.md`** (measured). All three scenes carry the right sentence, whole. `merged-in` has no "arrived" line beside "A room of 5 joined yours."
- **`merged-in`** (judged). One grey line where it happened, five small figures, a short side line curving in. Quiet enough to miss if the person was not looking, which is what the owner decided. The count in the bar changes too. Both of `recheck.md`'s complaints about this row are cured: it is an arrival's grey, at the messages' edge, with at most six figures.
- **`joined-older`** (judged). A person would follow it. Their conversation is still there, its line gone grey as an ended room's is everywhere in this direction; the card says what happened and strikes their room's name beside the new one; the bar now says the older room's name and age. Two things blur it: must-fix 3, and the pile sitting on the top of both lines.
- **`joined-older-renamed`: said twice** (measured). The card gives the person's old and new names in its sentence and again in the pair under it, 40 pixels apart. In `moved` the pair stands in for the sentence about the name; here it repeats it. The pair's own news is the two figures. *One cure:* here, the new figure and name alone under the sentence.
- **After Close** (read). The line in the conversation takes the sentence. The former room's name is then nowhere.
- **The pile counts both rooms' messages** under the older room's name and age (read). The notes say so and give the reason.

### 6. The screens before a room

- **Do they do their job?** (judged). Yes, and `before-location` is now the best of them: one sentence at 32, three short sentences on the thread with the promise in bold, and the thread turning into Continue at the thumb. The other five say one thing at 24 bold at a fixed height with one mark on the thread that differs by state. They are no longer one line at the top of a blank page. They are still bare for about 380 to 540 pixels under the words (read off the pictures).
- `finding-position` and `finding-room` differ by one small square and four words (measured). The model cannot tell them apart; a fault of the scaffold, as before.
- **Decoration, by the round-2 brief's test** (read; judged).
  - The empty head, a grey cap over six outlined bricks: the same on six scenes. It draws "no room", which the dotted thread already says, and its six counts nothing. About 18 by 14 at the faintest grey; at real size it reads as a smudge. It is decoration, with one use: it shows where the stack will be.
  - The three squares beside the first screen's sentences are bullets. In a room the same square means "this message is yours".
  - The nine squares: next point.
- **The nine squares claim more than the sentence** (read; judged). The sentence: one nearest room, in the next area over, a few kilometres off. The picture: the reader's square in ink and eight squares around it in brass. Brass means "a room" everywhere else in the app, so it reads as rooms on every side, or eight of them. It also says the areas are squares, that there are eight, and that the reader stands in the middle of theirs; the sentence says none of it. And the function that draws it takes nothing from the model: it would draw the same if the nearest room were not in the next area, or there were three. It gives no direction away, which is right. *One cure:* one ring round the reader's square, not eight cells, and not in the room's colour until there is a room. Picture: `round3-pictures\close\before-room-3x-light.png`.

### 7. What broke

Nothing that passed in `recheck.md` fails on the first brief's measurements (measured, both appearances): 129 things to press, none under 48 by 48 or closer than 8; 829 pieces of text in view, none failing, lowest 4.92 in light and 6.54 in dark; marks lowest 3.19 and 3.83; nothing cut but the refused message, on purpose; nothing outside its parent but the scrolling lists; `long-names` whole in the bar and in the conversation; one word of the designer's own, "old". All five of `recheck.md`'s must-fixes are cured, and every row of the conversation now starts at one edge.

Worse than at the re-check:

- The conversation's height and the messages in view: section 1.
- Seven type sizes between 12 and 16 (12, 12.5, 13, 13.5, 14, 15, 16) where there were five between 12 and 15; 37 combinations of size, line height and weight on the sheet (33 before).
- New this round and faulty: must-fixes 1 to 5.

### 8. The notes: could a builder build from "Round 3" alone?

No, and its own last line says so: "Every number on the figures: `direction.js`… the pile… the gauge." What is good: the colour tokens are complete, the bar and the composer are given row by row, the pile's sizes and the motion's times are there. What a builder who never opens `direction.js` would lack:

- **Which figure a person gets.** The colour rule is whole (cue modulo 3; the last 1, 2 or 3 squares in reading order). The shape is not: the order of the 155 patterns exists only as the script's generator, with a description in the round-2 record. A second builder would deal different shapes to the same numbers. It needs the table of 155, or the generator named as the thing to port.
- **A figure's sizes.** 23 and 20 are given. Not given: 17 in the name control and beside a new name, 14 in the members control, beside an arrival and beside an old name, 64 on the sheet; the square and gap for each; the outline of an away figure; the bar under a figure past 155, and what happens past 310, where figures repeat.
- **The gauge's pieces.** "See the round-2 gauge row": sizes are there, in a row that still speaks of a bar of 68.
- **The pile:** how it behaves from the 31st message (the notes contradict the rule); what it does over a knot or a tick; its order against a card and the "new messages" control.
- **Type.** No table. Sizes are scattered through several sections.
- **The name sentence's rule** is by count of characters (30 and 34), in the round-2 record. A phone needs it by width.
- **Large text:** an order of shedding, with no size at which each step happens, no height for the bar once rows wrap, and nothing for Send or the first screen.
- **Pressed looks, the silence scale, the rows' drawings on the line:** in the round-2 record or the script only.
- **Dead lines in the round-2 record** that a builder must know are dead: the bearing grid and the people squares, "ink only" figures, messages at 15 on 21, a merge row "62 high" with "no start cap", the three-mark members control, the bar of 68.
- **States nobody drew** (probe). A card while the person reads older messages: as scripted the card lies over the "new messages" control and hides it, and the foot's pile lies over the card's corner. The room of 31 people, where the layout changes kind. The nine squares when the nearest room is further than the next area.

Lines of the notes that my measurements contradict are in `round3-measurements.md`, section 11. The four that would mislead a builder: the pile "behind nothing a person reads"; the course at the 31st brick; "a room's name never looks like a person's… brass"; and the absorbed side's lines "above the join", which hold beside messages and not across silences.

### 9. Where it tips over

- **The pile in a busy room** (probe; judged). Past 30 messages it is a mosaic of fixed size at the top left whose colours all change with every message. By the round-2 brief's own test, a thing that never changes size is decoration; it would be the first thing to wear thin, and it sits where the eye starts.
- **Squares mean eight things now** (judged): a person, a message, a count of age, a message's state, "yours", a name change left, an area, an empty place. Two of them, figures and bricks, stand 8 pixels apart at nearly one size.
- **The foot's pile** (judged) says something the "new messages" control says better, with a different number beside it.
- **`old-room`** (measured) is one third silences by height: eight messages, eight ladders. True to a slow room; as the picture of what an old room is worth, it shows mostly quiet.
- **`joined-older`** (judged) is the most commit-history frame yet: two rails, a cap, a merge curve. It is rare, and the owner chose the line knowing this.
- **What will wear well** (judged): the figures at 23 with a coloured footing, the room's name in brass over its age, the first screen, the gauge.

## Faults of the scaffold, for the lead

- No scene holds more than 42 messages, so the sheet cannot show the owner what the stack does in a real room.
- `two-hundred` has 23 speakers in 24 rows, so no scene tests following one person through a crowd.
- `old-room`'s present can only be read as a start and an age; a time of "now" in the model would have kept the designer from must-fix 4.
- No scene has a card while reading older messages, a room of 31 to 40, or a nearest room that is not in the next area.
- `finding-position` and `finding-room` still carry the same two sentences.

## What I could not check

- Anything on a phone or in the app. Nothing moves in the frames, so the conveyor, the brick's travel and reduced motion are judged from words.
- Text at 200 % on a phone. My probe doubles the text and keeps the boxes, which is what fixed heights do; it is not the app.
- Colour blindness by a person. The figures are a model's.
- Whether people of 14 to 22 read bricks as messages and metal as age without being told. The designer's own answer is that they would have to be told at first.
- The owner's naming scheme, which does not exist yet.

## Pictures and tools

- `round3-pictures\sheet-light.png`, `sheet-dark.png`, and the same cut into rows of three frames in `round3-pictures\rows\`.
- Close views in `round3-pictures\close\`; probes in `round3-pictures\probes\`.
- The scripts that measured are in `round3-tools\`: `measure3.js`, `probe3.js`, `colours.py`, `zoom.ps1`, `pixels.ps1`. The round-2 critic's `tools\measure.js`, `tools\probe.js`, `tools\crop.ps1` and `tools\crop_rows.ps1` were run unchanged.

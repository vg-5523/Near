# Critique of direction E, "Lineage"

Written by the critic of direction E (Claude Fable 5.2), 2026-11-14, for the lead. Round 2. The direction was told to use one colour only, for one thing: the room's own line and what belongs to it.

Every number is in `measurements.md` beside this file, with how it was taken. They were taken on the corrected scenes (data hash `7a178387`, 28 scenes, both appearances). Paths below are inside this folder, `docs/plans/ui/round2/critique/e/`, unless they start with a drive letter. Judgements are the critic's own; nothing here is a decision.

## The verdict in three lines

1. **Does it do what the owner asked?** Seriously different: yes. Not generic: mostly. There is no pill, bubble, indigo, initial in a circle or card around things. But its one device is a coloured line down the left edge, which is on the list of tells, and ink on paper with thin strokes is the nearest neighbour of a listed escape; the designer's notes say both. Usable: yes, with three faults in the top bar that measurement caught.
2. **Its one idea, in my words:** the room is one brass line. It begins as a ladder that counts the room's age, runs down the edge of the conversation carrying what happened to the room, and bends under the newest message into the line the person writes on. People are small black shapes made of squares, on it or beside it.
3. **Would I show it?** Yes, after the must-fix list. All of it is small work except one item: how an old room is drawn. That is also what the owner will look at first.

## Must fix before the owner sees it

Each is something the designer can cure inside `docs/plans/ui/phase3/mockups/e/`. In order of how much it matters.

1. **An old room breaks its own gauge.** Scenes `two-hundred`, `reading-older`, `members-open` (the room of 8 hours 30 minutes), both appearances. The rungs that count the room's age are drawn in a box 62 high and need 84: 5 bars hang 22 pixels below the top bar, over the conversation's edge (lowest bar ends at y 124, the bar at y 102). The scaffold's rules say Android cuts off what hangs outside its parent, so there every room of 3 hours or more would show the same gauge. Two more things by probe: only 17 rungs fit (to 2 hours 59 minutes), and from 7 hours the gauge stops growing: a room of 7 hours and one of 26 hours draw the same 23 bars. The line's width stops at 3 hours. Past about six rungs they cannot be counted either, being 2 pixels thick and 1 apart. *Cure:* a gauge that fits its 56 pixels at any age and keeps growing: change the unit as the room ages (ten minutes, then hours, then days), so there are never more than about a dozen rungs, each countable. Pictures: `pictures\close\top-bars-3x-light.png`, `pictures\rows\light-row04.png`, `pictures\probes\age-gauge-older-rooms.png`.

2. **A control's edge is drawn through the room's reach.** 18 of the 20 scenes that have a "reaches" sentence, both appearances. The facts line occupies y 43 to 59 and the two controls start at y 54, so the left stroke of the members control cuts through the last 5 pixels of the sentence wherever it reaches that far: 16.6 to 25 pixels of words lie past the stroke in the rooms of 6 to 17, and 81.3 in the room of 200, where the stroke falls on the word "more". *Cure:* stop the two rows sharing 6 pixels. Starting the controls at y 60 makes the bar 68 (108 with the inset), still 61 less than round 1. Or end the sentence at the control's edge. Picture: `pictures\close\top-bars-3x-light.png`.

3. **The person's own name is cut when it is long.** `long-names`, top bar, both appearances. "You are Antidisestablishmentarian Hippopotamus 2 here." needs three lines and has two: it reads "You are / Antidisestablishmentarian…", and 17 pixels holding "Hippopotamus 2 here." are lost. The brief's principle 6 says the person's own name is always in view. *Cure:* in the bar, when the sentence does not fit, draw the name alone on the two lines (it fits: its longer word is 172 wide and the line about 220), or give the name the width of the marks beside it. Same picture.

4. **Silence has no limit and is not in order.** Not visible in any scene; found by probe on `left-alone` and `busy-twelve`. A quiet of 9 minutes is drawn 68 high, of 10 minutes 30, of 30 minutes 62, because the scale changes at 10 minutes. And it grows without end: 3 quiet hours take 302 pixels and 8 hours 782, more than the conversation's 733, so a room that slept overnight opens on a ladder of 96 ticks and no message. The rooms the owner values are the old ones, and those are the ones that have long quiets. *Cure:* one scale that only ever grows, and stops, at about the height of two messages. Pictures: `pictures\probes\silence-9-10-30-60-minutes.png`, `pictures\probes\silence-3-hours-and-8-hours.png`.

5. **The first marks dealt are near twins.** `busy-twelve` and every scene of that room. The twelve members' marks are all different, but all twelve are 4 or 5 squares in the top two rows; 4 pairs are one shape turned or mirrored (an upright T and an upside-down T; a U and an upside-down U); 11 pairs differ by one square. Every room uses the lowest numbers, so every room starts with these. *Cure:* deal first the 22 shapes that really are different, mixed across 3, 4, 5 and 6 squares and across the grid, and only then their turnings. It is a change of order in the designer's own script.

6. **A card's sentence touches Close.** `merged-in`: 1.0 pixel between the last word and the control's stroke. `name-no-more`: 1.9. *Cure:* a 12-pixel gap. Picture: `pictures\close\cards-3x-light.png`.

7. **A card covers the foot of the newest message.** `merged-in`: by 2 pixels. The list is padded by a constant (86, or 104 for the "moved" card), not by the card's height, and this card is 80 high. Probe: at 320 wide it covers half a line; with two 40-character names the "moved" card is 152 high over padding of 104. *Cure:* pad by the card's real height.

8. **The message field's own box is 34 high** (286 by 34, in 25 scenes). *Cure:* give it the row's 56.

9. **One mark for two arrivals.** `people-changed`: "Earnest Lynx and Festive Seal arrived." shows one mark. The script draws both and a sibling selector in the CSS (line 133) hides the second. *Cure:* draw them, or draw one by rule in the script.

After these, the designer's two pictures need retaking: they show the scenes as they were before the correction (hash `ef37b6f1`).

## Weaknesses that are the direction's nature

What the owner should be told when comparing.

- **Its idea is a line down the left edge,** which round 1 listed as a default to leave behind and the research lists as a tell. It earns its place more than a stripe does: it is not on a card, it runs through the whole page, and its width, breaks and knots are facts. But with the words covered the page reads as a timeline or a commit history, which is its own familiar thing. The designer's notes concede this.
- **"Lineage" promises more than the page holds.** A merge and a move are drawn only as a 44-pixel picture inside the card. Once the card is closed, the line keeps no trace of either. The designer asked for the data that would cure it (when earlier rooms merged in) and it is not in the model.
- **An old room looks heavier, not more valuable.** Oldest against youngest in the scenes: `quiet-two` (20 seconds) has one cap and a 2-pixel line; the 8-hour room has a dense comb and a 4-pixel line down the page and under the field. A person feels the difference at once. It reads as "long", not as "worth something", and after must-fix 1 it still needs a view on what a room of three days should look like. The brass was chosen to say value (the notes: "the plaque on an old building"), but a room of 20 seconds wears the same brass.
- **"38 minutes" does not say it is an age.** It stands alone in brass beside "Reaches about 150 m from you", and the pair reads like a journey: a time and a distance. The designer may not add a word and flagged it. See "Faults of the scaffold".
- **Marks without colour are identities a person can check, not spot.** They are 14 to 17 pixels of black squares. In the room of 200 the left column is 27 different specks; the bold name does the telling apart. The owner said of rows in their other app, "The convo rows look TOO greyscale here" (as `docs/plans/ui/round2/research-nodriver-quirks.md` records it), though here very little colour was the instruction.
- **The room's size is only a sentence.** The direction draws age, quiet and change. It does nothing with reach, which is one of the five places where no app is a guide.
- **The two top-bar controls do not look pressable at first.** An open corner round a sentence, with no verb. Close and Try again teach the shape later. The designer's own word for it: "half-drawn boxes".
- **The pages before a room are bare.** One sentence at the top left, a 14-pixel mark on a dotted line and about 650 pixels of paper. Each has its own mark and words, as round 1 asked; they are still the least finished frames.
- **It is precise more than it is fun.** Squares, rules, one metal colour, a signage typeface. For people of 14 to 22 it could land as sharp or as a tool for engineers. The owner asked for "fun little quirks"; the dealt marks and the rungs are the candidates, and both are quiet.
- **Almost every height is fixed.** At 200 % text the top bar breaks first (62 high by a constant, a name sentence that would need 68), then the composer.
- **The top bar's 62 is bought by overlap.** The honest number after must-fix 2 is about 68, or 108 with the inset: still the most compact figure round 1 or this direction has.
- **Dark is near-black with one warm accent.** The task forced one accent; brass at 59 % saturation is not acid, and it never touches a button.

## Strengths

- **One idea carries the whole page, and the colour allowance is kept exactly.** One hue (41° in light, 40° in dark), every other value a true grey with 0 % saturation. It is used for the room's line in all its forms, for the room's age in words, and for one cell: the nearest room on the pages with no room. With the hue removed, no state and no mark is lost.
- **The line turning into the writing line.** The field has no box; the person writes on the room. When the connection drops, that same line goes dashed and Send goes to a dashed outline: the state is told where the thumb is. With no room the line is dotted and grey. Three states of the app, drawn with one stroke and no words.
- **The change of room is the owner's "render c", and better drawn.** One card, 84 high, 8 above the composer, over the conversation, with Close. The conversation's box is 733 with and without it. The old room's line stops, a dashed hop crosses, the new line begins; the old name is struck beside the new one, each with its mark. In `moved-typing` the draft and caret are kept and Send is ready.
- **Height, at or above round 1's best on every count, under a top bar 67 pixels shorter:** 733 of 915 and 12 whole messages in the busy room; 27 in the room of 200 (round 1: 10 to 22); 457 of 615 and 8 messages with the keyboard open.
- **No text fails contrast in either appearance** (695 pieces in view on each sheet); the lowest is 4.92. No mark that carries meaning is under 3.
- **Every press is at least 48 high and 8 from its neighbour,** the field's own box apart.
- **Nothing is told by colour alone.** A message's state is a square filled as far as it got; away is the same shape hollow; own is a knot and an underline.
- **A control language that comes from the idea, not from a menu.** A press is the line's own turn: an open corner for a quiet action, a solid block with one curved corner for the main one, a dashed outline for off. No pill, no chip, no shadow on a button.
- **A typeface with a reason that can be said aloud** (Overpass, from road signage, for facts read at a glance), and messages left in the system's face at 15 on 21.
- **Marks that do not run out:** 155, then the same on a bar, 200 different in the room of 200. All 246 marks drawn in `members-open` match their cue numbers.
- **No word of the designer's own on either sheet,** and nothing from the rules' "out" list.
- **Honest notes.** Every number in them that I could check agrees with mine, and the self-test in them concedes the two things a critic would raise.

## The round-2 judgements

**The self-test, by me.** Busiest frame `two-hundred`, emptiest `no-position`. A yes is a warning.

| | Busiest | Emptiest |
|---|---|---|
| 1. Any of fifty apps? | No, narrowly. Take the line away and it is a compact chat log | Nearly yes: a sentence on an empty page. Its own: a 20-pixel break in a dotted line |
| 2. What the tool gives first? | The neutral greys, the bottom sheet and its soft shadow. Nothing else | The same greys |
| 3. More than one sentence, or boldness spread? | One sentence, and I can point at it. But there are three inventions: the line, the marks, the corner controls. Line and square hold them together | The idea is shown by its absence; only someone who has seen a room would read it |
| 4. Falls apart without outlines? | No. There are almost none | No |
| **5. Left a cliché by its opposite?** | **Partly yes.** Light is ink, paper and thin strokes with nearly no corners, the neighbour of "hairlines and no corners". Dark is near-black with one warm accent, the neighbour of "black and one acid accent". What separates it from both: the strokes are the idea, not a finish, and each control keeps one curve for a reason | The same |
| 6. Messages hard to read? | No: system face, 14 on 19 here, 16.9 to 1 | None to read |
| 7. Has to be told? | Send, the field and Close: no. Who is here: probably not. That their name opens: yes | Nothing to do, and the field says why |
| 8. Movement that explains nothing? | None drawn | None |
| 9. Punishes absence? | No. If a list of oldest rooms comes, the age gauge is where pressure would attach | No |
| 10. Unhappy states less cared for? | Failed and offline are as careful as the full room | This is one, and it is bare |

**Would the owner call it seriously different?** Yes. With the words covered it could not be any chat app: there are no bubbles, pills, circles or fills. It could be taken for a timeline. A stranger after ten seconds would remember: *a gold line down the side that bends into the place you type, and little black block shapes where the faces would be.*

**Is it still usable?** A 16-year-old with no instructions can send (a block that says Send, a line that says Message), close what opened (Close), find their name (bold, in a sentence, top left) and very likely see who is here (the count, top right). They would have to be told, or find by pressing: that their name opens a sheet where it can be changed; that the rungs and the line's weight are the room's age; that the ticks are quiet minutes. None of these stops them using it.

**Does an old room look worth something?** It looks old. See the nature section and must-fix 1.

**Could a logo be made from it?** Yes, from two things. The stronger: the line with its one turn and a square knot on it. If the app is called Blip, the knot is the blip. The other: a single dealt mark, a shape of squares.

**Where it tips over.** The age gauge past an hour and a half, where it stops being a count and becomes a texture. The silence ladder, in any real quiet. The marks at 14 pixels in a dense room. The line is broken at every pause of 90 seconds, four times in the 733 pixels of `busy-twelve` at a cost of 86 pixels; on the hundredth viewing that stutter is the part most likely to tire. The line itself, the turn and the corner controls will wear well: they are quiet.

## The first brief's judgements

**State by state.** "Yes" means a person learns the one thing within a second and can do what the structure says.

| | State | Scene | |
|---|---|---|---|
| 1 | Before location | `before-location` | Yes. Continue is low and full width |
| 2 | Looking for a position | `finding-position` | Yes. Nothing moves |
| 3 | Location refused | `permission-refused` | Yes. Open settings is the one action, at the top of the page |
| 4 | No position | `no-position` | Yes. Nothing blames |
| 5 | Room not yet known | `finding-room` | Shares its picture and both sentences with state 2; only a small square and five words differ. The model cannot tell them apart |
| 6 | Nobody near | `no-room` | Yes. Not an error. The nearest room, in 30-pixel type, is the biggest thing on the page |
| 7 | Just placed | `quiet-two` | Yes: the card says how many, the bar says who they are |
| 8 | A quiet room | `quiet-two` | Yes. No cheering |
| 9 | A room talking | `busy-twelve` | Yes. Own lines by knot and underline, the least loud way that still works |
| 10 | Very large room | `two-hundred` | Yes for the count. Top bar broken as in must-fix 1 and 2 |
| 11 | People came or went | `people-changed` | Yes, quietly, as two grey lines at the end. One mark for two people |
| 12 | Merged in | `merged-in` | Yes. Not hidden; five marks show who came |
| 13 | Moved | `moved`, `moved-typing` | Yes, all three things: different room, new name, old conversation gone |
| 14 | Room ended | `no-room-again` | Yes. A capped stub and the old name; unlike state 6 |
| 15 | Alone | `left-alone` | Yes. The card cannot be closed, rightly |
| 16 | Own message states | `busy-twelve`, `people-changed`, `busy-twelve-failed` | Yes. Shape and words on the message; Try again on it, 89 by 48 |
| 17 | Reconnecting | `reconnecting` | Yes. Room still shown |
| 18 | Offline | `offline` | Yes. Send looks off, against the model: see "Faults" |
| 19 | Opened elsewhere | `replaced` | Yes. Use it here is at the top of the page |
| 20 | Name: asking, changed, none left | `name-asking`, `name-changed`, `name-no-more`, `name-open` | Yes, except a long name (must-fix 3) |
| 21 | Keyboard open | `keyboard-open`, `moved-typing` | Yes. Newest message 6 above the composer |
| 22 | Large text, narrow | none | Not drawn. 320 holds, by probe. 200 % would break the top bar first |

**Principle by principle.**

1. Open on the room: kept.
2. Knows where they stand: kept. No state by colour alone, no blank area that could be mistaken.
3. Answered in place: kept.
4. What is read does not move: kept. "14 new messages" lies over the list; a card pads only the list's end.
5. The conversation is for messages: kept for people and changes. Silence is drawn inside it and costs 12 % of the height in the busy room.
6. Who they are, who is who: kept, except the cut name. The second cue is shape alone, by the task.
7. Honest: kept. Here and away are counted apart; nearness is the room's.
8. Wording: not judged here.
9. Calm: kept.
10. Thumb first: kept for writing, sending, closing. The only action in `permission-refused` and in `replaced` sits at the top.
11. Fast: nothing in it is costly, once silence has a limit (96 ticks are 96 boxes).
12. Everyone can read and use it: the numbers pass; fixed heights fail at 200 %.
13. Most things left out: kept.

**Where no app is a guide.** The room changing under a person: the best thing in the direction. The name changing: kept in view, struck and replaced where the person is looking. Empty being normal: a dotted grey line where the brass one would be; right in principle, thin on the page. The room's size as a place: not attempted. Strangers who can see each other: marks give nothing away; nothing more.

**The bet and the risk.** The task's risk was that one colour for one thing would leave states or members unreadable. It did not: section 5 of the measurements.

**Can it be built as drawn?** Nothing here has run on a phone. What I would test before anything else, in this order:

- The open corner (borders on two sides with one curved corner) and the dashed and dotted lines on one side only. The toolkit's types allow both. Earlier versions of the toolkit did not draw a dashed border on one side alone on iOS; that is from my memory, not from a source, and the installed version is newer than my knowledge. If it fails, the dashes can be built from small boxes.
- The underline under the person's own name: 2 thick and 3 below the text. The toolkit has underline, not its thickness or offset. A box with a bottom edge does it for a name on its own line, not for a name set inline in the dense room.
- The rungs, which must stay inside the bar (must-fix 1).
- The line inside a card is redrawn at x 10.5 to sit on the line behind it; half a pixel may show as a step on some screens.
- Overpass is one variable file. Android may need the four weights as separate files (from memory, not checked).
- Buttons use `inline-flex`; the app would size them another way. Trivial.

**Does it meet the standard?** Close in the room, short of it at the edges. The top bar is cramped: two rows sharing 6 pixels, a stroke through words, a list cut flush against the controls' underline with no gap. Five type sizes sit between 12 and 15 (12, 12.5, 13, 14, 15), ten sizes in all, which is tuning by eye and not a scale. The pages before a room look unfinished beside the room. Nothing reads as childish. The whole could read as a developer's tool.

## Contradictions with the designer's notes

Ten contrast pairs, ten press sizes and four heights in the notes agree with my measurements exactly. These do not:

1. *"The 40-character name fits… a longer own name would wrap to two lines inside the 48 px control."* It wraps to two and needs three: 17 pixels are cut. The scene that shows it arrived after the designer's pictures.
2. *"No text clipped in any frame."* True on the designer's data; on the corrected data, one (the same name).
3. *"First the 29 shapes that differ even when turned or mirrored."* 22 of the 29 do. The script compares shapes fixed in their box, so a shape and its mirror one row lower count as two. In the room of 12, four of the pairs are such copies.
4. *"The list's end is padded by the card's height."* By a constant, 86 or 104. The "merged" card is 80 high and the newest message ends 2 pixels under it.
5. *The rungs' home is "top bar, left".* In the 8-hour room 5 of the 23 bars are below the bar. The designer's oldest room was 2 hours 35 minutes, where they fit.
6. *"Nothing only by colour… Send is solid, grey or dashed."* Ready and quiet are the same solid block in two tones (2.7 to 1 apart in light, 2.0 in dark). What else tells them apart is the text in the field, which is enough, but it is not the shape.
7. The table of presses leaves out the message field (286 by 34).
8. The pictures in `docs/plans/ui/phase3/mockups/e/pictures/` carry hash `ef37b6f1`; the scenes are now `7a178387`.

## Faults of the scaffold, the words or the brief

- **There is no word for a room's age.** `room.ageText` gives "38 minutes" and nothing in `sayNew` says "old" or "since". The owner has said old rooms are of value, so the age has to read as an age. A phrase is needed; the designer flagged the same.
- **The model and the structure disagree about Send while offline.** The model says it may be pressed; the structure's state 18 says Send must not look as if it works. The designer drew it off and said so. It needs the lead's ruling, and the other two directions may have gone the other way.
- **`finding-position` and `finding-room` carry the same two sentences,** so no direction can tell them apart by more than the connection's line.
- **The scenes hold one bearing** (north-east) and one nearest group, so a direction's drawing of direction can be checked for one value of eight.
- **No scene holds a long draft, a long quiet, or the members of a small room.** All three had to be probed, and the first could not be.
- **The scenes changed under the designer.** The two faults that need the corrected scenes to see (must-fix 1 and 3) were not visible to the designer.

## What I could not check

- Anything on a phone or in the app: pressed looks, motion, how the embedded face draws, the three toolkit doubts above.
- Text at 200 %: reasoned from the CSS, not seen.
- A draft longer than one line. The field is drawn 34 high with one line that would be cut at its right end; what the composer and the line's turn do with three lines is not drawn.
- A bearing other than north-east; a merge of more than one room; a room that began before midnight (the script works out the present from the room's start and age in seconds of the day, which the app would not do).
- The members list for a small room, except by probe: the sheet's top is fixed, so 12 rows leave about 190 pixels of empty sheet.
- Whether people of 14 to 22 read the marks, the rungs or the open-corner controls as intended. Nobody that age has seen it.

## Pictures

Both sheets on the corrected data: `pictures\sheet-light.png`, `pictures\sheet-dark.png`; the same cut into rows of three frames in `pictures\rows\`. Close views in `pictures\close\`. Probes in `pictures\probes\`. The scripts that measured are in `tools\`.

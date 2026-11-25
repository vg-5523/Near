# Second re-check of round 3, direction E, "Lineage"

Written by the second re-check critic (Claude Fable 5.2), 2026-11-14, for the lead. It checks the designer's second fix round against `round3-recheck.md` and `round3.md` in this folder, `docs/plans/ui/round2/critique/e/`; paths below are inside it unless they start with a drive letter.

**What was measured.** Data hash `e6ecb668`, 35 scenes, on `sheet.html?d=e` and `compare.html?dirs=e&scene=all` in both appearances: ready, no error, check 0, 35 frames, no red box. The direction's files as measured: `direction.css` written 21:31:32, `direction.js` 21:31:53, `NOTES.md` 21:36:14, and unchanged when I finished. The pages were opened from disk in a headless Chromaphore browser with a temporary profile, which is closed. The window drew 1.5 device pixels to a pixel, so my pictures are one and a half times real size. I read the designer's notes only after my own numbers were taken, except for the claims the lead's brief gave me.

Each finding says how I know it:

- **measured:** read by script from the drawn page, or by pixel from a picture of it;
- **probe:** the direction drawn again in my own tab from a scene's model with one fact changed, which changes no file;
- **read:** in `direction.js`, `direction.css` or `NOTES.md`;
- **reasoned:** worked out from values, not seen;
- **judged:** from the pictures.

Judgements and suggested cures are the critic's own; nothing here is a decision.

Words used throughout, the designer's: the **head** is the pile under the top bar, the **foot** the pile at the bottom of the conversation. In the growing pile a **brick** is one message (4 by 4, in its sender's colour) and a **course** is a grey bar 2 high over the bricks. In the exact count a **slab** is ten messages and a **bar** a hundred.

## The verdict in three lines

1. **The round's two fixes hold.** The growing pile never gets shorter or lighter as messages arrive, in 2,599 arrivals from 1 to 2,600, and it stands in its place and meets nothing. The joined scenes' lines are grey and brass all the way, by pixel, in both scenes and both appearances.
2. **The default answers only the first of the owner's two sentences.** Past about 100 messages, scrolling back does not appear to unstack anything at the head: a screenful changes 0 to 2 square pixels of grey. The exact count answers the second sentence and not the first. Neither does both, and the picture the owner chooses from does not say so.
3. **Nothing that passed before fails now.** Builders need five things the notes lack or get wrong, and the drawing misdraws in two places no scene shows (sections 2 and 8).

## What makes a picture the owner has been shown wrong

**No picture taken this round is wrong in what it draws.** Two older pictures in the designer's folder, listed in the notes as current, are not of this design.

| Picture | Verdict | How I know |
|---|---|---|
| `docs/plans/ui/phase3/mockups/e/pictures/bar-two-ways.png` | **Stale.** Written 17:47, before this round. Its corner shows the last round's stack (hollow slabs, on the line) and the last round's crimson. Its subject still holds: the compact bar gives 12, 25 and 8 whole messages, and the reach row 124 high gives 11 in `busy-twelve`, measured again. Retake it, or leave it out. | measured; judged |
| `docs/plans/ui/phase3/mockups/e/pictures/ages.png` | **Stale around the gauge.** Written 16:28. The gauge is as now. The bar round it is round 2's: no room name, the age at the left, the reach sentence, a figure in ink only. | judged; probe (the gauge's weight at 15 ages) |
| `...\pictures\stack-two-ways.png` | **True in all twelve frames;** one clause of a caption is wrong, and one fact is missing. See section 4. | measured against the picture |
| `...\pictures\sheet-light.png`, `sheet-dark.png`, `conveyor.png`, `long.png`, `shed.png` | Agree with what I measured. | measured |

**Whether the owner must be shown a corrected picture:** not for a drawing fault. But the choice between the two stacks is theirs, and `stack-two-ways.png` does not tell them the one thing that decides it: the growing pile will not appear to unstack when they scroll back in a long conversation. That is their own sentence. They should be told it in words, or shown the growing pile's head at several places in the long conversation: `round3-recheck-2-pictures\probes\grow-512-heads-at-512-511-503-495-478-444-376-320-319-300-260-222-221-220-216-213-3x.png`.

## The rest, most costly first

### 1. The growing pile: what it does, and what it cannot show

**As messages arrive** (probe: one evening of 2,600 messages made from the long scene's own, the phone holding the newest 300; every length from 1 to 2,600).

- It gets shorter at 0 arrivals and draws less at 0.
- No brick that stands for a message moves within the block or changes colour: 0 off the rule in 2,600 lengths. One place changes per arrival, the one the new message takes.
- **One arrival in four changes nothing a person could see:** 658 of 2,599. The new brick is the colour of the one it replaces and the top course does not move. Up to 4 in a row. The grey changes at 102 arrivals.
- The block of nine bricks is pushed down each time a course is added: by 5 at the 10th message, then by 4 at the 20th, 40th, 80th, 160th, 320th, 640th, 1,280th and 2,560th.

**How tall and how heavy.**

| Messages | Courses | High | Drawn, in square pixels | Of that, colour |
|---|---|---|---|---|
| 1 | 0 | 8 | 16 | 16 |
| 9 | 0 | 18 | 144 | 144 |
| 10 | 1 | 23 | 148 | 144 |
| 25 | 2 | 27 | 180 | 144 |
| 99, 100, 101 | 4 | 35 | 236 | 144 |
| 299, 300, 301 | 5 | 39 | 280 | 144 |
| 350 (300 kept, 50 before) | 6 | 43 | 288 | 144 |
| 512 (300 kept, 212 before) | 6 | 43 | 300 | 144 |
| 2,300 (300 kept, 2,000 before) | 8 | 51 | 362 | 144 |
| 10,000 | 10 | 59 | 422 | 144 |
| 100,000 | 14 | 75 | 514 | 144 |

**Its place** (measured; probe).

- Head: x 0 to 14, from the conversation's first pixel down. Foot: x 0 to 14, ending 8 above the conversation's last pixel.
- It meets nothing: in the 25 scenes that have a pile, in both appearances; at 16 scroll places in the long conversation; at text 130, 160 and 200 %; and in the exact way.
- **It starts on the screen's first pixel,** with no margin (by pixel: the first brick is the pixel after the frame's outline). There are 5 px between it and the line. *Suggestion:* 2 in from the edge. Not seen on a phone.
- A passing knot's ink is 2 px from the third column of bricks.

**Scrolling back** (probe: every message, the view's bottom from the newest to the oldest the phone holds; a screenful taken as 17 messages, what `long-conversation` shows whole).

| Conversation | The head, over the whole scroll | One screenful at the head | The foot |
|---|---|---|---|
| 25 | Shorter at 4 of 24 steps: 27, 23, 18, 13, 8. Bricks come off one a message under nine. | 27 to 23, then 23 to 8 | 0 to 23, then 27 |
| 99 | Shorter at 6 of 98 steps | A course goes every screenful or two: 35, 35, 31, 31, 27, 23 | 0, 23, 27, 31, 31, 35 |
| 300, none dropped | Shorter at 7 of 299 steps | 39 for the first eight screenfuls at least; 0 to 4 square pixels of grey change | as below |
| 512, 300 kept | **Shorter once in 299 steps,** 43 to 39 at the 319th. Nothing to see at 75 steps; only a brick's colour at 200; the grey at 16; the misdraw of section 2 at the last 8. | **0 to 2 square pixels of grey;** in 5 of 17 screenfuls, none; in the one where the course goes, 182 | Grows by 166, 28, 14, 12, 12, 4, 6, 6, 6, 6, 0, 4, 2, 4, 2, 4, 2 square pixels |
| 2,300, 300 kept | **Never shorter.** The grey changes at 3 of 299 steps. | None, in seven of the first eight | the same |

- **The direction is right and the size is not.** Scrolling back never makes the head taller. In a long conversation it does not make it visibly smaller either.
- **What a person does see at the head** is the nine bricks changing colour, 4 to 9 of them a screenful, in no direction. That reads as a flicker, not as blocks coming off.
- **What a person sees at the foot** is a pile appearing and growing for about three screenfuls. After that it too grows by a pixel or three of a 2-px bar.
- **The notes say this themselves:** "a screenful shortens it by under a pixel: the change is seen at the foot." The first half is exact. The second holds for three screenfuls.

**Can a person tell 25 from 99 from 512 at a glance?** (measured; judged.) Side by side, yes: 2, 4 and 6 courses, 27, 35 and 43 high. One at a time, only by counting hairlines. On a phone 412 wide a course is about a third of a millimetre thick and each doubling adds about 1.3 mm. Nothing tells 80 from 159, or 320 from 639, but the top course's length, which moves a pixel for every 6 and 23 messages. Nobody has seen it on a phone. Pictures: `round3-recheck-2-pictures\close\heads-real-size-light-old8-busy25-evening99-long512-older329-room200at42.png` and the same at four times.

**Would the owner recognise what they described?**

- "The more messages in a convo, the larger the stack": **yes.** It only grows, by one thin bar for each doubling.
- "Scrolling back through the transcript will appear to unstack the blocks": **under about 100 messages, yes; in a long conversation, no.**
- "Almost like a conveyer belt tied to the convo's scroll position": **only in the motion the notes describe,** a brick sliding from the head to the foot for each message scrolled. Nothing still shows it and nobody has seen it move.

**What it cannot show, plainly:** how many messages there are; any length inside a doubling; who spoke before the last nine; that an arrival happened, one time in four; and scrolling back, in the conversations long enough to scroll.

### 2. Two misdraws no scene shows, which builders would copy or guess at

**The foot with fewer than nine messages below the view draws bricks outside its own box** (probe; read). The box is as high as the bricks it holds, and each brick stands in the place its number gives, which can be the third row.

- Growing pile: 90 of 228 cases, by up to 8. Exact count: 165 of 228, by up to 13.
- `busy-twelve` scrolled back by one message: the one brick ends at 835, the conversation's last pixel, against the composer, where the box ends at 827.
- With a card up, the brick ends 5 from the card and not 8.
- This is the commonest foot there is: the first half screenful of any scroll back. In `conveyor.png`'s fourth frame the six bricks hang 3 below their box; it does not show at that size.
- Picture: `round3-recheck-2-pictures\probes\foot-with-1-and-3-below-hangs-out-of-its-box-4x.png`.

**The head misdraws at the oldest messages a phone holds** (probe; read). When messages have been dropped and fewer than nine kept messages reach up to the view, the nine nearest include messages the phone no longer has.

- With 8 kept messages up to the view it says "9 bricks" and draws 1; with 5, it draws 4; and those it draws stand in the wrong places.
- The exact count does the same.
- The notes do not say what a brick is for a message the phone has dropped: it has no sender, so no colour.
- Picture: the last three frames of `round3-recheck-2-pictures\probes\grow-512-heads-at-512-511-503-495-478-444-376-320-319-300-260-222-221-220-216-213-3x.png`.

*Cures, both reasoned and not drawn:* make the block of bricks three rows high whenever it holds one, at the head and the foot; and give a dropped message's place a ruling, a grey brick or an empty place.

### 3. The exact count: as the notes say, and four things more

(probe, the same sweeps.)

- **As the notes say:** it gets shorter and lighter at each carry, 259 times in 2,599 arrivals. 110 to 111 is 60 high to 24, and 400 square pixels to 82.
- **It has no ceiling.** It draws a bar for every hundred of the whole evening, dropped messages included. 62 high at 300, 71 at 310, 81 at 510, 97 at 1,000, 147 at 2,000, 547 at 10,000, where the conversation is 727. The notes' "300 is the fullest pile" is wrong twice: 210 is taller (66), and so is every full pile from 310 on.
- **Scrolling back still builds it before it unstacks it.** In `long-conversation` 512 is 5 bars, 1 slab and 2 bricks, 44 high. Two messages back it is 4 bars, 10 slabs and 10 bricks, 81 high. The head gets taller at 30 of 299 steps back.
- **Age does not stay the heavier thing.** The pile draws 460 at 300 messages against the old room's brass of 444; 568 at 510; 1,174 at 2,000.
- **On the sheet in the exact way,** drawn weight: `old-room`'s 8 messages 128; `busy-twelve`'s 25, 128; `two-hundred`'s 42, 128; `evening-ninety-nine` 360; `long-conversation`'s 512, 266.
- Its foot is still an exact count, and misdraws as in section 2.

### 4. `stack-two-ways.png`: a fair account, with one wrong clause and one thing unsaid

(measured against the picture; judged.)

- **True:** in all twelve frames the pieces and the bricks' colours are what the present drawing gives at 9, 25, 99, 100, 512 and 512 scrolled back to 329. It was written at 21:30:50, a minute before the direction's files were last written, and still agrees.
- **It flatters neither.** For the exact count, 99 and 100 are near its fullest, and 512 is two messages after a carry, near its emptiest. That is the scaffold's number, not a choice. For the growing pile, 99 and 100 stand side by side looking the same, and the scrolled-back frame stands beside the newest looking almost the same. An attentive reader sees both weaknesses.
- **Wrong:** the exact count's caption, "300 is the fullest pile" (section 3).
- **Unsaid:** the growing pile's caption ends "so more courses, more talk behind". It does not say that scrolling back changes almost nothing at the head.
- It is enlarged three times. At real size the difference between the frames is 8 px.

### 5. The join: cured, with two pixels left over

(measured by pixel on `round3-recheck-2-pictures\sheet-light.png` and `sheet-dark.png`, at every pixel row from the bar to the join; and from the page's own boxes.)

| | `joined-older` | `joined-older-renamed` |
|---|---|---|
| The former room's line, x 20 | Grey from 108 to its cap at 539, solid or dashed. No brass above the join. Broken only by the reader's own knot. | Grey from 108 to its cap at 481. The same. |
| The older room's line, x 32 | Brass, one run, 108 to 522 | Brass, one run, 108 to 464 |

The same in light and in dark. The notes' two sentences now hold. What is left:

- **Every silence's ticks run 1 px into the brass line.** A tick is at x 24 to 32 and the brass line at 31 to 33. Twelve ticks in view in `joined-older`. They read as the brass line's own.
- **The brass steps 1 px sideways where it meets the curve.** The line is at 31 to 33 and the curve's edge at 30 to 32. The notes give both numbers, so a builder would copy the step.
- Picture: `round3-recheck-2-pictures\close\joined-older-join-8x-dark.png`, the step on the left and the ticks on the right.

### 6. The old room against the long one: age stays the heavier thing, in the default

(measured; probe.)

| Scene | Age | Brass | Pile | Corner |
|---|---|---|---|---|
| `old-room` | 3 days 4 hours, 8 messages | 444 | 128 | 572 |
| `two-hundred` | 8 hours 30, 42 messages | 260 | 204 | 464 |
| `long-conversation` | 3 hours 38, 512 messages | 158 | 300 | 458 |
| `evening-ninety-nine` | 53 minutes, 99 messages | 88 | 236 | 324 |
| `busy-twelve` | 38 minutes, 25 messages | 70 | 180 | 250 |

- The notes' figures are right. Counting the day piece's paper slot as paper, the old room's brass is 430.
- **Brass by age:** 36 under ten minutes, 88 at 59 minutes, 176 at 5 hours 59, 278 at 23 hours 59, 426 at a day, 782 at a week.
- **The worst young busy room I could make:** 59 minutes old with 2,300 messages draws 88 and 362, a corner of 450, under the old room's 572. A pile alone reaches the old room's brass at 17,188 messages.
- **Where it tips:** a room of 23 hours 59 with 2,300 messages draws 640. By then it is not young.
- Inside every room under a day, the pile outweighs that room's own brass: 300 against 158 in the long room.

### 7. What the round touched, measured again

(measured, both appearances, unless marked.)

| | Light | Dark | `round3-recheck.md` |
|---|---|---|---|
| Things that can be pressed | 142, none under 48 by 48, none closer than 8 | the same | 138 |
| Text | none failing; lowest 4.92 (the room's name, its age, a struck room name) | none failing; lowest 6.54 | the same |
| A figure's colour against its ground | lowest 3.11 (teal on paper) | lowest 3.06 (crimson on a raised ground) | 3.11 and 3.08 |
| A figure's colour against the ink beside it | lowest 3.08 (crimson) | lowest 3.07 (teal) | the same |
| Text cut | the refused message, on purpose | the same | the same |
| `long-names` | nothing cut; the long name alone on two lines | the same | the same |
| Words not from the model | "old" | | the same |
| Smallest text | 12, then 12.5; seven sizes from 12 to 16 | | the same |
| The top bar | 108 with the inset, 68 without | | the same |
| Conversation left | 727 of 915; 451 of 615 with the keyboard; 12, 25 and 8 whole messages | | the same |

**Four pairs pass 3 to 1 by under 0.12, the lowest 3.06,** as the notes say.

**Colour blindness, by the earlier critic's tool** (reasoned; `round3-recheck-2-tools\colours-recheck-2.py` runs `round3-tools\colours.py` on this round's values).

- Crimson against brass for people missing green cones: **12.9 in light, was 5.9;** 23.3 in dark, was 20.6. As claimed.
- **What it cost.** Teal against crimson for the same people: 14.0 and 11.9, was 18.8 and 16.3. Crimson against blue for people missing red cones: 26.4 and 24.4, was 38.1 and 34.0.
- **A pair the notes' table leaves out, and which is now weak:** crimson against the grey of secondary text and of the courses, for people missing red cones, in light: **3.5, was 10.0.** The notes' own line is "under 5 they are hard". In the growing pile crimson bricks sit straight under grey courses. Shape still tells them apart, a square against a bar. In dark it is 28.7.

**Text at 200 %** (probe: every text doubled, boxes as drawn; not a phone).

- **The first screen:** the promise is at 693 to 793 and Continue at 811 to 867, 18 apart, both on the screen. As claimed.
- **What that cost:** "It uses your location to find who is near." is now cut through, by 63 of its 100, and "People in your room see a made-up name for you and roughly how big the room is." is wholly out of sight. The part above the promise needs 930 and has 653; the headline alone takes 456. At 150 % everything fits. The notes say the sentences scroll; nothing in the drawing says there is more.
- **The bar:** nothing cut at 130, 160 or 200 %, as `shed.png` shows. It is 125, 167 and 194 high with the inset. At 200 % the conversation has 641 of 915 and 5 whole messages.
- Picture: `round3-recheck-2-pictures\probes\first-screen-and-bar-at-text-200-percent.png`.

**An arrival while reading back** (probe): the head is the same at 512, 513 and 600 messages with the view at the 329th. Cured. In the growing pile the foot is often the same too, so only the control shows the arrival.

### 8. The notes: could a builder who never opens `direction.js` build it?

**The gauge: yes. The figures: yes. The growing pile at the newest message: nearly. The foot, the exact count and the edges: no.**

- **Right, and checked** (read; measured): the gauge's pieces, cap, count squares and stamps; the figure on a bar at 20 and at 23; an away figure's outlines; the five figure sizes; the pile's place; the four heights and the weights; the shedding table's 85, 127 and 154; the press sizes; "Uniform 40".
- **Missing for the growing pile:**
  - The pile's inner spaces: the first piece 2 from its top, 1 between the courses and the bricks, 1 under. They can be worked out from the four heights.
  - A course starts at the pile's left edge, and its length is 14 times how full it is, rounded, never under 2.
  - The token table gives grey to "slab and hundred outlines" and not to courses.
  - The block of bricks moves down as courses are added.
  - A brick for a dropped message, and the box of a foot under nine (section 2).
- **Missing for the foot:** which way up it is. As drawn, courses over bricks, as at the head, so the nine nearest the view are the furthest from it.
- **Missing for the exact count:** any ceiling, and the outline's width. At 1.5 a bar 3 high is in effect solid.
- **Reads two ways:**
  - The foot is "numbered from the first below the view". A builder would make the first below place 1. As drawn, each brick keeps the place its number in the whole conversation gives. The first reading brings back last round's fault, every foot brick moving at every message.
  - "Its brick slides down the line from the head to the foot." The piles no longer stand on the line.
- **Wrong:**
  - "300 is … the fullest pile" (section 3).
  - "The newest line is 8 clear of the stack's box": 6, as last time. The 14 is right.
  - "A screenful (about ten messages)": 12, 17 and 25 in the three rooms.
  - "Pictures, all on data hash `e6ecb668`": not `bar-two-ways.png` or `ages.png`.
  - "After the round-3 critique" still carries three dead numbers inside the part a builder is told to build from: point 2 (9 marks meet a pile; now 0), point 8 (55 to 151, and 34 where the notes' own table now says 12.9) and point 9 (604 against 230; now 572 against 250).
- **Still not in the type table:** 15 on 21 (the second sentence before a room, the nearest room); 14 on 20 ("No messages yet…"); 13 on 18 (a sheet's second line); 14 on 17 (the name alone in its key); 16 on 18 (the count on the name sheet); and the two struck lines of `no-room-again`, 15 on 20 and 14 on 18.

## One line for each thing the designer says it did

1. **The growing pile: holds, with the limit in the verdict.** 18 high at 9, 27 at 25, 35 at 99, 43 at 512. Never shorter or lighter. In its place. 300 against 444.
2. **The exact count: as claimed but for "300 is its fullest".** It has no ceiling once dropped messages count.
3. **The joined scenes: cured,** by pixel. Two leftovers of 1 px.
4. **Crimson at hue 344: as claimed,** 12.9. It cost teal against crimson about 5, and made crimson against grey weak for people missing red cones.
5. **Four pairs under 0.12, the lowest 3.06: as claimed.**
6. **The promise at 200 %: as claimed.** The two sentences above it are now what is cut.
7. **No knot or tick meets a pile: true,** 0 in 25 scenes with a pile, both appearances.
8. **The foot is not a count: true in the default.** In the exact way it still is.
9. **An arrival while reading back: cured.**
10. **The notes: mostly.** Section 8.

## Faults of the scaffold, for the lead

- **No scene shows fewer than nine messages below the view,** or the view at the oldest message a phone holds. Both are where the drawing misdraws.
- **Both long scenes show the growing pile at its stillest:** 512 and 329 are both six courses. A scene three screenfuls back would show what scrolling does.

## What I could not check

- Anything on a phone, and anything that moves. The conveyor is still words.
- Whether a person reads a third of a millimetre of grey bar at arm's length.
- Text at 200 % on a phone. My probe doubles the text and keeps the boxes.
- Colour blindness by a person. The figures are a model's.

## Pictures and tools

- `docs/plans/ui/round2/critique/e/round3-recheck-2-pictures/sheet-light.png` and `sheet-dark.png`: both sheets, at 1.5.
- `...\round3-recheck-2-pictures\close\`: the head corners of six scenes at four times and at the picture's own size; the join at eight times; the two joined gutters.
- `...\round3-recheck-2-pictures\probes\`: the long conversation at 16 scroll places, with its heads and its feet cut out; the foot under nine; the first screen and the bar at 200 %.
- `...\round3-recheck-2-tools\recheck2.js`: reads the new pile, makes one long evening, sweeps arrivals and scrolling for both stacks, weighs the corner, and reads a column of the page. `column.ps1` reads a pixel column of a picture as runs of colour. `colours-recheck-2.py` is described above. `direction-css-stripped-recheck-2.txt` is the stylesheet with its typeface cut out, for reading.
- Run unchanged: `tools\measure.js`, `tools\probe.js`, `tools\strip_css.py`, `round3-tools\measure3.js`, `round3-tools\probe3.js`, `round3-tools\colours.py`, `round3-tools\zoom.ps1`, `round3-recheck-tools\recheck.js`, `round3-recheck-tools\colours-recheck.py`.

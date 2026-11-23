# Critique of direction D, "Ledger" (round 2, no hue)

Written by the critic of direction D (Claude Fable 5.2), 2026-11-14, for the lead. The numbers behind every line are in `docs/plans/ui/round2/critique/d/measurements.md`, written before the designer's notes were opened. Both sheets were measured by script and every one of the 56 frames was looked at. Judgements are the critic's own.

## The verdict in three lines

1. **Does it do what the owner asked?** Seriously different: yes, in the 94 pixels at the top and in what is absent (no colour, no rounded shape, no pill, no card in the conversation). Not generic: mostly, but its buttons and its empty pages borrow two stock signs, corner brackets and dashed boxes. Usable: yes for sending, finding your own name and closing; four things would have to be told (under "Is it still usable").
2. **Its one idea:** the room is read off a black strip of instruments, its start time on flap tiles, a ruler for how far it reaches and tally strokes for its people, and everything under the strip is left bare.
3. **Would I show it?** Yes, once the first five items below are fixed, and with the owner told that the members control shows a tally and no members' marks, which is not the layout they settled.

## Must fix before the owner sees it

In order of how much each would cost the direction in front of the owner.

1. **The reader's own mark is a pause sign.** In 13 of the 21 scenes with a room the reader's cue is 6, which draws two upright bars; framed in a square, as the reader's mark always is, it is the pause button. It sits on the name control at 18 px, on every own line at 16, and at 44 px beside the name in `name-open`. Other marks in the set are also signs a person already knows: the hollow square is an empty checkbox, three bars a menu, the plus "add", the slash a pencil, the T and the L letters. In the members list (`members-open`) the column reads as a settings list. Picture: `docs/plans/ui/round2/critique/d/close-marks.png`. *Cure:* take out every shape that is already a control's sign or a letter, at the least two bars, hollow square, three bars, plus, T and L.
2. **Two members share a mark in a room of 17, and the two most alike marks belong to people who speak one after the other.** `merged-in`: 17 members, 16 shapes; cues 0 and 18 both draw the solid square, so the last arrival in the card's row wears Breezy Falcon's mark. `busy-twelve`: the solid square and the disc differ by 0.18 on a 16 by 16 grid (the next pairs are 0.21, 0.27 and 0.29; every other pair is 0.33 or more), and they are Breezy Falcon and Sunny Kestrel on consecutive lines. *Cure:* more than 18 shapes (the scenes' cue numbers reach 18), and drop one of square, disc and quarter.
3. **The tiles read as a clock that is wrong.** "16:02" stands on tiles at the top left (x 16 to 97, y 46 to 74) directly under the phone's own "16:40" (y 0 to 40). No word says it is when the room began. In `keyboard-open` and `moved-typing` the age beside it is dropped and the tiles stand alone. *Cure:* keep the age with the tiles in the keyboard row, and ask the lead for one word for "began", as a request in the notes.
4. **Send with nothing typed is 1.46 to 1 against the page** (1.48 in dark), in 17 scenes. It is the control's whole shape, and the floor for a control's edge is 3. The notes argue the word carries it; the word says what it is, not where it ends. *Cure:* a 2 px ink edge, or a darker grey. By calculation `#888888` gives 3.06 against the light page with the ink label at 5.3, and `#6a6a6a` gives 3.0 against the dark page with the label at 4.7; neither was drawn.
5. **Leftovers on the empty plate.** With no room the plate still draws one hollow rung, 4 by 10, beside the tiles, and one 2 by 10 tick at the right edge. They are in all 7 scenes without a room, `before-location` first, and the tick alone in `left-alone`. They read as specks of dirt. *Cure:* a whole blank instrument or nothing.
6. **A long name as the reader's own breaks the top bar.** Not in any scene: `long-names` gives the 40-character name to another member. Handed that name as the reader's, the direction's own `render` draws the name control 62 tall in a 52 row in `busy-twelve`; 80 tall in `keyboard-open`, from 15 above the plate to 11 below it, with the long word 32 over the members control; and 49 over it in the room of 200. Picture: `docs/plans/ui/round2/critique/d/close-long-own-name.png`. *Cure:* let the word break, plan for two lines, and let the members control give way before the name does.
7. **The facts line has nothing to spare.** In `two-hundred` the age and the reach sentence are 24.0 apart, the least the layout allows, and the reach column ends 1.2 past its row. An ordinary room has 38 to spare at 412 wide, so the line stops fitting on a phone under about 374 wide, and the old room at the cap on anything under 412. Nothing in the line wraps or shrinks. *Cure:* let the reach sentence go under its bar, or yield, when the line is full.
8. **Four things hang outside their parent,** which the rules say Android cuts: the old room's plaque, 5 left of the facts row, which is exactly its left edge (`two-hundred`, `reading-older`, `members-open`); the crosshair, drawn at 1.375 times its box, 24 above its holder (`finding-position`, `permission-refused`, `no-position`); the tally's cross bar, 1.2 each side (84 gates in 18 scenes); the two cuts of the broken scale bar, 2.2. *Cure:* padding on the parent, or a box the drawn size.
9. **Two notices can want the same place.** The connection band and the arrivals strip both start at the top of the conversation. Together (not in a scene; tried through `render`) the strip, 61.6 tall, lies wholly over the band, 41.6 tall, and "Connecting to the server…" is hidden. *Cure:* stack them.
10. **The members control shows no members' marks.** The settled layout is "a single control that shows a few members' marks and the count". This one shows tally strokes and the two counts. The designer says so in the notes and gives the reason. *Either* add two or three marks, *or* the lead tells the owner when showing it.

## Weaknesses that are the direction's nature

- **The largest thing in the top bar is the fact a person needs least.** The start minute is set in 23 px digits on tiles. The app's first answer, how many people are here, is 15 px condensed in the far corner, and "11 here" is hard to read at the size of the pictures.
- **Five gauges in 94 pixels.** Tiles, plaque, rungs, scale bar and tally, beside two controls. A rung is 4 by 10 and counts doublings; nobody will read "38 minutes" back from six of them. In a room over 25 a solid square stands for 25 people, which has to be told. The words beside each gauge do the work, so two of the five (rungs, the small scale bar) are close to garnish at this size.
- **Without hue there are 18 marks, and no more.** A colour-and-shape pair multiplies; a shape alone does not. In the room of 200 each mark is worn by 11 or 12 people, and at 14 px in the dense conversation they are a texture. Names carry who is who there.
- **The empty pages look like a wireframe.** A dashed box is the usual sign for "something goes here". The plate with no room is dashes and dashed boxes, and it is the first thing a new person sees (`before-location`), before they know what a room is. The idea is right (the same instruments, empty); the drawing reads as unfinished.
- **A button is four small corners.** Each tick is 8 by 8 with a 2 px stroke. Contrast is fine (16.4 on the page, 6.9 on the plate), but it is the quietest thing on its page. In `permission-refused` "Open settings" is the one thing a person can do and the least visible thing there.
- **The split through the digits** is a plate-coloured bar across every numeral. At 17 by 28 the numerals survive it. It is the one place where the look costs reading, and the designer flags it.
- **Notices cover the newest messages until closed.** This is the settled layout, but here the card's fill is 1.10 from the page, so a half line of text shows sliced above its edge (`name-changed`, `merged-in`), and the two newest messages are under it.
- **In dark the plate nearly joins the page:** 1.29 to 1, with an edge rule at 1.43. The strip that holds the idea is weakest where a phone is used most.
- **Larger text and narrow screens.** The top bar's rows have fixed heights (40 and 52), the instrument text does not wrap, each tile clips its digit. It is the first thing to break at 200 % and at 320 wide. Not measurable here.
- **"Nearest room" shows how many people are in it** (four strokes and "4"), which the sentence does not say. What that block may give away is the owner's open question.
- **Close for both sheets is only at the top right,** the far corner for a thumb. The system's back also closes on Android.

## Strengths

- **No hue, kept completely, and nothing is left to tone alone.** Every colour in both appearances has equal red, green and blue (27 values in the CSS: 13 tokens in each appearance and one shadow; and every computed colour in 56 frames). Every pair of states has a shape and words: four message glyphs, three Send shapes, solid and dashed field, solid and hollow strokes, four connection bands.
- **Contrast and targets pass everywhere measured.** No text below 4.68 (1,478 pieces in each appearance). 111 pressable things, none under 48 by 48, none nearer than 8.
- **The top bar is smaller and the conversation larger than round 1.** 134 with the status inset against 169; 94 with the keyboard open. The conversation keeps 458 of 615 with the keyboard open (round 1's best was 455), and shows 12 whole messages in the busy room, 22 in the room of 200 and 8 with the keyboard open: the top of round 1's range in each.
- **The tally is the best invention here.** One stroke per person, hollow for away, bundled in fives; it reads at a glance in a small room, an arrival is literally strokes added (`people-changed`), and it has one home at full size: 165 solid and 35 hollow strokes at the head of the members list.
- **Being moved is told well.** The card at the composer has the sentence, the old name struck with its old mark, the new name with the framed mark, and a Close; the name in the top bar and the tiles change with it; the half-written message is kept (`moved-typing`).
- **Each page before a room has its own picture and its own sentence:** gapped, struck and dashed crosshair, large empty tiles, the stub of the room just left, and the nearest room with a compass box, with no map.
- **The conversation is plain and reads well.** One edge at 48 for all 445 messages measured; 16 on 22 in the system's face; the frame and "(you)" find the reader's own lines without a colour.
- **The rules are kept to the letter where it matters:** no word of the designer's own, no character used as a mark, boxes and borders only, one shadow, nothing moving.

## Contradictions with the designer's notes

| The notes say | Measured |
|---|---|
| "No two alike in a room of 18 or fewer" | `merged-in` has 17 members and two solid squares (cues 0 and 18) |
| The contrast table is "every pair that carries text or meaning"; "the thinnest is faint on the dark sheet, 3.30" for a mark | The away count on a pressed control (the plate's grey on a tile) is not in the table: 5.09 light, 4.68 dark, the lowest text on the page. It passes |
| The quiet Send against the page is "1.5 in light and 1.4 in dark" | 1.46 and 1.48 |
| Quiet Send: "its edge carries nothing" | It is the control's only edge |
| Checks: "no text element wider than its box, nothing outside the frame" | True of the 28 scenes. Four things are outside their parent (item 8), and the reader's own long name was not tried (item 6) |
| Marks are "12 px in notices" | 14 in the "moved" card, 12 in the rows of arrivals |
| Self-test 7: nothing has to be told | Four things, below |
| Dark: an edge rule "so the two stay apart" | 1.43 against the page |

Agreed: every button size, the heights and the message counts, to within a pixel, and the 14 of the notes' 24 contrast figures that I measured or worked out again. The other 10 I did not check.

## The judgements round 2 asks for

**The self-test,** put to `busy-twelve` (busiest) and `before-location` (emptiest).

| | Busiest | Emptiest |
|---|---|---|
| 1. Any of fifty apps? | The strip: no. The page under it: yes, by design | Nearly: a black bar of dashes, a heading, a black button |
| 2. Anything the tool gives first? | Square corners and 2 px black rules are what a model reaches for when told "no pills" | Dashed outlines for "empty" and "off" are the stock sign |
| 3. One idea, in one place? | Yes, and it can be pointed at. But inside the strip five gauges share the boldness | The strip is empty, so the idea is a row of blanks |
| 4. Does grouping need cards? | No | No |
| 5. A listed opposite taken? | **Half.** No hue was the order, not an escape. But what was chosen inside it, no corners, ruled lines, bracketed buttons, is the "hairlines and no corners" cluster with a technical-drawing accent | The same, more plainly: with the instruments blank only the cluster is left |
| 6. Messages hard to read? | No: 16 on 22, the system's face, 16.4 to 1 | None shown |
| 7. Must anything be told? | Yes, see "usable" | No: one button, labelled |
| 8. Movement? | None | None |
| 9. Punishes absence? | No. The rungs reward a room, never a person | No |
| 10. Unhappy states neglected? | No; each has a shape and words | Cared for, but item 5 above is on this page |

**Would the owner call it seriously different?** From round 1, yes: nothing of what they named is left. With the words covered, the strip could be no other chat app; the page under it could be any. After ten seconds a stranger would remember **a black strip like a station's departure board, with tally marks where the avatars would be.** The risk is the other reading: a developer's dashboard, or a wireframe.

**Is it still usable?** A first-time user of 16 can send (a ruled line that says "Message" and a block that says "Send"), find their name (a sentence, top left), and close what opened (the word "Close"). They would have to be told: (1) that the time on the tiles is when the room began; (2) that four corner ticks mean "press", above all on "11 here", which opens the list and says nothing of it; (3) that the framed mark is them and is not a pause button; (4) what the rungs and a 25-person square are.

**Does an old room look worth something?** Barely. Youngest in the scenes: 20 seconds, no rungs, bare tiles (`quiet-two`). Oldest: 2 hours 35 minutes, eight rungs and a 2 px frame round the tiles (`two-hundred`). The doubled frame needs 4 hours 16 minutes and is in no scene; drawn through `render` it is a slightly heavier frame (`docs/plans/ui/round2/critique/d/close-older-rooms.png`). The rungs stop at 11, about 17 hours, so a room three days old looks like one of 17 hours. Age has the best place on the page, and little to show for it.

**Could a logo be made from it?** Yes. The tally gate, four strokes and one across, is five people counted together, which is what the app does; it is drawn from boxes already and holds at 14 px. The designer proposes the blank tiles, "--:--"; a flap clock belongs to every station and clock app, the tally to this one.

**Where it tips over.** The split through the digits. Rungs too small to read. The pause-shaped mark. Dashed boxes on every page without a room. And on the hundredth viewing, the 200-stroke tally is three rows to pass before the list starts.

## The judgements round 1 asks for

**State by state.** All 22 are told within a second except as noted.

| State | Scene | Finding |
|---|---|---|
| 1 First open | `before-location` | Told. The blank plate above means nothing yet |
| 2 Looking | `finding-position` | Told three times: band, lead and sub-line all end in "…" |
| 3 Refused | `permission-refused` | Told; settings offered, no "try again". The button is too quiet |
| 4 No position | `no-position` | Told |
| 5 Room not yet known | `finding-room` | Told; does not look like "nobody near" |
| 6 Nobody near | `no-room` | Told; no estimate; the nearest room has a place. The empty dashed square says nothing |
| 7 Just placed | `quiet-two` | Good: the plate fills in, and a card says with how many |
| 8 Quiet room | `quiet-two`, `moved` | Told, plainly |
| 9 Talking | `busy-twelve` | Good |
| 10 Very large | `two-hundred` | Good: counts, and the list a press away |
| 11 Came or went | `people-changed` | Quiet, outside the stream. At the far end of the page from where a reader looks |
| 12 Merged | `merged-in` | Told, with who came; covers two messages |
| 13 Moved | `moved`, `moved-typing` | Good |
| 14 Room ended | `no-room-again` | Good: differs from state 6 by the stub |
| 15 Alone | `left-alone` | Told, in bold, at the top; the composer below gives no sign |
| 16 Own message | `busy-twelve`, `busy-twelve-failed`, `people-changed` | Good |
| 17 Reconnecting | `reconnecting` | Told; the room stays |
| 18 Offline | `offline` | Told; Send looks off |
| 19 Opened elsewhere | `replaced` | Told; "Use it here" |
| 20 Name | `name-asking`, `name-changed`, `name-no-more`, `name-open` | Good; the name never leaves the page |
| 21 Keyboard | `keyboard-open` | Good |
| 22 Large text, narrow | none | Not measurable; items 6 and 7 |

**Principle by principle.** 1 kept. 2 kept, except item 9. 3 kept. 4 kept. 5 kept. 6 kept for the name; the second cue is a shape only, 18 of them, with items 1 and 2. 7 kept; see "nearest room". 8 not judged. 9 kept, to the limit. 10 kept low on the page; both sheets and their Close are high. 11 nothing costly drawn. 12 passes what can be measured; the top bar is the risk at 200 % and 320. 13 kept below the plate; the plate adds four gauges.

**Where no app is a guide.** The room changing under a person: strong, at the composer, and the tiles change too. The name changing: strong. Empty as the normal state: the right idea, drawn as a wireframe. The room's size as a place: a ruler and a sentence, but the ruler is 10 to 34 px long in every room except the capped one. Strangers who can see each other: nothing here places anyone.

**Its bet and its risk.** No bet was handed to me for D; its task was no hue. The risk of that task is that people, states and controls stop being told apart. States: answered fully. Controls: answered, quietly. People: answered up to 18, less well than a direction with colour could.

**Can it be built?** Yes: boxes, borders, turns and one font file. Would not survive as drawn: item 8; a dashed border on one side only (the off field, the reconnecting band, the blank name line), which nothing has shown draws alike on both phones; a 2 px strike through the old name (the rules' list of text styles has no thickness for it). And the tiles have four digit places: a phone on a 12-hour clock has nowhere for "PM".

**Does it meet the standard?** The conversation and the composer do. The top bar is short of it in hierarchy (the least-needed fact largest) and in size (gauges too small to read). The pages without a room are short of it in finish. To a person of 14 to 22 it will read either as a station board or as a developer's tool; nothing in it is childish.

## Faults of the scaffold, the words or the brief

- **No scene gives the reader the 40-character name,** so no picture tests the one name that is always on the page.
- **`merged-in` has 17 members and cue numbers up to 18;** `people-changed` has 13 and numbers up to 13. `RULES.md` says a set of N repeats none until a room has more than N members, which holds only if freed numbers are used again.
- **Both scenes without a room carry the same nearest room** (1.8 km, north-east, 4 people), so nothing shows that block changing.
- **No room in the scenes is older than 2 hours 35 minutes,** though "old rooms will be something of value" is one of the things to judge.
- **There is no word for when a room began,** apart from inside the app's long sentence in `model.say.room`. A direction that shows the start time has no label to give it.
- **`finding-position` and `finding-room` carry the same two sentences,** in the other order.

## What I could not check

- Text at 200 % and a screen 320 wide; reasoned from the CSS and one measured gap.
- Anything on a phone: the marks at a phone's density, the split digits at real size, a pressed look, a flap turning.
- The doubled plaque, the long own name and two notices at once exist only in my own renders from changed models, not in the designer's scenes.
- How the nearest-room block looks with any other distance, direction or count.
- I did not see the other two directions, nor round 1.

## Files

In `docs/plans/ui/round2/critique/d/`: `measurements.md`; `measure.js` and `measure2.js` (the scripts); `sheet-light.png` and `sheet-dark.png` (my own pictures of both sheets); `rows\` (each sheet cut into rows of three frames); `close-plates.png` (the top bar in five scenes, twice size); `close-marks.png`; `close-long-own-name.png`; `close-older-rooms.png`; `sheet-light-with-tests.png` (the light sheet with my test renders under it, cut off at the picture tool's height limit); `crop.ps1` and `stack.ps1` (the tools that cut the pictures).

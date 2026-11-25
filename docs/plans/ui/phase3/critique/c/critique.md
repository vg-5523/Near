# Direction C, "Signal": critique

By the critic of direction C, 2026-11-14, for the lead. Measured on data hash `2c9d1e9a`, 27 scenes, light and dark, with `direction.js` of 12:04 and `direction.css` of 12:05. Every number is in `measurements.md` beside this file, with how it was taken. The designer's `NOTES.md` was opened only after that file was written.

**In one paragraph.** Every number the scaffold can measure passes: 92 touch targets, 672 lines of text and every mark, in both appearances, and no rule is broken. The direction's best work is on the brief's hardest moments: being moved, and the person's own name. Its faults are of one family: the page is a stack of fixed regions round the conversation, and each region takes height when it speaks. That moves or cuts what a person is reading, and on a small phone or with large text it pushes the composer off the page. The second thing the owner should know is that this direction says how many people are here and never who, at any room size, without a press.

"Probe" below means a state the 27 scenes do not hold, drawn in the browser's memory by calling the direction's own `render` with one thing changed. No file was changed. A probe is evidence about the direction's code, not a scaffold scene.

## Must fix before the owner sees it

Ordered by how much each would mislead the owner. All can be cured inside the designer's folder.

1. **The keyboard open with anything in the dock or the band: the answer to the direction's own risk is not drawn, and the code does not do what the notes say.** `direction.js` gives the dock a class `c-dock-compact` when the keyboard is open; `direction.css` has no rule for it. The notes say "on the keyboard the dock would collapse to a single line". Probes, at the scaffold's frame (page 615): `moved` with the keyboard, dock 143, conversation 304; `offline` with the keyboard, panel 230, conversation 318 and 4 messages. On a 360 by 640 phone with a 280 keyboard: `moved`, the dock is 185 and **the composer ends 39 px below the page, under the keyboard**; `offline`, the conversation is nothing but its padding and the composer ends 4 px below. Pictures: `probe-keyboard-light-row1.png`, `probe-small-phone-light-row1.png`. *Cure:* a one-line dock and a one-line band for the compact page, and a rule that the dock and band give way before the composer does.
2. **`reading-older`: the "14 new messages" pill takes 56 px from the conversation.** The stream is 573 high there and 629 in `two-hundred`. The pill exists so that what a person is reading does not move (principle 4); as drawn, its arrival moves or cuts 56 px of it. *Cure:* float it over the stream's bottom edge, positioned inside the page, so the list keeps its height.
3. **`people-changed`, `left-alone`: the panel grows by 54 to 58 when someone comes or goes** (197 to 255 and 254). The notes say the lines last as long as the room state does. In a room of 200 the state changes constantly, so the panel would step up and down and the conversation's top edge with it. *Cure:* give the line a place that is always there, or let it stand in for the reach phrase for a moment, so arrivals never change the panel's height.
4. **The wait page's figure stands at seven different heights in seven scenes:** its top is at 231, 299, 272, 310, 326, 313 and 282. On an ordinary start (`finding-position`, `finding-room`, `no-room`) it goes 299, 326, 313 inside a few seconds. *Cure:* fix the figure's top and lay the words out from a fixed line under it.
5. **`replaced`: the only thing a person can do is at the top left.** "Use it here" is at 26, 133, 117.5 by 48, on a page 915 high. Principle 10: nothing essential only in a top corner. *Cure:* put it where the composer was, beside "Nothing can be sent from here."
6. **Text at 200 % (probe; an approximation, every font size and line height doubled).** `before-location` needs 1,020 of 915 and does not scroll: **"Continue", the screen's only control, ends at 980.** `moved`: dock 460, the composer ends 44 px below the page. `offline`: panel 741, no message in view. Picture: `probe-text200-light-row1.png`. *Cure:* let the wait page scroll, or drop the figure when the words need its room; give the dock and band a largest height and let their own text scroll.
7. **`name-asking`: the dock card reads "Another nickname" beside a dotted ring.** It looks like a control that is off, is not a control, and says nothing is happening. The designer says so too. *Cure:* drop the card. The same ring on the name row already says it. List the missing sentence as a request.
8. **Alone, with the keyboard open (probe): the compact panel reads "1 here" and no longer says "A message would reach nobody."** That is the moment the sentence is for. The arrivals lines are dropped the same way. *Cure:* the dock is just above the composer and empty; say it there.
9. **Five numbers in the notes are wrong** (listed under "Contradictions"). The owner will read "12 to 14 message groups"; the picture shows 9.

Seen in the pictures, not measured, and quick to cure:

10. **Send's resting look is a dashed outline,** in 18 of the 19 frames that have a composer. A dashed edge on the most used control reads as unfinished. A solid edge with no fill, against the filled look when it is on, is still not colour alone.
11. **Dark: a sheet is told from the dimmed page by 1.16:1, a 1.41:1 hairline and a shadow that cannot show on black** (`members-open`, `name-open`). The rules ask a sheet to stand apart without its shadow. *Cure:* the control-edge colour (3.83:1) on the sheet's top edge.
12. **`name-open`: the name breaks across two lines,** "You are Curious / Otter here.", because "Close" takes 88 beside a 26 px sentence. Give the sentence the full width.
13. **The pressed look the notes describe for the two panel rows** is the `line` colour as ground: 1.17:1 against the panel in light, 1.24:1 in dark. A press would not be seen to be answered (B1).
14. **The cue's seed:** the model now has `room.id`. Use it in place of the start time.
15. **The notes' list of characters used as marks** leaves out "·" (`members-open`), and the rules now ask which icon each stands for.

## Weaknesses that are the direction's nature

What the owner should be told when comparing.

1. **Who is here is a number.** The panel has 157 px and spends it on a 40 px count, the reach phrase and the person's own name. No other member's name or mark is on the page until they write, at any room size: in `quiet-two` the page says "2 here" and not who the other one is. The brief asks for who is here "one glance away" (principle 5), and the structure's state 8 for "who is here" at once. Here it is one press away. In a room of four in one classroom, the case the brief says to judge hardest, this direction tells the least.
2. **The conversation's box changes size whenever anything happens.** A band at the top takes 55 to 153; the arrivals lines 54 to 58; a dock card 51 to 143; the pill 56. Items 2 and 3 above can be cured. The rest is what "takes no space when empty" means: a dock that takes no space when empty takes space when full.
3. **It costs height all the time.** In `busy-twelve` the conversation gets 629 of 915 px and shows 10 of 25 messages; with the keyboard open, 455 of 615 and 7. Every message from someone else carries a name line, so one line of talk costs 60. When something is wrong the cost rises: `offline` 492 and 6 messages, `replaced` 476. On a 360 by 640 phone (probe): 354 and 5 messages, and 178 and 2 with the keyboard.
4. **Trouble is said at the top, and the hand is at the bottom.** `offline` is told in a band some 750 px above the composer, and nothing at the composer changes. With a draft typed, Send is drawn filled while offline (probe).
5. **Member marks do little.** They are 8 to 14 px, and there are 21. The pictures flatter them: the busy room's 11 others drew 11 different marks, which happens in 4 rooms of 100. `moved` is the ordinary case: 5 others, two on the same mark. In the room of 200, up to 16 members share one. The direction was asked for marks "as quiet as it can make them", and this is the result.
6. **The dock shows one thing, and every card waits for "Close".** Nothing drawn or written says when a card leaves by itself, or what happens to a second thing that arrives while one is up. The order puts "14 new messages" above "You are now Jovial Marten", so while a person reads older messages a name change is not announced: the name row reads the new name, and all that says it changed is a tint at 1.13:1.
7. **It reads as an instrument more than a place to talk.** The largest thing on every room screen is a number; beside it are range rings, and above it status bands. That is the bet, honestly kept. For people of 14 to 22 it may read as a monitor. The rings also put a dot for "you" at the centre of a range figure on the page that says "Nobody is shown where you are"; nobody else is ever drawn on it, but it is the nearest thing to a map in the three directions' brief, and the reach disc's scale is a log scale nobody is told about (150 m is drawn at half the radius of 1 km).
8. **The refused too-long message is cut to 4 lines of 16.** The designer says so. It is the person's own text, there is no "Try again" on it, and nothing drawn shows how to get the rest back.
9. **Type has 12 sizes and 6 weights** (11, 13, 14, 15, 16, 17, 18, 20, 22, 24, 26, 40; 400, 600, 650, 700, 750, 800). Six sizes lie between 13 and 18. It holds together in the pictures; it is not a scale a build can keep.

## Strengths

1. **Being moved (`moved`) is answered completely, in one frame.** The dock card just above the composer says it is a different room and that the earlier messages are not shown; the old name is struck through beside the new one; the panel's name row is tinted; and the conversation is honestly empty, with its sentence. Lowest text contrast in the card: 5.48 light, 5.90 dark. This is the brief's hardest state and the best frame of the direction.
2. **The person's own name is a sentence that never leaves:** "You are Curious Otter here.", in all 19 full room frames, in the compact row with the keyboard open, and at the top of both sheets. The name is the only accent-coloured text on the page that is not a button. Principle 6 is kept better than a label could keep it.
3. **The accent means "yours" and nothing else.** Own bubbles, own name, own marks, the dock's edge, the filled action. No member hue is near it. A person's own lines are the only filled shapes in the stream (7.12:1 against the page), so they are found at once in the room of 200.
4. **The stream holds only messages, in every scene.** Arrivals, a merge, a move, a name change and the connection are all outside it. Principle 5, to the letter.
5. **Every measured budget passes with room.** 92 targets, none under 48 by 48, the smallest 67 by 48; no gap under 8. 672 lines of text per appearance, lowest 4.68 against 4.5 (a glyph) and 5.48 for words. Every mark that carries meaning 3.13 or more.
6. **No state rests on colour.** Solid, dashed and dotted edges; a ring, a square and a disc for the three tones; filled against outlined for delivered against failed. The one exception is the tinted name row, which the dock's words cover.
7. **Honest counts.** "11 here" with "1 away" set apart by a hollow ring; "A message would reach nobody." in the panel when alone; a delivered message shows a time and claims nothing more.
8. **A failure is put right on the message:** a dashed bubble, a mark, the sentence, and "Try again" at 100 by 48, 21 from Send.
9. **Two problems are one band.** `offline` with an unanswered report is one band with a quieter second line, not two alarms.
10. **The keyboard, at the scaffold's size, is well answered:** the panel folds to one row of 53 that keeps both facts and both controls, and the conversation keeps 74 % of the page.
11. **Names are never cut,** and at 320 wide (probe) nothing runs sideways and every target keeps its height.
12. **Clean against the rules:** no forbidden CSS, no word of its own, one shadow where one is allowed.

## The judgement, state by state

| | State | Scene | Learned within a second? | Fault |
|---|---|---|---|---|
| 1 | Before location | `before-location` | Yes: what it does, what others see, one button | At 200 % the button is off the page |
| 2 | Looking for a position | `finding-position` | Yes; dashed rings, nothing moves | |
| 3 | Location refused | `permission-refused` | Yes; "Open settings", no "try again" | |
| 4 | No position | `no-position` | Yes; blames nobody | Same figure as state 2 |
| 5 | Room not yet known | `finding-room` | Yes; cannot be mistaken for nobody near (dashed and hollow, against solid and filled) | The scaffold cannot tell it from state 2 |
| 6 | Nobody near | `no-room` | Yes; calm, no estimate, not an error | The figure jumps on the way here |
| 7 | Just placed | `quiet-two` | How many and who they are: yes. Nothing buries it | Who the other person is: no |
| 8 | A quiet room | `quiet-two` | That nothing has been said: yes | "Who is here": a count only |
| 9 | A room talking | `busy-twelve` | Yes; own lines unmistakable | 10 messages a screen |
| 10 | A very large room | `two-hundred`, `members-open` | Yes; the count, and the row that opens the list | The list is 200 rows with the 35 away at its far end |
| 11 | People came or went | `people-changed` | Yes, quietly, outside the stream | The panel changes height |
| 12 | Merged | `merged-in` | Yes; a plain card above the composer | Stays until closed |
| 13 | Moved | `moved` | Yes, all three things | With the keyboard open it costs 143 |
| 14 | Room ended | `no-room-again` | Yes, by its headline | Same figure as state 6; the two sentences repeat each other (the words') |
| 15 | Alone | `left-alone` | Yes | Lost when the keyboard opens |
| 16 | Own message's state | `busy-twelve`, `busy-twelve-failed`, `people-changed` | Yes, each on the message | The too-long one is cut |
| 17 | Reconnecting | `reconnecting` | Yes; the room still shown | |
| 18 | Offline | `offline` | Yes, at the top | Nothing at the composer says so |
| 19 | Opened elsewhere | `replaced` | Yes; no dead end | The action is top left |
| 20 | Name: asking, changed, none left | `name-asking`, `name-changed`, `name-no-more`, `name-open` | Changed and none left: yes. Own name never hidden | Asking is unclear; "none left" is said once and is gone after "Close" |
| 21 | Keyboard open | `keyboard-open` | Yes; newest message and draft both whole | Only while the dock and band are empty |
| 22 | Large text, narrow | probes | 320: holds. 200 %: does not | See must-fix 6 |

## Principle by principle

1. Open on the room: kept.
2. Knows where they stand, no dead end: kept, except that offline changes nothing where the person writes.
3. Own action answered in place: kept.
4. What is being read does not move: **not kept.** The pill, the dock, the bands and the arrivals lines all take height from the stream.
5. The conversation is for messages: kept in the stream. "Who is here one glance away": a count only.
6. Knows who they are and who is who: own name, the best of the direction. Others: kept by the letter (a name and a mark), weak in fact.
7. Honest about people and place: kept. The reach figure's scale is unstated.
8. Peer to peer: adds no words; judged in phase 4.
9. Calm: kept. One accent, nothing moving, quiet member hues.
10. Thumb first: kept for writing and for the dock. Not for "Use it here".
11. Fast: nothing drawn that costs; no more can be said from a picture.
12. Everyone can read and use it: contrast and targets kept; 200 % not kept.
13. Most things left out: kept.

## Where no app is a guide

- **Nobody chose the room:** no welcome; "You're in a room with one other person." in the dock, once. Right.
- **The room changes under a person:** the direction's best answer, and the one place the dock earns its keep, because the news lands beside what they are typing. Its cost is the height above.
- **The name changes with the room:** said in the panel, in the dock and as old-to-new at once. Strong.
- **Empty is the normal state:** calm and honest, a figure and two sentences. It is also the screen a person will see most, and it is the plainest in the set: the lower third is bare, and the figure shifts as the state does.
- **The room's size is a place:** the phrase plus a disc that grows with the reach. It is the only drawing of size that is not a number. At 60 px beside a 40 px numeral it is a detail, not a place.
- **Strangers who can see each other:** the weakest point. A count, marks of 8 to 14 px that collide in a room of six, and names one press away.
- **A phone's browser:** nothing in the direction stands in its way; not judged.

## The bet and the risk

The bet, that the state deserves the best place on the page, is kept without compromise: the top 157 px say how many, how far and who you are. Whether a person needs that at every moment, at the price of three or four messages, is the owner's call.

The risk was height on a small phone with the keyboard open. It is answered for the panel (53 px) and for the scaffold's tall frame. It is not answered for the dock or the bands, which keep their full height, and on a small phone that covers the composer (must-fix 1). The designer saw it, wrote the class name and not the rule.

## Can it be built in React Native as drawn?

Yes: boxes, flex and absolute circles. What would not survive as drawn:

- **Eleven characters used as marks** (`›` `✓` `×` `!` `↻` `→` `↓` `◎` `+` `−` `·`). They need an icon set, which is a new dependency and a request. To my eye "◎" in the joined card reads as an eye at 15 px, which is the wrong picture for this app.
- **Font weights 650 and 750** lie between the steps of 100 that system typefaces are cut in. What a phone draws for them was not checked, and the differences between "here" (600), a sender's name (650) and the reader's name (700) are fine enough to be lost.
- **The 2 px dotted ring of 12 px** (sending, asking) is unlikely to draw as the eight even dots pictured. The dashed edge on a bubble with one corner of 6 and three of 20 needs a try on both platforms.
- **The 40 px count in a 44 px line and the 26 px chevron in a 26 px line:** their glyph boxes are 48 and 30 here. A phone that clips text to its line would cut them.
- **The dock's 4 px left bar** is one side of a rounded border in another colour and width. It is safer built as a box of its own.
- **The sheet's shadow points upward,** the kind least sure to draw alike on both platforms. See must-fix 11.
- **The field has no largest height.** A 146-character draft made it 138 high (probe); 500 characters would take the page.

## Does it meet the standard?

Close in its parts, short in its whole. Spacing is consistent (margins of 12, 16 and 20, and 8 or 9 between controls), the panel has a clear order, and the cards are tidy. It falls short of a large company's product in these places: the dashed Send; a figure and a panel that jump as the state changes; a dock card that says nothing (`name-asking`); a list of 200 with no way through it; small marks that carry little; and a first impression of a status board. Nothing in it is childish. The risk for this audience is the other one: it looks like a tool that watches a room.

## Contradictions with the designer's notes

| The notes say | Measured |
|---|---|
| About 630 for the stream is "about 12 to 14 message groups in the busy room" | 629, and **9 groups (10 messages)** wholly in view in `busy-twelve`; 10 in `two-hundred`. One group of one line costs 60 |
| With two items or an action "the panel grows by 100 to 130. The stream then has about 500" | It grows by **137** (`offline`) and **153** (`replaced`); the stream has 492 and 476 |
| Panel in the offline and replaced states "about 260 to 300 including the inset" | **334 and 350** |
| "On the keyboard the dock would collapse to a single line" | Nothing draws it: the class has no rule, and the dock is 143 (`moved`) and 68 (`merged-in`) with the keyboard open (probe) |
| "The smallest gap between two pressable things in any frame is 9" | **8.0**, field to Send, in 19 frames. The field is pressable and was not counted. It still passes |
| "Continue, Open settings 372×52" | "Open settings" is **356 by 48** |
| "Nothing is smaller than 13" | The "!" and "×" inside the 16 px marks under a failed message are 11 px (4 places) |
| Keyboard open: "the stream keeps about 459" | 455 |
| "✓ (sent; no scene shows it)" | True when written. Since the scaffold's correction, `people-changed` shows it |

Everything else in the notes that I checked agrees: the forty-odd contrast figures I have a measured counterpart for, to two decimals; every other size; and the list of app sentences left out. I did not take the rest one by one (primary text on each ground, each member hue's lowest ground); no pair I measured is below what the notes give. The notes are candid about the cut message, the weak `name-asking`, and that 200 % and 320 were not tried.

## Faults of the scaffold, the words or the brief

Met on the way; none is the direction's.

- **No scene has the keyboard open together with a change.** The brief's own hardest case is the room changing "mid-sentence", and direction C's risk is exactly this. One scene, `moved` with the keyboard open and a draft, would let all three directions be judged on it.
- **The frame is 412 by 915 only,** a tall phone. A direction's height risk cannot be seen on it.
- **Only one scene has a draft,** and it is one line. Nothing shows a long draft, or a draft kept across a move (structure, state 13).
- **Offline with a draft is not shown,** and the model hands `canPressSend: true` there. The structure says Send must not look as if it works when offline; the model says it may be pressed. No direction can be judged on it, and C draws it filled.
- **No scene opens the name with no changes left,** so the off look of "Another nickname" is in no picture.
- **The structure cites B15** (state 21); the brief's budgets end at B14.
- **`directions.md` asks C's dock to take "no space" when empty and to hold "new messages below".** That builds the movement of must-fix 2 into the direction; the designer followed it.
- **Words:** there is no sentence for "asking for another name". In `no-room-again` the two sentences repeat each other ("You're no longer in a room." then "You are not in a room."). In `replaced` the sentence says "Reload the app to use it here" above a button "Use it here". `finding-room` says "Finding your position…" after the position is found, as the scaffold's README already records.
- **The clean draw of marks in the busy room** (11 of 11 different) is chance, and every direction that hashes a cue will look better there than it is.

## What I could not check

- Anything on a phone: how the characters, dashed edges and weights draw; the keyboard and the insets; scrolling.
- **200 % and 320** only as approximations in a browser. The phone's own text scaling may wrap differently.
- **Sideways** (the brief's accessibility table): no frame for it. By the numbers, a page 412 high leaves the conversation about 126 px with no keyboard and nothing with one.
- **Pressed looks and motion:** described in the notes, drawn nowhere.
- **Announcements:** the roles are set (`status`, `log`, `dialog`, `button`); the pressables' names include the mark characters ("›", "↓"); nothing was heard.
- **How long a dock card or an arrivals line stays,** and what happens to a second thing while one is up: not drawn and not written.
- The first light run was on the older data (`8572f9b3`); it was repeated on `2c9d1e9a` with the same numbers. The mark ratios for light were taken on the older data only; they depend on the CSS, which did not change.

## Files in this folder

- `measurements.md`: every number, and how it was taken.
- `measure.js`: the measuring script. `crop.ps1`: cuts a sheet picture into rows.
- `sheet-light.png`, `sheet-dark.png`: both sheets whole. `light-row1.png` to `light-row9.png`, `dark-row1.png` to `dark-row9.png`: the same, three frames a picture.
- `probe-keyboard-light-row1.png`: `moved`, `offline` and `left-alone` with the keyboard open, and a long draft.
- `probe-small-phone-light-row1.png`: 360 by 640 with the keyboard open.
- `probe-text200-light-row1.png`: text at 200 %.

# Critique of direction A, "Stream"

Written by the critic of direction `a`, 2026-11-14, from `docs/plans/ui/phase3/critic-brief.md`. The measurements at the end of this page were written down before the designer's `NOTES.md` was opened; the report and the judgement were written after. Directions `b` and `c` were not opened.

Pictures, all on data hash `2c9d1e9a`: `docs/plans/ui/phase3/critique/a/sheet-light.png` and `sheet-dark.png` in the same folder (the whole sheets), and `docs/plans/ui/phase3/critique/a/rows/` (each sheet cut into nine rows of three frames, `light-row1.png` to `dark-row9.png`).

**In one paragraph.** The direction is sound and carefully made: nothing a script can measure fails at the size it was drawn, except the edge of the message field. Its best work is where the brief said no app is a guide: being moved, a new name, a merge. Its weak side is everything before a room: five different states share one picture, and the sentence a person needs is the quietest thing on the page. Its own bet, density, pays less than it promises: the room of 200 shows the same 12 messages a screen as the room of 12.

## Must fix before the owner sees it

Each is inside the designer's own folder.

1. **The edge of the message field is 1.28:1 in light and 1.26:1 in dark; B12 asks 3:1 for a control's edge.** Element `.a-field`, in every scene with a live composer: 18, two of them dimmed behind a sheet. Its border is `--line` on the composer's surface, and its fill adds only 1.12 and 1.10. The field that cannot be used has a better edge (5.50 and 6.41) than the one that can. Cure: give the live field a solid border in `--ink-3`, the token its "off" state already uses dashed.

2. **Five states share one picture, and the bar says the wrong sentence first.** Scenes `finding-position`, `permission-refused`, `no-position`, `finding-room`, `no-room`. The 232 px ring figure, the largest thing on the page, is identical in all five. They differ by an 18 px mark and by their sentences. Structure state 5 "must not look like nobody near", and principle 2 asks that these states "each look different and read different"; `finding-room` and `no-room` differ by three dots against a dashed ring. In `permission-refused` and `no-position` the bar's bold line is the app's old sentence ("Which room you are in is not known: the app has not been able to report your position."), and the plain sentence the state exists for sits in grey about 640 to 700 px lower, with its button. In `finding-position` three waiting sentences sit in three places, and the one that is the state ("Finding your position…") is the faintest and lowest. Cure: keep the ring figure for `no-room` alone, where it is true (nobody inside the rings); in the position states let the bar carry `say.report`, which the model already holds, and say one thing first.

3. **At 200 % text the first screen loses its only button.** Scene `before-location`, element `.a-continue`. In an experiment with all text doubled it lands at 986 to 1038 on a 915 page, and the third point is cut. The page cannot scroll. B13 asks for 200 % with nothing lost. Cure: pin the button's row and let the text above it scroll (in the picture, `min-height: 0` and `overflow: hidden` on `.a-intro-top`), and say in the notes that it scrolls.

4. **The waiting mark is three dots.** Element `.a-g-wait`, in `finding-position` and `finding-room` (first thing in the last row of the conversation, just above the composer), in the `reconnecting` band, and in `name-asking` at the right end of the own-name row in place of "›". The notes say it will pulse. In a chat, three pulsing dots at the foot of the conversation mean "someone is typing", which principle 13 leaves out; three dots at the right end of a row mean "more". Cure: another shape for waiting, a ring with a gap for instance, and keep the "›" in `name-asking`.

5. **The accent sits inside the members' colours.** By CIEDE2000 the accent is 13.1 from `m5` and 14.4 from `m4` in light, 11.7 and 11.6 in dark; the closest two members, `m1` and `m6`, are 10.7 and 9.8. In a simulation of full red-green colour blindness `m5` and the dark accent are the same colour (0.2), and `m4` and `m5` are too (1.6 in light). Some form of it affects about one boy in twelve. The accent is meant to be the app's own voice and the person's own rail (principle 9). The notes apply this very test to the two alternate accents ("m3 must change", "m1 must change") and not to the one drawn. Cure: move `m4` and `m5` away from the accent or drop them, and pull `m1` and `m6` apart.

6. **The name sheet has an empty header.** Scene `name-open`, element `.a-sheet-head`: a band about 64 px tall holding only "Close", with a rule under nothing. It reads as unfinished. Cure: no rule, and Close on the row of the mark and the name; or `sayNew.youAre` as the title.

7. **The struck mark in `moved` is not the mark the person wore.** In `busy-twelve` Curious Otter is a magenta disc; in `moved` the old name is a blue dashed square. The notes explain it: the model had no room id. It has one now (`room.id`, added while I worked; `busy-twelve` and `moved`'s `previous.roomId` are both `1794661200000-37`). Cure: work every mark out from the member's key and `room.id`.

8. **The designer's own pictures and notes are on the old data.** `docs/plans/ui/phase3/mockups/a/pictures/sheet-light.png` and `sheet-dark.png` were taken on hash `8572f9b3`; the pages are now `2c9d1e9a`. Retake them. The rules page also gained two lines the notes do not yet answer: which icon each character used as a mark stands for, and `timeShort` named as a form the app does not have.

**Worth fixing in the same pass:**

- Initials at 8 px in the 18 and 20 px marks (`people-changed`, `merged-in`, `left-alone`) cannot be read. Draw those marks without initials, or at 24.
- Initials outgrow their marks at 200 % text (33 to 42 px of text in a 32 px mark; experiment). Say in the notes that initials do not grow with the phone's text setting, since the name beside them does.
- Send is a dashed outline in the 18 healthy-room frames where nothing is typed, the same look as "cannot send at all". Across the sheet it reads as a wireframe. Keep dashed for "cannot", and give "nothing typed yet" a quiet solid look.
- "Close" on the members' list is at the top right, 153 to 201 px down a 915 page, and it is the only drawn way to close on a phone with no back button (principle 10: nothing essential only in a top corner). The grab handle (36 × 4) promises a drag that nothing says exists.
- The sentences under a failed message are 12 px, the smallest sentences on the page, and they are the ones with consequences. 13 or 14.
- The bar's surface starts under the status strip instead of running beneath it, so the strip sits on a band of the page's ground (1.07:1 against the bar in light, darker than the bar in dark).
- `role="header"` on the bar is not a role, and the list's label "Messages" is a word from neither `model.say` nor `model.sayNew`.

## Weaknesses that are the direction's nature

What the owner should be told when comparing.

- **It does not get denser as the room gets busier.** 12 messages fit a screen in the room of 12 and 12 in the room of 200 (667 px; 7 with the keyboard open, in 391 px). In the room of 200 every message is from someone new, so every message carries its own mark and name line and costs about 55 px. The grouping that makes it dense only works when one person sends several in a row.
- **Two rows never leave.** The room bar (61 px) and "You are Curious Otter here." (56 px) take 117 px in every room scene, 19 % of the page when the keyboard is open. On a short phone that is where it breaks first: a 640-tall screen with a 300 keyboard leaves about 130 px of conversation.
- **A person's own messages are told by a faint band, a 4 px rail and "(you)".** The band is 1.09:1 against the page in light (1.17 in dark). It works in the pictures; in sunlight the rail and the word carry it alone. The own name is coloured like everyone else's.
- **Changes live in the stream and scroll away.** A merge or a move is told well at the moment, then leaves with the next screenful. After that only the bar's count and the own-name row say what changed.
- **It is colourful, not calm.** Every group has a saturated 32 px mark and a bold name in the same colour. In `two-hundred` the members' colours are the loudest thing on the page, louder than the accent; principle 9 asks for members' colours to be the quieter set. And with 16 colour-and-shape pairs the cue cannot identify anyone in a large room: 20 of the 200 share one pair.
- **The most-seen screen is the barest.** `no-room` is a bold line at the top, a faint figure, and the sentence that matters in small grey at the bottom, 700 px apart. It is honest and calm, and it is what the direction was asked to be ("plainly empty"), but it will look the least finished of the frames.
- **It looks like a channel.** Marks down the left, coloured names, one column: the grammar of Slack and Discord. The designer's answers to "feels like a feed" (anchored at the bottom, people in the bar, changes as events) are real, but the first impression is still a channel being read, not people being talked to.

## Strengths

- **Being moved (`moved`) is the best single frame.** One block says, in order, that this is a different room, that the earlier messages are gone, and that the name changed, with the old name struck through above the new one. The bar and the own-name row already agree with it. The brief said no app is a guide here, and this is a full answer.
- **The person's name is always in view, where they write.** It carries the same mark as their lines in the stream, it stays with the keyboard open, and it is never shortened. A change of name is said twice, quietly: a line in the stream and a tint on the row.
- **Honest counting.** "11 here · 1 away" keeps the away apart from the here. Alone, the bar says "1 here" beside an empty slot and the composer says, where the person types, that a message would reach nobody.
- **Four message states told by shape and word, on the message.** A hollow ring, a filled dot, a "!" in a square, a "×" in a disc; the failed text greys; "Try again" sits on the line it belongs to and nowhere it could not work except offline (see the scaffold's faults).
- **Two kinds of change that cannot be confused.** People coming and going get a 1 px inset rule and a small grey line; a merge or a move gets a 2 px accent rule edge to edge and a bold sentence. Principle 5 asked for exactly this difference.
- **Reading older messages** is right: the list stays where it is, "14 new messages ↓" sits low and central, and 72 px are kept clear so it covers nothing.
- **The numbers hold.** 93 pressable things, all at least 48 high with at least 8 between. 2,247 pieces of text, none under its ratio; the lowest is 4.71. Nothing clipped, nothing overlapping, the 40-character name whole on its line. Narrowed to 320 in an experiment, nothing scrolls sideways and no target shrinks.
- **The dark appearance is its own design,** not an inversion: its lowest text is 5.81, and the own band reads better there than in light.
- **It stays inside the toolkit.** Flexbox and absolute boxes, one shadow, no effect of any kind, the system typeface. Almost everything drawn can be built as drawn.
- **The notes are honest.** About sixty of their numbers could be found on the page and every one matched mine. They name their own weak spots, including three of the ones above.

## Contradictions with the designer's notes

1. **"line, line-strong: decorative only" and "below 3, used only where they carry nothing."** The live message field's border is `--line`: 1.28 and 1.26. It is a control's edge. The paragraph on what sits below 3 lists only `--line-strong` and leaves `--line` out.
2. **"In `long-names`, Antidisestablishmentarian Hippopotamus 2 and the reader are both orange squares."** They share the colour (`m1`) but not the shape: the first is round, the reader squared. The four speakers there have four different pairs.
3. **"About 50 px each"** for a message in the room of 200. Measured: 667.4 px for 12, so about 55.
4. **The list of characters used as marks** leaves out "→", drawn in the move mark of `moved`.
5. **"Nothing should be lost" at 200 %** (said as untested). By experiment the first screen's button is lost and initials leave their marks.
6. **The pressed look** is described as the `own` tint on the bar and the own-name row. That tint on that surface measures 1.17 in light and 1.09 in dark: a press answered by something nobody can see (B1).
7. **"So it can be seen while scrolling fast"** of the own tint: 1.09 against the page in light. The rail can be seen; the tint, barely.
8. **The hash** in the notes is `8572f9b3`; the pages are `2c9d1e9a`. The scaffold changed, not the designer.

Everything else I could check agrees: every text ratio in their table that a scene draws, all eight members' colours on the page and on the own tint, every size of a pressable thing, the bar's 61 and the sheet's 132. One pair of theirs is drawn in no scene and so was not measured by me: a green (`m2`) name on the own tint, 4.57 by my own arithmetic too.

## Faults of the scaffold, the words or the brief

- **Offline cannot be judged.** The model says the composer may send while offline and gives no sentence for it, and no scene has a draft there. So state 18's "must not let Send look as if it works" can be neither shown nor broken by a direction. `mayRetry` is also true offline, so "Try again" is offered where it cannot work.
- **The app's sentence for an unknown room is still handed out.** `say.noRoomState` for a refused or missing position is "Which room you are in is not known: the app has not been able to report your position." `words.md` replaced the two report sentences beside it and not this one. In this direction it became the page's headline in two scenes.
- **No words for asking for another name** (the designer says so too). Any direction can only show a mark.
- **`finding-room` cannot differ from `finding-position`** (the scaffold's own README says why), so state 5 is the same picture in every direction, apart from the connection.
- **`replaced` gives two instructions:** the app's sentence says "Reload the app to use it here." and the button says "Use it here". `offline` ends two sentences running with "The app keeps trying."
- **One frame size.** 412 × 915 only, so B13, B14 and a short phone can be reached only by experiment.
- **`previous` holds no member key,** so in `no-room-again` the struck mark's colour cannot be the one the person wore.
- **This machine draws at 1.25 pixels to the unit,** so a 1.5 px border is drawn 0.8 px wide. Every dashed ring and hairline in the pictures is thinner than a phone would draw it.
- **Three rules arrived after the designer finished** (characters as stand-ins for icons, room for the long form of a time, nothing hanging outside its parent). The direction keeps the last two as drawn: the name row wraps, and nothing leaves its parent at ordinary text size.

## What I could not check

- Anything on a phone, and anything in React Native: how dashed rings of 18 to 28 px draw on Android and iOS, how the characters used as marks sit in their boxes, the baseline row of name and time.
- Motion, the pressed looks, and every budget with a clock in it (B1 to B10).
- A screen reader; a phone turned sideways; the web build.
- Real 200 % text and a real 320-wide or short screen. What is said about them comes from two experiments in the browser's memory and from the CSS.
- A time in its long form ("12:39:58 PM"): the row wraps, but no scene draws one.
- How the page reads once a change line has scrolled away, and what a person sees if they are moved while reading older messages.

---

# Judgement, from the pictures

Every frame of both sheets was looked at, 54 in all.

## State by state

| | State | Scene | Learned within a second? | What they can do, what must not be there |
|---|---|---|---|---|
| 1 | First open | `before-location` | Yes. A 28 px sentence says what the app does; three short points say what location is for and what others see | One button, low. Nothing else. At 200 % the button is lost (must fix 3) |
| 2 | Looking for a position | `finding-position` | Partly. Three waiting lines in three places; the one for this state is the faintest | No moving mark is drawn. The three dots read as typing (must fix 4) |
| 3 | Location refused | `permission-refused` | Partly. The plain sentence and "Open settings" are together and low, which is good; the bold line above them is the app's old sentence | No developer's screen, no "try again". Correct |
| 4 | No position | `no-position` | Partly, for the same reason | Blames nobody. Correct |
| 5 | Room not yet known | `finding-room` | Partly. Same picture as nobody near but for three dots and the words | "Must not look like nobody near": it nearly does (must fix 2) |
| 6 | Nobody near | `no-room` | Yes for "not in a room" (bold, top). What ends it is small and 700 px lower | No estimate, no invented people, no warning colour. Correct |
| 7 | Just placed | `quiet-two` | Yes. "You're in a room with one other person." under an accent rule; "2 here"; the own name | Not buried under a welcome. Correct |
| 8 | A quiet room | `quiet-two` | Yes. "No messages yet…" sits where the first message will | The field is ready. No cheering |
| 9 | A room talking | `busy-twelve`, `reading-older` | Yes. Own lines found by their band in about a second | Reading is not moved; the count is one press |
| 10 | A very large room | `two-hundred`, `members-open` | Yes: "165 here · 35 away" | Four marks, not 200. That the bar opens is said only by a grey "›" at its far end |
| 11 | People came or went | `people-changed` | Yes, quietly: a hairline, small marks, one grey line | From three people up the words collapse to a count |
| 12 | A room merged in | `merged-in` | Yes: accent rule, bold sentence, the arrivals' marks | Not hidden. It scrolls away with the next screenful |
| 13 | Moved | `moved` | Yes, all three things, in order | The stream is empty, the name row already new. The best frame |
| 14 | The room ended | `no-room-again` | Yes: "You're no longer in a room.", why, and the old name struck | Does not look like state 6 |
| 15 | Alone | `left-alone` | Yes: "1 here", and the note above the field | Says nothing of delivery |
| 16 | Own message's state | `busy-twelve`, `people-changed`, `busy-twelve-failed` | Yes, by shape and words on the line | Retry on the line. All of it at 12 px |
| 17 | Reconnecting | `reconnecting` | Yes: a quiet band; the room stays | The composer looks fully live (doubt D5, not the direction's) |
| 18 | Offline | `offline` | Yes: amber band, "!" | Nothing at the composer says offline; "Try again" is offered (the scaffold's fault) |
| 19 | Opened elsewhere | `replaced` | Yes: red band, the sentence, "Use it here" | No dead end. The bar still says "11 here" as though live, and the name row still shows its "›" |
| 20 | The name | `name-asking`, `name-changed`, `name-no-more`, `name-open` | Changed: yes. No more left: yes, in the row (12 px) and as a dashed button. Asking: a mark only | The name is never hidden. The sheet's header is empty (must fix 6) |
| 21 | Keyboard open | `keyboard-open` | Yes: the newest message 16 px clear, the draft and Send lit | Composer not covered. 391 px and 7 messages |
| 22 | Large text, narrow | none drawn; `long-names` | By experiment: 320 holds; 200 % breaks the first screen | No name is cut anywhere |

## Principle by principle

1. **Open on the room:** kept.
2. **Know where they stand:** kept in a room; not before one, where five states share a picture and `name-asking` is a mark with no words.
3. **Own action answered in place:** kept.
4. **What they read does not move:** kept.
5. **The conversation is for messages:** kept. Who is here is in the bar; arrivals are quiet; merges and moves are plain.
6. **Who they are, who is who:** kept for the person's own name. The second cue is kept in the letter and is weak in practice: 16 pairs, colours that merge under colour blindness, and an accent among them.
7. **Honest about people and place:** kept. One slip: offline and replaced leave the count looking live.
8. **One peer to another:** not judged this phase.
9. **Calm:** partly. One accent, yes; the members' colours are louder than it.
10. **Thumb first:** kept for writing, sending, retry, settings and the new-messages count. Not for "Close" on the members' list or "Use it here" (157 to 205 px down).
11. **Fast:** nothing drawn would be costly; not measurable here.
12. **Everyone can read and use it:** kept at ordinary size except the field's edge; not kept at 200 % on the first screen.
13. **Most things left out:** kept. Two things only look like what was left out: the three dots (typing) and the ring figure (a radar).

## Where no app is a guide

- **The room changing under a person.** The direction's strongest ground: `moved` and `merged-in` are unmistakable at the moment they happen. Its limit is that they are lines in a stream, so in a busy room they are gone in seconds.
- **Their name changing.** Answered three ways: the permanent row, the line in the stream, the struck-and-new card when moved. It costs 56 px always.
- **Empty being normal.** The weakest answer. Calm and honest, but the same faint figure serves waiting, refusal and failure alike, and the one useful sentence is the smallest.
- **The room's size as a place.** Words first ("Reaches about 150 m from you"), a four-ring mark beside them, and the same rings large when the room is new. Modest and correct; never about a person. The unlit rings are 1.64:1, so "two of four" reads as "two".
- **Strangers who can see each other.** Nothing in the design speaks to it beyond keeping the reach coarse and showing no map. It does no harm; it has no idea of its own here.

## Its own bet and risk

- **The bet** (busy rooms, read as much as possible) is half paid: 12 messages a screen whatever the room, and 117 px of fixed rows. The designer says so ("dense, but not maximally dense") and names the cure, the name inline before the text.
- **Risk: it feels like a feed.** Answered in behaviour, not in looks.
- **Risk: own messages least distinct.** Answered enough for the pictures, by three cues. It remains the direction where a person's own words stand out least.

## Can it be built in React Native as drawn?

Mostly yes. What would not survive untouched:

- **Dashed rings on small shapes.** "Away" is a solid ring and "left" a dashed one, at 18 to 28 px with a 1.5 px line; the "off" field, Send and the empty slots are dashed too. The two platforms draw dashes differently and these are tiny. Try them on a phone early; give "left" a second difference if they fail.
- **Characters as marks** (› ↓ → ! × ·) are stand-ins and will sit differently in their boxes on each platform. An icon set or drawn boxes are needed; the designer asks for one.
- **`border-radius: 28%`:** use a number.
- **The grab handle** implies a drag to close, which needs gesture work nobody has asked for. Build it or remove the handle.
- **The name, "(you)" and the time on one baseline in a wrapping row:** safer as one text with spans inside.
- **Initials inside fixed marks** need the text setting turned off for them, or Android will clip them.
- "14 new messages" needs the list to follow the scroll position, which the app does not do today (the designer lists it).

## Does it meet the standard?

Close in a room; not yet before one.

- **Up to it:** spacing and radii are consistent, the type scale is small and regular, the stream has an even rhythm, the two sheets and every button belong to one family, and the dark sheet is as finished as the light one.
- **Short of it:**
  - The frames before a room look unfinished beside the rest: a faint figure, a sentence at each end of the page.
  - Dashed outlines are everywhere (Send in 25 of 27 frames, the off field, empty slots, old marks, the figure). One or two would be a signal; this many read as a wireframe, a developer's sketch of where things will go.
  - The empty header of the name sheet, and the bar not running under the status strip.
  - The line where a room begins ("In a room of 4 that reaches about 100 m from you, since 16:20:30.") repeats the bar and reads like a log entry, seconds included. The words are the app's; drawing them was a choice.
  - Colour: in the busiest frames the page is confetti. It is not childish, but it is not calm either.
  - Three dots for waiting.

---

# Measurements

Written before the designer's notes were opened.

## How it was measured

- The pages were opened from disk in Chromaphore 156, headless, temporary profile: `sheet.html?d=a&appearance=light` and `...=dark`. The browser ran at a device pixel ratio of 1.25, so a 1 px border is drawn 0.8 px wide and a 1.5 px one also 0.8 px. Sizes below are CSS pixels read with `getBoundingClientRect`.
- The scaffold was corrected while I worked. The first light run was on data hash `8572f9b3`; every number below was taken again, in both appearances, on `2c9d1e9a`. Between the two the touch targets, the heights and the contrast failures did not change.
- Contrast: for every text node, its computed colour against the ground found by laying every ancestor's background over the next, by the WCAG formula. For marks, every element's own fill and border against the ground behind it. 2,247 text nodes and every box, per appearance.
- Two experiments were run in the browser's memory only, with nothing on disk changed: every frame narrowed to 320, and every text's size and line height doubled with the boxes left alone. They are marked as experiments wherever they are used. Pictures of the second: `docs/plans/ui/phase3/critique/a/experiment-text-200pct-four-frames.png` (four frames) and `experiment-text-200pct-dark.png` in the same folder (the whole sheet).

## 1. The pages are sound

| | light | dark |
|---|---|---|
| `data-ready` | true | true |
| `data-error` | empty | empty |
| `data-check` | 0 | 0 |
| scenes, frames drawn, red boxes | 27, 27, 0 | 27, 27, 0 |
| data hash | `2c9d1e9a` | `2c9d1e9a` |

No resource was fetched (`performance` lists none), no font face is loaded, the typeface is the system's.

## 2. Touch targets (B11)

93 pressable things per appearance (everything with `data-press`, `role="button"` or `role="textbox"`; with a sheet open, only what is on the sheet). **None fails.**

- Smallest height 48, smallest width 60.6 (`Close`, 60.6 × 48, scenes `members-open` and `name-open`).
- The others: the room bar 396 × 52; the own-name row 388 × 48 (61 high in `name-no-more`); the field 308 × 48; Send 72 × 48; Continue 372 × 52; Open settings 134.7 × 48; Try again 95.8 × 48; Use it here 112.7 × 48; "14 new messages" 177.9 × 48; Another nickname 372 × 48.
- Smallest gap between two neighbours: exactly 8, in every scene with a composer (own-name row to field, and field to Send). Nothing is under 8.
- Looks pressable and is not in the markup: only the grab handle on both sheets (36 × 4). It promises a drag that nothing says exists. The members' rows in the list are 44 high and carry no sign of being pressable.

## 3. Contrast (B12)

**Text: no failure in either appearance** (leaving out the page dimmed behind an open sheet, which is not there to be read: there the lowest is 3.14:1 in light and 1.82:1 in dark).

The ten lowest, light:

| Ratio | Text | Where |
|---|---|---|
| 4.71 | "Sending…", "Sent." 12 px, `#686873` on `#ececfd` | `busy-twelve`, `reconnecting`, `people-changed` |
| 4.71 | "↓" 14 px on the tinted card | `moved` |
| 4.71 (needs 3) | "›" 24 px on the tinted own-name row | `name-changed` |
| 4.72 | own name "Daring Pangolin" 14 px bold, `#00766c` on `#ececfd` | `two-hundred`, `reading-older` |
| 4.93 | the hint "Message" 15 px, `#686873` on `#f2f2f6` | 16 scenes |
| 4.97 | initials "CO" 10 px in the struck mark | `moved` |
| 4.99 | name "Mellow Capybara" `#2b7a34` on `#f7f7f9` | 15 scenes |
| 5.00 | own name in `#b02d8c` or `#c0234f` on the tint | 12 scenes, `left-alone` |
| 5.01 | own name in `#a84800` on the tint | `long-names` |
| 5.14 | times 12 px, `#686873` on `#f7f7f9` | 16 scenes |

Dark: the lowest is 5.81 (the hint "Message", `#9a9aa6` on `#202028`), then 5.90 ("Sending…", "Sent.", "↓", "›" on the tint), 6.41 (chevrons and the "·"), 6.92 (times).

**Marks that carry meaning.** Pass, lowest first: the "!" mark on the own tint 4.65 (light); the pending ring 4.71; member marks against their ground 4.72 to 6.07 (light) and 7.61 to 10.68 (dark); the failed rail 4.74; the own rail 5.76; the dashed "off" edges of the field and Send 5.50 (light) and 6.41 (dark); every accent mark 6.28 or more.

**Fail 3:1:**

| Ratio light / dark | Mark | Scenes |
|---|---|---|
| 1.28 / 1.26 | **the edge of the message field when it can be written in** (`.a-field`, border `--line` on the bar's surface); its fill against the surface is 1.12 / 1.10 | the 16 scenes with a live composer in full view, and the two where it is dimmed behind a sheet |
| 1.64 / 1.67 | the unlit rings of the reach mark (`--line-strong` on the surface) | every room scene |
| 1.54 / 1.80 | the quiet rule across the stream (people came or went, and where the room began) | `people-changed`, `left-alone`, and the start line |
| 1.54 / 1.80 | the dashed rings of the empty column's figure | the five no-room scenes, `quiet-two`, `moved` |

Only the first is a control's edge. The other three say nothing the words beside them do not say, so they are weak rather than wrong.

Tints that are close to invisible, each backed by something else: the own-line tint 1.09 (light) and 1.17 (dark) against the ground; the standing band against the ground 1.02 (warning, light), 1.07 (danger, light), 1.08 (quiet, light), and 1.24, 1.16, 1.19 in dark; the just-changed own-name row 1.17 and 1.09. An open sheet against the dimmed page: 3.0 in light, 1.14 in dark, where its 1 px top edge is 1.89.

**The members' colours.** Eight colours, all at one lightness (L* 42 to 45 in light, 72 to 78 in dark), which is what gives them even contrast. CIEDE2000 differences: the closest pair of members is `m1` and `m6` (orange and brown), 10.7 in light and 9.8 in dark; `m5` and `m7` 12.4 and 12.9; `m0` and `m7` 16.4 and 13.4. **The accent sits inside the members' set:** 13.1 from `m5` and 14.4 from `m4` in light, 11.7 and 11.6 in dark. Under simulated red-green colour blindness (Machado, full strength) 9 of the 36 pairs fall under 10 in light and 8 in dark; `m4` and `m5` come to 1.6, crimson `m0` and green `m2` to 4.1.

## 4. Nothing cut or covered

- No text runs outside the frame or its box, no text overlaps other text, and nothing lies over text, in either appearance. (Lines cut by the top edge of the stream are a list scrolled part way.)
- One text is shortened on purpose: the refused, too-long message in `busy-twelve-failed`, held to 4 lines of its 13 (84 px of 273) with an ellipsis at its end.
- No name is shortened anywhere. In `long-names` the 40-character name sits whole on one line with its time; names wrap rather than cut (`overflow-wrap`).
- `keyboard-open`: the composer ends exactly at the bottom of the 615 page (0 px over), and the newest message ends 16 px above the bottom of the stream. Neither is hidden.

## 5. Colour alone

| Pair of states that differ in colour | What else tells them apart |
|---|---|
| Own lines and others' lines | "(you)" after the name; the rail down the left edge |
| Sending, sent, not delivered, refused | A hollow ring, a filled dot, a "!" in a square, a "×" in a disc; and each has its sentence |
| Standing: quiet, warning, stopped | Three dots, "!" in a square, "×" in a disc; the sentence |
| A member here and a member away | A filled mark and a ring; "(away)" in the label |
| A member here and one who left, a name now and a name before | A solid mark and a dashed one; "left."; the old name struck through |
| Send on and off; the field on and off; "Another nickname" on and off | A filled or solid shape against a dashed outline; the field also says why |
| A change that matters and a quiet one | A 2 px rule edge to edge with a bold sentence against a 1 px inset rule with a small one |
| One member and another | The name; initials; round or squared. Colour has eight values and shape only two |
| The reach mark's lit and unlit rings | **Colour only** inside the mark; the words beside it say the distance |
| The own-name row just after a change | **Tint only** on the row; the line "You are now Jovial Marten." in the stream says it |

Nothing that matters rests on colour alone.

The second cue, counted: 16 colour-and-shape pairs. In the room of 12 the six people who speak have six different ones. In the room of 200 the 31 speakers on the page share 14, six of them the same pair (round, `m0`), and in the full list the largest group with one pair is 20 members; three times two members have the same pair and the same initials.

## 6. Height

| Scene | Page | Bar | Conversation | Composer block | Messages wholly in view |
|---|---|---|---|---|---|
| `busy-twelve` | 915 | 60.8 | **667.4 px** | 146.8 (with the 24 inset) | **12** of 25 |
| `two-hundred` | 915 | 60.8 | 667.4 | 146.8 | 12 of 42 |
| `keyboard-open` | 615 | 60.8 | **391.4 px** | 122.8 | **7** of 25 |

The row that says "You are Curious Otter here." costs 56 px (48 and an 8 gap) in every room scene, the keyboard open or not. Standing takes more when it speaks: 39.8 (`reconnecting`), 58.8 (`report-unanswered`), 77.8 (`offline`), 114.8 (`replaced`, leaving 552.6 for the conversation).

## 7. The rules

- CSS: no grid, float or table; no gradient, blur, filter or blend; no hover or other state selector; no pseudo-element; no image, URL or font file; no transition or animation; no transform; no opacity. **One shadow**, on the two sheets (`0 -6px 24px rgba(0,0,0,0.18)`), which also have a top border and a dimmed page behind. Every rule is scoped under `.dir-a`.
- Three literal departures from "display is only flex, none or contents", none visible: `display: block` on the dots of two glyphs (lines 108 and 120) and `display: -webkit-box` for the 4-line cut (line 180), which is how a web page says `numberOfLines`.
- One thing to check against the installed types: `border-radius: 28%` on the squared marks (line 86). A number does the same.
- Script: reads `model` and `env.insets` only. No clock, storage, window size or scene name.
- **Words.** Every sentence on screen is in `model.say`, `model.sayNew` or the model's lines and labels, unchanged. Four sentences are drawn a sentence at a time in different places (`introLocation` as three points; `noRoom` half in the bar and half in the column; `moved` and `roomEnded` as a bold first sentence and a second). Not from the model: the initials in the marks, the characters `›  ↓  →  !  ×  ·`, and one label a screen reader would say, "Messages", on the list. The room bar's `role="header"` is not a role that exists.
- Type sizes drawn: 8 (9 texts: the initials in the 18 and 20 px marks of `people-changed`, `merged-in`, `left-alone`), 10, 11, 12, 13, 14, 15, 16, 17, 20, 24, 28.

## What the scaffold cannot measure

**320 wide (B14).** By experiment, frames narrowed to 320: no sideways overflow in any scene, no target under 48, no gap under 8. What gives first is height: the reach line wraps and the bar grows from 60.8 to 75.6; the sentence in an "off" field wraps and the field grows to 67.6; with the keyboard open the conversation falls to 357 px and 6 messages. The frame is still 915 tall there. On a phone that is also short, the fixed parts decide: with the keyboard open they are 183.6 px plus the top inset, so a 640-tall screen with a 300 keyboard leaves about 130 px, two messages.

**Text at 200 % (B13).** By experiment, all text doubled, boxes left alone:

- **`before-location`: the Continue button leaves the page.** It lands at 986 to 1038 on a 915 page, and the third point is cut. The page has no way to scroll. This is the first thing to break and it is the one control on the app's first screen.
- **Initials outgrow their marks**: 33 to 42 px of text in a 32 px mark, 21 to 34 in a 28. The four marks in the bar run together. On Android, which clips, they would be cut.
- The bar grows to 132.6 (180.6 in the room of 200), the composer block to 202.4, and the conversation falls to 540 px and 5 messages; 222 px and 2 messages with the keyboard open; 231 px and 1 message in `replaced`, where the bar and standing take 399 px.
- Nothing else is lost: no sideways overflow, no target under 48, nothing closer than 8.

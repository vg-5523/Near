# Phase 4: building Lineage into the app

**A note added at the handoff, 2026-11-23 (the lead).** This plan is still the plan for every part of the look that is not built. Its lines about what is landed, landing or being built stopped being kept on 2026-11-15, and where it says something waits on "the owner's queue", that page is gone. `docs/HANDOFF.md` has what is on `main` now, the four tasks that are built and not landed (S1, C1, B1, and B2 with B3), and what is not built. Nothing below this note was changed but the paths, as `docs/plans/README.md` says.

Written 2026-11-14 by the phase-4 designer (Claude Fable 5.2), for the lead, and revised twice the same day: after the plan's first review (`docs/plans/ui/phase4/plan-review.md`) and the lead's eight decisions on it, and after its second (`docs/plans/ui/phase4/plan-review-2.md`), the lead's word on it, and what had been built by then. It is the plan for building direction e, "Lineage", into `apps/mobile`. Nothing was built, run or changed to write it: the repository, the installed packages and the mockup were read, and three read-only calculations were made in memory (the figure table, the stand-in figure number for sample ids, and two file hashes).

## What changed from the first version

1. **Measures.** Each component task has its own measures file under `apps/mobile/src/theme/parts/`, read from the mockup's stylesheet; `tokens.ts` keeps only what parts or pure rules share (the reviewer's finding 1, the lead's decision 1).
2. **The contract.** Task M lands more than types: the callbacks, who hides listed words, the polls panel's place, the clock, the insets, what only a component measures, and what keeps a row the same. The page's shell moves to the gallery's task, with a placeholder file for every part (finding 2, decision 2).
3. **Dark.** The root's theme is pinned to light until the switch (finding 3, decision 3).
4. **Vectors.** V1 is two tasks: the rules' vectors now, the scenes after the merge branch has landed, with the translation written down and a named second run (finding 4, decision 4). The mockup has moved since the first version: 35 scenes, data hash `e6ecb668`, a new crimson, a new pile.
5. **The first slice has no pile and no reading-older.** The list follows the newest, as the plain page does. Reading older (S1) and the pile (PL) come after the switch; the pile then waited on the owner's choice between two drawings (since made: item 22) (finding 5, decision 5).
6. **The first slice draws the merge's marker line,** as a quiet row with the branch's own sentence. The merge branch is planned on `main` before M (decision 5).
7. **Send behaves as it does today** while the connection is down, behind one switch (decision 5). The reach row, "name" for "nickname", the appearance and the pile's drawing were each one switch too. (All but the appearance have since been settled by the owner: items 22 to 27.)
8. **The way to the debug screen** is a fixed corner of the page's frame, on every state of the page (decision 5).
9. **Nothing is drawn as silence over time the phone was not connected:** a dotted stretch stands there. The pile counts the lines a phone has dropped, which the log will keep (finding 6, decision 6).
10. **The stand-in figure number is taken `mod 930`** (decision 7).
11. **Two library claims corrected:** the back key in the web build, and how the font file is brought in (decision 8). Also: the font's plain form first on a phone; the text scale is always 1 in the web build; upright holds only in Expo Go.
12. **The task table is rebuilt** from the files each task really touches. No file belongs to two tasks that can run at once: the shared lists the first version had (the gallery's index, the page's slots) are written once, by the task that creates them.

**In the second revision** (the second review's findings, the lead's word on them, and what was built):

13. **The theme carries the text scale and a face override,** and a part reads the scale from the theme; no test imports the font's module; F1b's thirteen boards are named (finding 3). These three went in first, for F1b's builder.
14. **The contract gains the two sheets' parts,** and says what `pollsPanel` is: the body of the panel, inside a sheet the shell owns. `Sheet.tsx` is therefore the fifteenth file the shell places (finding 2).
15. **A placed part's props are a rule:** its part of the model, whole, and the actions. A builder who finds the contract short reports it, goes on with a marked stand-in, and edits neither the contract nor the shell. The shell and the polls key each have a measures file (finding 1).
16. **Polls stay reachable on the plain page until the switch:** T4b only adds; the old control and its sentence go at T6 (finding 4).
17. **The model is held to the mockup before the part builders start:** the check against the scenes is part of G's "done". MS is no longer a task (finding 5).
18. **The still line through the conversation is the conversation's part's** (finding 6).
19. **F1a and V1a are built.** F1a: the pile's outline is 1; the pile's switch is in the pile's module only; `"userInterfaceStyle": "automatic"` moves to T6 with the pin's removal. V1a: what its table holds, and which hand numbers are in it and which are P's own tests.
20. **The mockup's last round is in:** the pile's place and edge cases, the exact count held to what a phone keeps, a knot with no rim, the first screen at twice the text size.
21. **Smaller:** not-heard stretches are dropped only when they end before the oldest line kept; a message's text stays selectable; "Connected to the server." still stands on the looking page; the two sentences about another name are on W's list; the Android position fix has landed, so W waits on two branches.

**In the third pass** (the owner's answers of 2026-11-14, recorded in `docs/DECISIONS.md`, and what has landed; where it differs, this replaces items 5, 7 and 19 above):

22. **The pile is the one that always grows** (the owner's). The exact count is not built and has no switch: `pile.ts` holds the growing rule alone, which is the less code. The pile's pure rule and its vectors (PL1) go out with the other drawing rules; its drawing and wiring (PL2) come right after S1, waiting on no choice.
23. **The log's count of dropped messages is its own small task, L1,** which touches the log and its test and nothing else, and can go out now.
24. **The top bar has no reach row** (the owner's). Nothing builds one; the room's reach is in the members sheet. The reach's constant, row height and type role, already in the built tokens, draw nothing and go with Z1.
25. **Every sentence a person reads says "name"** (the owner's). W writes the word; there is no switch.
26. **Send works for the first ten seconds of a drop and is off once the app says "No connection"** (the owner's). It replaces today's behaviour and is in the first slice. The change is made in M, in the one rule both the page and the sending hook ask, and is named there as a behaviour change.
27. **One default remains a switch:** the appearance until themes exist, which is the lead's. Section 9 now holds only the pictures still to be shown.
28. **Landed:** the merge that joins conversations, the Android position fix, the phone and emulator tools. W, V1b and M no longer wait on a branch. **New to meet:** Rough positions, in review, which adds two states of the position report that the new page must also tell.
29. **Two traps from V1a's review, for P:** the order of arithmetic for a figure on a bar, and a hand number that holds a silence's cap of ten ticks.

**In the fourth pass** (what L1's review found, the lead's choice of 2026-11-14 on it, and what landed):

30. **What the pile counts is settled:** every line of the log that is not a marker, the reader's own unsent lines among them (the lead's choice, as L1 built it and as the mockup's script numbers its messages). Section 3 says so, with its two known costs, and says which count `transcriptRows` speaks of.
31. **A line's number is its rank now, and a brick can move** when the reader's own delivery lands behind lines that arrived while it waited. That is accepted and said, not cured: the conversation's rows move the same way at the same moment. Section 3 gives what moves, why no cure is built, and where one would live.
32. **The count lasts as long as the lines do,** in the same place. Whether the page stays mounted under the debug screen on a phone is unchecked, and is put on T6 and PL2.
33. **F1a and V1a are on `main`.** The landed tokens hold more than this plan listed: the pile's own places, four more of the page's margins, the fact face's name, an easing. Section 2 is brought in line, and PL1 reads the pile's places from the tokens.
34. **PL1's brief is written out** in section 6, as it is to be handed out.

**In the fifth pass** (the lead's word on two open points; what was built, reviewed and decided by midnight):

35. **The scenes' piles are struck from V1b** and are a small task of their own, V1c, after PL1 and V1b have both landed. PL1's reader of a drawn pile is a file of its own, `scripts/lib/mockupPile.ts`, which V1c uses; PL1 does not edit V1a's stand-in.
36. **The app is Blip** (the owner's). The new look names it in one place, the first screen's headline (B1), and nowhere on the page with a room. The plain page's title goes at the switch, so between T6 and B1 no screen of the app says its name: that goes before the owner as a picture.
37. **W as reviewed:** the code for the count of members is `room.members`; the short time is `formatShortTime`, in the phone's own language and region, so nothing parses its text or sizes a column to it. Two sentences are left for later tasks to settle where they meet them: the name sheet's note at a merge (X1), and "phone" in the web build (B1 and B2).
38. **P as built** has more than this plan asked: a silence's rectangles, a gap between two times, a shared rectangle type. The shorter ticks before a join are X1's, not M's and not P's. The order of arithmetic matters only for the height of a square on a bar.
39. **Rough positions' rule, "never told nobody is near after a reading too rough to use", is written once,** in its own pure function, and M uses that function; it does not replace it or leave it behind with the plain page.
40. **L1 is landing,** with every line that is not a marker counted and the double count held by a test.
41. **M's and D's briefs are written out** in section 6.

## How to read it

- A path that begins `apps/`, `packages/`, `scripts/`, `lint/` or `docs/` is inside the repository, `C:\Users\leofo\IdeaProjects\proximity-chat\`. Every other path is written whole.
- "The notes" are `docs/plans/ui/phase3/mockups/e/NOTES.md`, section "Round 3"; "the script" is `direction.js` beside it and "the stylesheet" `direction.css`. As read for the second revision: data hash `e6ecb668`, 35 scenes; the script is of 22:04 (SHA-256 `03e1edc9…2e47`), the stylesheet of 22:05 (`ab7a06eb…55f1`, 396 lines), and the notes end their Round 3 with "After the second re-check". The mockup's last round is finished.
- A choice marked "finding N" is the first reviewer's, "decision N" the lead's of 2026-11-14 on the first review, "the second review's" the second reviewer's, "the lead's word" the lead's on the second review, "the owner's" one of the owner's answers of 2026-11-14 on the review queue, "the lead's choice" the lead's of 2026-11-14 on what L1's review found, and "the designer's" mine. Anything unmarked is the designer's, from the first version, and open to the lead.
- Every number of the look is copied from the notes or the stylesheet as they stood. A later change to the mockup lands as a change to `tokens.ts`, to one measures file, or to one pure rule and its vectors made again.

## 0. The short of it

**The first slice** is the page of a person in a room, landed by task T6:

- the top bar: the age gauge, the age in words, the name key, the members key and a key for polls;
- the brass line down the conversation's edge, turning into the line a person writes on;
- block figures with a coloured footing beside bigger messages; the reader's knot; the state under their own lines;
- silences to scale, a dotted stretch where the phone was not connected, and the merge's marker line;
- the composer with Send's looks: Send works for the first ten seconds of a dropped connection, while the app says "Connecting…", and is off, with the writing line dashed, once it says "No connection" (the owner's; a behaviour change, made in M); the strip for the connection;
- the members sheet; the name sheet, with the way to take another name and the cuss filter's row; the polls panel in a sheet;
- four pages with no room: looking, no position, refused, nobody near.

It leaves plain: the inside of the polls panel, the debug screen and the made-up-position bar. It leaves out: the pile, reading older with its "new messages" key, the card and quiet rows for a change, the page for a room that ended, the merge's drawing on the line, a room's name, the screen before the location question, Open settings, Try again, Use it here, the squares of name changes left, the nearest area, and all motion.

**What a person no longer reads after the switch, by design:** the page's title, which since the owner named the app says "Blip" (section 4 says where the new look names it); "Connected to the server." while in a room (the strip speaks only when something is wrong; on the looking page the sentence still stands, as the mockup draws it); a time on every message, and the seconds in a time (a time stands on the first message and after a silence, in hours and minutes); the room's sentence outside the members sheet. Nothing else the plain page says is lost, and a message's text can still be selected, as today (the second review's).

**The order** is in section 6. In one line: F1a and V1a, both built; then F2, F1b, P, W and V1b; then M and D; then G, which ends with the model checked against the mockup's scenes; then T1 to T5 at once, with T4b after T4; then T6. After the switch one lane runs in order (S1, PL2, X2, C1, the B tasks), with C2, C3 and R1 beside it. The pile is the growing one (the owner's), so it waits on no choice: it is the second thing after the switch.

## 1. What can be built now, and what waits

The rule: the app draws nothing that states something it does not know. A stand-in is allowed only where it states nothing false, and each is named.

### Part by part

| Part | The app holds | It lacks | Verdict |
|---|---|---|---|
| Age gauge, and the age in words | `room.beganAtMs`, and the server's clock from the last welcome (`serverNowMs`) | A clock on the page: today the screen keeps none (finding 2). A sentence for an age | **First slice.** T6 keeps the clock (section 4) |
| The room's name | Nothing | The call sign: the spec is `docs/plans/specs-intake/owner-01/06-room-names.md` | **Waits (X3).** Until then the age stands at the row's left, in the age's own type, and no name is drawn |
| Name key | The reader's nickname | The reader's figure number; that another name is being asked for, which `useAnotherNickname` keeps to itself (finding 2) | **First slice,** with the stand-in number; M makes the hook return `isAsking` |
| Members key | Live and away counts (`memberChips`) | Figure numbers | **First slice,** with the stand-in |
| The room's reach | `reachM` | Nothing | **No row in the top bar** (the owner's). It is one press away, in the members sheet's header sentence, in the first slice |
| The line | Whether there is a room | Nothing | **First slice** |
| A message | Text; the sender's name as it is now; `sentAtMs`; `isOwn`; the state of the reader's unsent lines | Try again | **First slice.** Try again is B3 |
| A figure | Member key and room id | A number from the server | **First slice,** with the stand-in |
| Silence | `sentAtMs` of delivered lines; the clock | When the connection was down. The page keeps no record of it | **First slice,** with the record kept from the day it is drawn (section 3) |
| The merge's marker line | On `main` since `71c9f8f`: a marker line in the log, and its sentence | Who came with the other room (the marker holds a count) | **First slice,** as a quiet row with the branch's sentence (decision 5). Its drawing on the line is X1 |
| Members sheet | Every member, live or away, the reader marked; today's room sentence for its header | Nothing | **First slice** |
| Name sheet | The name, the large figure, asking and its results; the filter's choice | Changes left: only the server counts | **First slice,** without the three squares (X2) |
| Composer | The draft, `chooseSend`, the connection, with its state "offline" from ten seconds into a drop | Nothing | **First slice,** with the owner's answer: Send works while the app says "Connecting…" and is off once it says "No connection" (section 4) |
| Standing strip | The connection's five states, "not configured", the report status | A way back after "opened somewhere else" | **First slice.** Use it here is B4 |
| Pages with no room | The report status; that the room is `null` | Looking against reporting (one state, as today) | **First slice:** looking, no position, refused, nobody near |
| A room that ended | The reason `left`, for as long as that room state is the newest | The room state before it, which the page does not keep | **C1.** Until then it reads as nobody near, as on the plain page |
| Reading older; "new messages" | Where the list stands; the lines that arrived after the last one seen | Nothing. The web library does not keep a reader's place when lines above go (finding 5) | **S1,** after the switch |
| The pile, head and foot | The log's lines; the last line in view, once S1 has it | How many lines the phone has dropped: the log keeps the newest 300 and counts nothing | **The growing pile** (the owner's). Its rule is PL1, built with the other drawing rules; the dropped count is L1, a task of its own; its drawing is PL2, right after S1 (section 3) |
| Card and quiet rows for a change | Each room state's reason, `arrived` and `left` | The room state before the newest | **C1** |
| The screen before the location question | Whether permission is granted (`position.ts` reads `permission.granted` and nothing else) | Whether it was ever asked: the device source must be widened (the reviewer's correction) | **B1,** a behaviour change |
| Open settings | `Linking.openSettings()`, declared by react-native and by expo-linking | A web form | **B2,** native only |
| The keyboard | The root's `KeyboardAvoidingView`, seen on an emulator under the plain composer | A phone's browser | **First slice** in Expo Go; **C3** for a phone's browser |
| Motion | The reduced-motion setting | Nothing | **B5, last** |
| The nearest area | Nothing | Its feature | **Waits (X4)** |

### Scene by scene

| Scenes | Built by | What differs from the picture until other work lands |
|---|---|---|
| `before-location` | B1 | Not built before B1 |
| `finding-position`, `finding-room` | T5 | One page |
| `permission-refused` | T5, B2 | No Open settings before B2, never in the web build |
| `no-position` | T5 | Nothing |
| `no-room` | T5 | No next-area block (X4) |
| `quiet-two`, `old-room`, `busy-twelve`, `two-hundred`, `evening-ninety-nine`, `long-conversation`, `long-names` | T6 | No pile (PL2), no room name (X3), figures from the stand-in number, no joined card (C1) |
| `busy-twelve-older`, `reading-older`, `long-conversation-older` | S1, then PL2 | In the first slice the list stands at the newest |
| `busy-twelve-failed`, `offline` | T6 | No Try again (B3) |
| `reconnecting` | T6 | Send works and the writing line is whole, by the owner's answer; the mockup still draws Send off and the line dashed there, and wants redrawing |
| `members-open`, `name-open`, `name-asking`, `name-changed`, `name-no-more` | T6 | No squares (X2); before C1 the result of asking is told in the name sheet |
| `merged-in`, `joined-older`, `joined-older-renamed` | T6 for the marker line; X1 for the drawing | No figures of those who came; no struck room name (X3) |
| `people-changed`, `moved`, `moved-typing`, `left-alone`, `no-room-again` | C1 | No struck room name (X3); no next-area block (X4) |
| `report-unanswered`, `replaced` | T6 | No Use it here before B4 |
| `keyboard-open` | T6, C3 | A phone's browser before C3 |

### The two things on `main` the mockup does not draw

Both are Ethan's features, and both move. By the lead's own default ("If it changes something the feature's author would see, the author looks first", `docs/DECISIONS.md`), **Ethan sees pictures of both before T6 lands** (the reviewer's check 7).

- **The cuss filter** goes to the name sheet, the one place on the page that is about the reader: under the name and the way to take another, a rule, then one row with the filter's present sentence and a secondary key with its present word, and its "could not be saved" sentence when that applies. A person's theme will later sit in the same group. Built by T4.
- **Polls** get a third key in the top bar's key row: the word "Polls", and the number open when there is one. It opens a sheet holding today's panel. T4b builds the key and exports the panel's body; the plain page keeps its own way to the panel until T6, so polls are reachable on `main` on every day between (the second review's finding 4). It is an interim home. **A room's activities should then be drawn properly,** because five more things will want the same place (games, the board of oldest rooms, the location share, voice memos, a shout). What to ask a designer for: one home for what a room is doing besides talking, one press away, saying how many are open, never covering what a person reads; in it an open poll with two to six answers, the counts, the reader's vote, who asked and when it closes; a closed result; the form with the keyboard open; a refusal's notice; the longest question and answer; text through the filter; none open, loading, one, and a room full of polls; both appearances; and whether an open poll also leaves a mark on the line where it was asked.

## 2. The foundation

### What is a token and what is a measure (finding 1, decision 1)

- **`apps/mobile/src/theme/tokens.ts`** (a hub file, F1a) holds what two parts or a pure rule share: the palettes, the type roles, the strokes and turned corners, the page's shared scale, the geometry of the drawings, the motion times, and the one look switch.
- **A measures file** holds one part's own paddings, gaps, insets and fixed sizes, as named constants: `apps/mobile/src/theme/parts/<part>.ts`. Only its task edits it. It is not a hub file. The raw-value rule (F2) does not look inside `apps/mobile/src/theme/`, and the colour rule still excepts `tokens.ts` alone, so a measures file can hold a number and can never hold a colour.

**How a builder reads its part's numbers.** They are in the stylesheet, `docs/plans/ui/phase3/mockups/e/direction.css`. Its seventh line is the embedded font, 450 KB on one line: never read the file whole. Read from line 8 on (396 lines in all), or search it for the part's class names. Its sections, by line, as it stands since 22:05:

| Lines | Section | Read by |
|---|---|---|
| 9 to 45 | The colours | F1a |
| 46 to 73 | The line's pieces; the figures | D |
| 74 to 111, 393 | The top bar and its keys | T1; the key's surface, D; the polls key, T4b |
| 112 to 149 | The conversation; a message's state; silence | T2; the state square, D |
| 150 to 161, 177 to 202, 334 to 346, 357 to 362 | Arrivals; the card; the room's life on the line; old and new names | C1, X1 |
| 162 to 176 | The two kinds of press | F1b |
| 203 to 220 | The strip | T3 |
| 221 to 228 | New messages | S1 |
| 229 to 254 | The composer | T3 |
| 255 to 272 | The pages with no room | T5 |
| 273 to 291, 373 to 376 | The nearest area | X4 |
| 292 to 306, 377 to 382, 387 on | The first screen | B1 |
| 307 to 333 | The sheets | T4 |
| 347 to 356, 383 to 384, 395 to 396 | The pile | PL2 |
| 363 to 372 | The stack over the conversation's foot | T3 |
| 385 to 386 | The age on its own row | T1 |

A measure's name says what it is (`sheetHeadGap`, `memberRowHeight`), not where it came from.

**Every task that draws has one** (the second review's finding 1). The measures files, each with its one owner: `shared.ts` and `gallery.ts` (F1b), `drawn.ts` (D), `page.ts` (G: the placeholders' boxes, the page's greatest width, the debug corner), `topBar.ts` (T1), `transcript.ts` (T2), `composer.ts` (T3), `sheets.ts` (T4), `pollsKey.ts` (T4b), `beforeRoom.ts` (T5), and after the switch `readingOlder.ts` (S1), `change.ts` (C1), `intro.ts` (B1). A number of the look that is the app's own and in no stylesheet rule (the debug corner, the dotted stretch's height) goes in the same file, and its row in the builder's table says so.

**Who checks them against the mockup.** Three, in turn:

1. The builder's report carries a table: each measure, the stylesheet's selector and line it was read from, the value.
2. The task's reviewer reads that table against the stylesheet, and reads the part for a number that is in neither file.
3. Once the gallery draws scenes, the lead or the critic measures the part's scenes against the mockup's frames (section 5). A rectangle that is off is a finding against the measures file.

### F1a: the tokens proper, the app config, the font file (hub)

**Files:** `apps/mobile/src/theme/tokens.ts`, `apps/mobile/src/theme/tokens.test.ts`, `apps/mobile/app.json`, `apps/mobile/package.json`, `package-lock.json`, `apps/mobile/assets/fonts/Overpass-wght.ttf`, `apps/mobile/assets/fonts/OFL.txt`.

**It is on `main`** (`727c91f`). The second reviewer read its first commit: all 26 contrast numbers below equal the palette's to two places, the palette equals the stylesheet as it stands, and every `font` the stylesheet declares has a role. **It landed with all its corrections.** This section is written as the tokens stand with them (the second review's, the lead's word, and one of the designer's):

1. The pile's outline is 1, as the notes and the stylesheet say, not 1.5.
2. The constant it had added for how the pile is drawn is out. With the owner's answer there is no such choice left to write anywhere.
3. `"userInterfaceStyle": "automatic"` is out of `app.json` and goes in at T6, with the removal of the pin to light.
4. The knot has no rim, as in the mockup's last round (the stylesheet's line 58).

**What the owner's answers leave unused in the built tokens,** to go with Z1 and not before, so that F1a lands as checked: `TOP_BAR_SHOWS_REACH`, `BAR.reachRow` and the `reach` role, since the top bar has no reach row; and `PILE`'s slab and bar, since the exact count is not built.

**It adds and changes nothing that exists.** Today's exports stay as they are, so no component changes and the plain page looks the same after it lands. Z1 deletes them.

**Colours: one type, two sets.** `Palette` is an interface whose keys are the names below; `PALETTES` is `{ light: Palette, dark: Palette }`. A theme, later, is a third object of the same type. No component may import `PALETTES`.

| Name | Light | Dark | Job |
|---|---|---|---|
| `paper` | `#F6F6F6` | `#171717` | Ground |
| `raised` | `#FFFFFF` | `#222222` | Cards, sheets, keys, strips |
| `ink` | `#151515` | `#EBEBEB` | Text, figures, controls, the reader's bricks and knot |
| `grey` | `#5C5C5C` | `#A6A6A6` | Secondary text, quiet Send, away, the pile's outlines and courses |
| `faint` | `#8A8A8A` | `#747474` | Ticks, the dotted thread, a former room's line, off outlines |
| `rule` | `#DCDCDC` | `#2C2C2C` | Separators |
| `line` | `#8A6514` | `#D2A64E` | The room's own: line, gauge, age, name |
| `person0` | `#2D9D81` | `#32957D` | Figure colour, number mod 3 = 0 |
| `person1` | `#B33456` | `#C3385D` | mod 3 = 1 (the crimson moved in the re-check) |
| `person2` | `#3C78C7` | `#447AC1` | mod 3 = 2 |
| `dim` | `rgba(21, 21, 21, 0.42)` | `rgba(0, 0, 0, 0.6)` | Behind a sheet |
| `shadow` | `rgba(0, 0, 0, 0.18)` | the same | A sheet's one shadow |

**Type: named roles, not sizes.** `TYPE` maps a role to `{ face: "fact" | "read", size, line, weight }`. "fact" is Overpass; "read" is the system face. There is one role for every `font` the stylesheet declares, so that no component task has to ask for one; F1a's reviewer checks the stylesheet for a `font` with no role.

| Role | Face, size / line, weight | Role | Face, size / line, weight |
|---|---|---|---|
| `message` | read 16 / 22, 400 | `messageDense` | read 15 / 20, 400 |
| `sender` | fact 14 / 19, 700 | `senderInline` | fact 14 / 20, 700 |
| `time` | fact 12.5 / 19, 500 | `status`, `statusFailed` | fact 12.5 / 17, 500 and 700 |
| `roomName` | fact 16 / 20, 800 | `roomAge` | fact 13 / 15, 600 |
| `reach` | fact 12.5 / 16, 500 | `asking` | fact 12 / 15, 500 |
| `keySentence`, `keySentenceName` | fact 13.5 / 17, 400 and 700 | `keyName` | fact 14 / 17, 700 |
| `keyCount`, `keyCountAway` | fact 13 / 15, 700 and 500 | `quietRow` | fact 13 / 17, 500 |
| `card` | fact 14 / 19, 500 | `strip`, `stripStrong` | fact 13 / 18, 500 and 700 |
| `keyPrimary` | fact 15 / 18, 700 | `keySecondary` | fact 14 / 18, 700 |
| `draft` | read 16 / 22, 400 | `hintWhy` | fact 13 / 18, 500 |
| `noMessages` | fact 14 / 20, 400 | `lifeName` | fact 14 / 18, 700 |
| `struck`, `struckRoom` | fact 14 / 18, 500 and 700 | `swapName`, `swapRoomName` | fact 15 / 18, 700 and 800 |
| `stateHeadline` | fact 24 / 30, 700 | `stateHeadlineEnded` | fact 20 / 26, 700 |
| `stateSub` | fact 15 / 21, 500 | `stubRoom`, `stubName` | fact 15 / 20, 700; fact 14 / 18, 600 |
| `introHeadline` | fact 32 / 38, 700 | `introSentence`, `introPromise` | read 17 / 25, 400 and 700 |
| `sheetTitle` | fact 20 / 26, 700 | `sheetSub` | fact 13 / 18, 500 |
| `memberName`, `memberNameAway` | fact 15 / 20, 600 and 500 | `nameLarge`, `nameLargeName` | fact 22 / 28, 400 and 700 |
| `changesLeft` | fact 16 / 18, 700 | `newMessages` | fact 14 / 18, 700 |
| `nearestText` | fact 15 / 21, 500 | | |

The built tokens hold these and three more, `lifeText`, `nearestDistance` and `nearestCount`, for rules of the stylesheet that the script no longer uses; they draw nothing and can go with Z1. The built tokens also hold `TEXT_LINE` (an underline of 2, 3 below; a strike of 2), which only the web build can draw as written (section 8).

**The shared scale.** `STROKE` (`hair` 1, `edge` 1.5, `line` 2, `heavy` 3); `TURN` (`key` 10, `block` 14, `card` 16, `sheet` 22); `PRESS_MIN` 48; `PAGE` (`gutter` 40, `lineX` 20, `figureColumn` 32, `figureColumnDense` 28, `textRight` 16, `denseOver` 30 members; and, added in F1a's last round, the margins more than one part shares: `keysLeft` 32, `rowRight` 12, `inset` 8, `sheetSide` 24, and `olderLineLeft` 31 for the older room's line above a join); `FACT_FONT_FAMILY`, the fact face's one name, "Overpass"; `BAR`, which the pure shedding rule needs (`nameRow` 20, `ageRow` 16, `reachRow` 16, `keyLine` 17, `keyPad` 14, `keyMin` 48).

**The drawings' geometry,** each a named constant, so that a pure rule and the script are compared number for number:

- `FIGURE_SIZES`, **keyed by the width drawn** (14, 17, 20, 23, 64), with square and gap: 4 and 1; 5 and 1; 6 and 1; 7 and 1; 20 and 2. The script is called with 13 and 16 for the first two and draws 14 and 17: the vectors are keyed by the drawn width as well (the reviewer's warning). The away outline is 1, and 3 at 64.
- `GAUGE`: the five units, largest first (week 10,080 min, 32 × 10, stamped; day 1,440 min, 20 × 8, slotted; six hours 360 min, 18 × 6; hour 60 min, 14 × 5; ten minutes 10 min, 8 × 2); cap 3 high at y 4, as wide as the largest piece plus 4, and 12 with none; first piece at y 9; 2 between pieces; count squares 3 × 3 at x 13 and x 23, starting 3 below the last piece, rows 5 apart, at most 6.
- `SILENCE`: from 90 s; tick 8 × 2; 5 apart from y 7; 4 right of the line; height 12 + 5 a tick; at most 10 ticks.
- `KNOT`: 8 × 8, on the line, with no rim (the mockup's last round).
- `PILE`, as built, the pieces of both drawings the mockup has; the growing pile, which is the one built, uses the box, the brick, the course and the outline: a box 14 wide; brick 4 × 4, three to a row, 5 across and 5 down; a course 2 high, 4 apart, 2 to 14 long; a slab 4 × 7, 5 across and 9 down; a bar 14 × 3, 5 apart; an outline of 1 for a slab, a bar and a dropped message's empty brick. **As landed it also holds the box's own places:** `left` 2 from the gutter's edge, and `space`, 2 above the pieces, 1 under the upper pieces, 1 below. So `pile.ts` reads every length from `PILE` and names only the rule's own numbers (nine bricks, a first course of ten, each above twice the one under), and PL1 needs no hub change (the second review's).

**Motion.** `MOTION` in milliseconds: `press` 100 (from the phase-1 brief), `brickIn` 120, `brickUp` 150, `brickTravel` 180, `stream` 240, `gaugePiece` 200; and `MOTION_EASING.brickTravel`, ease-out.

**What the landed margins mean for the measures files.** A margin that is in `PAGE` is read from `PAGE` and is not written again in a part's file: the keys' left edge, the name row's and Send's right margin, the 8 of the keys' row, the strip and the stack over the foot, and a sheet's side. The debug corner's width is `PAGE.keysLeft`.

**No switch of the look is left in the tokens.** The built file holds `TOP_BAR_SHOWS_REACH`, `false`; the owner has settled it, nothing reads it, and it goes with Z1.

**App config.** `apps/mobile/app.json` gains `"orientation": "portrait"`, and nothing else at this step. `"userInterfaceStyle": "automatic"` goes in at T6, in the same change that takes the pin to light out (the second review's, the lead's word): the pin holds only the app's own colours, so with the line in and the pin on, a phone set to dark would draw what the system draws (the status bar's text, the keyboard, scroll marks) in dark over a page held light. Read in `node_modules/@expo/config-types/build/ExpoConfig.d.ts`: without the line the appearance "defaults to `light`", and on Android it "requires `expo-system-ui` be installed in your project", which it is not. Whether Expo Go honours either line cannot be told without running; F1b looks, setting the second in its own worktree and not committing it. **Upright holds only there:** a phone's browser, the iPhone's fallback, turns freely, and the web's own `orientation` field is for an installed page (the reviewer's). The page must not break sideways; nothing more is promised.

**The font.** Overpass, variable, weights 100 to 900, SIL Open Font License 1.1, copyright 2021 The Overpass Project Authors. The file is the mockup's own, `docs/plans/ui/phase3/mockups/e/font/Overpass-wght.ttf` (SHA-256 `970717df17a7f9911dee45f60695d05bfa9d745fa0a11fc5c348371fa21f0073`), copied unchanged with `OFL.txt` beside it. Weights used: 400, 500, 600, 700, 800.

**The dependency: `expo-font`, added with `npx expo install expo-font` in `apps/mobile`.** The reviewer confirmed each line of this against the packages: `expo`'s own manifest depends on it (`"expo-font": "~58.0.12"`), so its native side is in every Expo Go for this SDK; it is installed at 58.0.12 and `expo/bundledNativeModules.json` names it, so `apps/mobile/src/dependencies.test.ts` passes it and the lockfile should gain only the app's own line.

**What the gate must show for F1a** (`apps/mobile/src/theme/tokens.test.ts`, which imports only `tokens.ts`):

- both palettes hold exactly the names of `Palette`;
- every pair on a declared list meets its ratio and equals the notes' number to two places. Text at 4.5: ink on paper 16.90 light and 15.04 dark; grey on paper 6.19 and 7.36; line on paper 4.92 and 7.94. Marks at 3: faint on paper 3.19 and 3.84; and the eighteen numbers of the notes' table for the three person colours on paper, on raised and against ink (light: teal 3.11, 3.36, 5.44; crimson 5.49, 5.93, 3.08; blue 4.13, 4.46, 4.09; dark: teal 4.89, 4.34, 3.07; crimson 3.45, 3.06, 4.36; blue 4.10, 3.64, 3.67);
- `PRESS_MIN` is at least 48; no `MOTION` value is over 300, and `press`, `brickIn` and `brickUp` are not over 150 (the brief's B10 and B11);
- every `TYPE` role's line is at least its size.

The expected ratios are typed in from the notes, never worked out by the function under test. One is seen to fail on a changed colour.

### F1b: the theme at run time, the font loaded, the shared components, the gallery's first boards

**Files:** `apps/mobile/src/theme/ThemeProvider.tsx`, `apps/mobile/src/theme/themedStyles.ts`, `apps/mobile/src/theme/fontAsset.ts`, `apps/mobile/src/hooks/useAppFonts.native.ts`, `apps/mobile/src/hooks/useAppFonts.web.ts`, `apps/mobile/app/_layout.tsx`, `apps/mobile/src/components/AppText.tsx`, `AppButton.tsx`, `AppTextField.tsx`, `ScreenFrame.tsx`, `OverrideBar.tsx`, `apps/mobile/src/theme/parts/shared.ts`, `apps/mobile/src/theme/parts/gallery.ts`, and the gallery's start (section 5): `apps/mobile/app/gallery.tsx`, `apps/mobile/src/gallery/GalleryScreen.tsx`, `apps/mobile/src/gallery/index.ts`, and the thirteen boards under `apps/mobile/src/gallery/boards/`.

**Three lines added before F1b was handed out** (the second review's finding 3, the lead's word):

1. **The theme carries the text scale and a face override.** `Theme` is `{ appearance, palette, fact, read, fontScale, textFactor }`. `fontScale` is the phone's own text scale (`useWindowDimensions().fontScale`, read in one place, the provider, where it follows a change of the phone's setting), or the override when one is set. `textFactor` is what a role's size and line are multiplied by: 1 with no override, and the override over the phone's own scale with one, so that text grows in a browser, where the phone's scale is always 1, and is not scaled twice on a phone. `ThemeProvider` takes three optional overrides: `appearance`, `fontScale`, and `face`, which when `"system"` leaves `fact` undefined whatever has loaded. `AppText` and `AppTextField` multiply by `textFactor`, and so does every later part that sets a role's size itself. **A part reads the text scale from `useTheme()` and nowhere else:** the bar's shedding takes `useTheme().fontScale`, never `useWindowDimensions().fontScale`. So the gallery can show any part at any text scale and in the system face, in a browser as on a phone.
2. **No test imports `apps/mobile/src/theme/fontAsset.ts`,** directly or through a loader or the provider. `apps/mobile/tsconfig.test.json` loads Node's types and not Expo's, so `require<number>` fails the type check there, and the test runner cannot load a font file. `tokens.test.ts` imports `tokens.ts` alone.
3. **The thirteen boards, by name.** F1b fills two, `TypeBoard.tsx` and `ShapeProbeBoard.tsx`, and creates eleven as empty boards, each for the task that will fill it: `PartsBoard.tsx` (D), `TopBarBoard.tsx` (T1), `TranscriptBoard.tsx` (T2), `ComposerBoard.tsx` (T3), `SheetsBoard.tsx` (T4), `PollsKeyBoard.tsx` (T4b), `BeforeRoomBoard.tsx` (T5), `ReadingOlderBoard.tsx` (S1), `ChangeBoard.tsx` (C1), `PileBoard.tsx` (PL2), `IntroBoard.tsx` (B1). `apps/mobile/src/gallery/index.ts` lists all thirteen, once.

Also F1b's, from the same review: **`apps/mobile/app/gallery.tsx` loads the gallery by a `require` inside its `__DEV__` test,** under its own one-line disable with its reason, as the font module does. A static import is the thing that would put the gallery in a built bundle.

- **`Theme`** is as line 1 above gives it. `useTheme()` returns it. `ThemeProvider` picks the palette from `useColorScheme()`.
- **The root is pinned to light** (finding 3, decision 3): `apps/mobile/app/_layout.tsx` hands its `ThemeProvider` `appearance: "light"`. Without it, from this landing to the switch, a phone or browser set to dark would show the plain page's own light surfaces under near-white text, and in the web build it would do so whatever `app.json` says, since the web library reads the browser's own setting. The gallery uses the override to show dark. T6 takes the line out and puts the app config's line in, as one change, or leaves both as they are: section 9.
- **`themedStyles(make)`** returns a hook that gives `StyleSheet.create(make(theme))`, made once per theme object.
- **How the font file is brought in** (decision 8; the reviewer found the first version's question wrong and misplaced). What the installed packages support:
  - `expo-font`'s own types show a font handed over as `require("./assets/fonts/….otf")`, and take a `number`, the module's id, as a `FontSource` (`node_modules/expo-font/build/FontHooks.d.ts`, `Font.types.d.ts`).
  - `node_modules/expo/types/metro-require.d.ts`, which the app's tsconfig already loads through `"types": ["expo/types"]`, types `require` with a generic form, `<T>(path: string): T`. So `require<number>(…)` passes the type check with no `any`.
  - `node_modules/expo/types/global.d.ts` declares modules for style sheets only, so an `import … from "….ttf"` fails the type check; a declaration file of our own would promise a default export that nothing in the packages documents.
  - The linter refuses `require` (`@typescript-eslint/no-require-imports`, off only for `apps/*/*.cjs`).
  - **So:** one module, `apps/mobile/src/theme/fontAsset.ts`, holds the one `require<number>` of the file, under a one-line disable with its reason, as `docs/CONVENTIONS.md` allows. Both loaders import it. No hub file changes.
  - **Proved by F1b:** the gate (the type check and the linter pass; after the web bundle step a `.ttf` is in `apps/mobile/dist`), then the type board in the browser and on an emulator.
- **Two loaders from the start** (the reviewer's): `useAppFonts.native.ts` uses the plain map form of `useFonts`, the asset under the one name the tokens give the face, `FACT_FONT_FAMILY`; neither loader writes that name for itself. Its native call, `loadAsync`, is in every SDK 58 module, and since 58.0.0 a variable font loaded this way has its weight axis instanced by `fontWeight` on Android and iOS (`node_modules/expo-font/CHANGELOG.md`). `useAppFonts.web.ts` uses the family form with one face whose weight is `"100 900"` and whose display is swap, which is what makes a browser choose a weight from the one file. The family form on a phone needs a native call that came in 58.0.1, and what the Expo Go on the emulators holds cannot be told without running: it is not relied on.
- **The fact face before it loads.** `theme.fact` is `undefined` until the family is loaded, and `FACT_FONT_FAMILY` after. A person first sees every word in the system face at the same sizes and line heights; nothing waits and no text is blank. If loading fails, it is logged once as a warning and the session stays in the system face.
- **The shared components** take the new look: `AppButton` becomes the primary block with a `secondary` and an `off` form; `AppText` keeps its five variants, mapped onto roles, and gains a `role` prop; `AppTextField` loses its box for a line; the frames take the paper ground. Their paddings are in `apps/mobile/src/theme/parts/shared.ts`. The developer's warning colours keep today's tokens until Z1.

### F2: the gate refuses a raw look value (hub)

**Files:** `lint/style-tokens.js`, `lint/style-tokens.test.ts`, `lint/workspace-imports.js` (the plugin object at its end, which is where this repository's rules are registered: one line), `eslint.config.js`, and lines in `docs/CONVENTIONS.md` (section 2) and `docs/zones/gate.md`.

A rule of the repository's own, `proximity/style-tokens`, for `apps/mobile` outside `apps/mobile/src/theme/` and test files. It fails:

1. a number other than 0 or 1 written as a value inside an object handed to `StyleSheet.create` or `themedStyles`, or inside a `style` attribute, at any depth, unless the key is `flex`, `flexGrow`, `flexShrink`, `zIndex` or `aspectRatio`;
2. a string written for `fontFamily` or `fontWeight` in such an object;
3. an import of `PALETTES` outside `apps/mobile/src/theme/`;
4. an import of anything under `apps/mobile/src/gallery/` from outside that folder, except by `apps/mobile/app/gallery.tsx` (the reviewer's: one static import would put the fixtures in the built bundle, and the gate would say nothing).

The colour rule that exists stays, and still excepts `tokens.ts` alone. New selectors are added to the app's one `APP_RESTRICTED_SYNTAX` list or carried by the rule itself, never by a second `no-restricted-syntax` block.

**What the gate must show:** each of these, planted and run through `npm run check` itself, fails with the rule's message and passes once removed: `padding: 12` in a `StyleSheet.create`; `{ width: 7 }` in a `style` attribute; `fontFamily: "Overpass"`; `fontWeight: "700"`; a hex colour in a component; a hex colour in a measures file; `import { PALETTES }` in a component; an import of the gallery's scenes from a screen. The rule's own tests run with a count above zero. The tree as it stands passes, or the report lists each line that had to change.

**What it cannot see,** written into `docs/CONVENTIONS.md` as left to a reviewer: a number that arrives through a variable or a spread; a number in a prop that is not `style`. The drawn components close the second by type: `Figure`'s `size` is a key of `FIGURE_SIZES`.

**A branch in flight must pass the rule when it lands** (the second review's): today's tree holds no raw number in a style, and a branch written before F2 may.

F1b and F2 meet in one place: F1b's code must pass F2's rule, whichever lands second.

## 3. The pure parts

Each is a plain module under `apps/mobile/src/lib/`, importing nothing of React Native or Expo and reading no clock, with its test beside it. Each drawing rule comes in two functions: one that says **what** is drawn, and one that says **where**, in layout units, from the geometry of `tokens.ts`. The components only turn rectangles into views, because the app has no way to test a component.

| Module | Task | What it answers | Rule |
|---|---|---|---|
| `figure.ts` | P | `figureOf(number)`: which squares, how many wear the colour, which colour, whether it sits on a bar; `figureRects(figure, size)` | The notes' generator, ported exactly: 155 masks; figure `number mod 155`; on a bar when `floor(number / 155)` is odd; colour `number mod 3`; the colour on the last 1 of 3 squares, 2 of 4 or 5, 3 of 6. On a bar, with `shrink = round(square / 2) + 1`, each square's top and height are multiplied by `(whole − shrink − 1) / whole` and the bar is `whole` by `shrink − 1` at `whole − shrink + 1`. **Keep the script's order of arithmetic for a square's height on a bar** (V1a's review, narrowed by P's builder): the table holds the unrounded doubles the script computes, multiplying first and dividing after, and for the height any other order fails the comparison in the last digit. For a square's top the order makes no difference. As built it also exports the rectangle type the other rules and the drawn parts share, `Rect` |
| `memberCue.ts` | P | `memberCue(roomId, memberKey)`: the number a member's figure is drawn from | "The numbers", below. As built, 930 is the product of three named numbers: 155 shapes, 2 series, 3 colours |
| `ageGauge.ts` | P | `gaugeOf(ageMs)`: the pieces, the cap's width, the count squares; `gaugeRects(gauge)` | Whole minutes of age; one piece of every unit reached; `min(6, count − 1)` squares for the largest unit |
| `silence.ts` | P | `silenceTicks(gapMs)`: 0 under 90 s, else `min(10, floor(log2(gap / 90 s)) + 1)`; `silenceHeight(ticks)`; and, as built, `silenceGapMs(earlierSentAtMs, laterSentAtMs)` and `silenceRects(ticks)`, the dashed line and the ticks as rectangles, held to the table. **It has no form for the shorter ticks above a join** (`SILENCE.tickWidthBeforeJoin`), and that is right: they belong to the merge's drawing and are X1's, which gives `silenceRects` the width when it draws the two lines above a join. M does not model them and no part draws them before X1 | The gap is the difference of two `sentAtMs`, in milliseconds. **The script's way of getting a gap is not ported:** it subtracts seconds of the day and takes the present "mod 24 hours", which is wrong across midnight and past a day (the reviewer's). Only its tick expression is, `Math.log(gap / 90) / Math.LN2`, so that an exact doubling rounds as the mockup's does |
| `listening.ts` | M | The stretches of time the phone was not connected | "Not heard", below |
| `transcriptRows.ts` | M | The conversation's rows from the log's lines: which message heads a run, which carries a time, where a silence or a not-heard stretch stands, the marker line, the dense form | The script's `transcript`: a head on the first message, on a change of sender and after a silence; a time on the first and after a silence. An unsent line has no time: no silence is drawn before it, and it does not move the time the next silence is measured from. **That is the silence's reckoning only.** It says nothing of the pile, in whose count an unsent line is a line like any other (below) |
| `standing.ts` | M | Which strip, in which tone, with which sentence code and action | The script's `standingStrip`, plus "not configured" |
| `composerLook.ts` | M | The line's kind, Send's look, the hint's code | Section 4, "Send": the script's `composer`, but for a dropped connection's first ten seconds, where the owner's answer stands and not the drawing |
| `barShedding.ts` | M | What the bar drops at a text scale, and its rows' heights. The scale it is handed is the theme's | The notes' table, without its reach row, which the app does not have (the owner's): from 1.3 the name key shows the name alone and the members key drops its figures; above 1.5 the age takes a row of its own. Held to V1a's rows for the bar without the reach row. Name row `ceil(20 s)`, the age's row `ceil(16 s)`, keys `max(48, ceil(34 s + 14))` |
| `roomPage.ts` | M | The page's model and its types (section 4) | It joins the part functions |
| `serverClock.ts` | M | The server's time now | `serverNowMs`, moved out of `polls.ts` |
| `pile.ts` | PL1 | `pileOf(lines, droppedBefore, lastIndexInView)`: the head's pile and the foot's; `pileRects(pile)` | The growing pile, "The pile", below. One rule, no switch |

### How the tests are held to the mockup

**The mockup's own script is run, unchanged, and what it draws is the tests' expected values.** The reviewer ran it in Node under a stand-in `document` of about 25 lines and all 35 scenes drew. The stand-in must give the script `createElement` and `createTextNode`, `className`, `style`, `setAttribute` and `removeAttribute`, `classList.add` and `contains`, `children`, `appendChild`, `cloneNode(true)`, `querySelector(".e-gutter")`, `querySelectorAll("[data-press]")` and a canvas's `measureText`; `shared\model.js` needs `window` and `Intl`.

- **V1a is on `main`** (decision 4; `62b6797`): `scripts/lineage-vectors.ts`, run as `node scripts/lineage-vectors.ts docs/plans/ui/phase3/mockups`, with the stand-in in `scripts/lib/mockup.ts`. It wrote `apps/mobile/src/lib/lineageVectors.ts` from the script as it stands since 22:04, and the file's head carries the data hash and the SHA-256 of the script and of the stylesheet. Its tables: every figure for numbers 0 to 929 at the conversation's size and a handful at every size, keyed by the drawn width; the gauge at 80 ages; 39 silences; and the top bar's rows at 9 text scales, with and without the reach row.
  - **How it reads the script** (the second review's): the script gives out only its page's `render`, its options and the scaffold's `pageModel`; its figure, gauge and silence functions are private. So each table starts from one scene's model, changes the one input its rule reads, draws the whole page, and reads the pieces out of the stand-in's tree. Nothing in the table is computed by the tool.
  - **Two limits follow.** A silence's gap comes from two times of day, so every gap in the table lies inside one day. And the pile is not in the table: it was left out while the choice between its two drawings was open. The owner has chosen, so PL1 adds the growing pile's table to the same script.
- **V1b, which waits only on V1a now that the merge has landed:** `scripts/lineage-scenes.ts`, run on the same folder. It writes the gallery's fixtures, `apps/mobile/src/gallery/scenes.ts`, and what the mockup drew for each scene, `apps/mobile/src/gallery/sceneVectors.ts`: the rows in order by kind, which are heads, which carry a time, each silence's ticks, the strip's tone, Send's look, the line's kind, the counts on the members key. **The translation from the mockup's scene to the app's shapes is written in that script** (finding 4):

  | The mockup's scene | The app's shape, after the merge branch |
  |---|---|
  | `roomState.roomsEndedInto` of 0 | `joined: []` |
  | `roomsEndedInto` of 1, in `merged-in` | `joined` with one room: the id of the room of five, and `arrived`'s length as its count |
  | Every room state | `mergedFrom: []`, except in `joined-older` and `joined-older-renamed`: the room before, with the reason `merged` in place of `entered` |
  | `ui.mergeAfterKey` | A marker line in the log after that line: a room joined, with its count, in `merged-in`; joined an older room, renamed or not, in the other two |
  | `seenNicknames`, a plain object | What `rememberNicknames` returns on `main` then |
  | `anotherName` | What `useAnotherNickname` returns after M: `canAsk`, `isAsking`, `result` |
  | `connection`, a bare state | A snapshot: the state, and a last welcome at the scene's time, or none in a scene before the first connection (`finding-position`), as the app starts with none (the lead's correction, 2026-11-15, from V1b's review) |
  | `droppedBefore` | The log's dropped count |
  | `ui.readingOlder` | Where the list stands |
  | `isKeyboardOpen` | The frame 412 × 615 and a bottom inset of 0 |
  | The figure numbers, the room's name, the room before and its names, the nearest area, the changes left | Kept apart, as what the app does not hold |

- **V1b's fixtures have a type of their own,** declared in the generated file (the second review's): `isAsking` is on `main` only once M has landed, and the dropped count only once L1 has, so the fixture cannot be typed by what the app's modules export then. A marker line's key is the log's own, `merged:<room id>` or `joined:<room id>`. In the two `joined-older` scenes the lines before the marker carry the old room's id and the names seen hold both rooms, or the rule "the reader's room now" (below) is exercised by nothing. The stand-in needs two more things for these scenes, `lastChild` and `querySelectorAll(".e-hbar-tick")`, so V1b adds them to `scripts/lib/mockup.ts`, after V1a, not beside it.
- **Both generated files meet the format check** by calling the formatter's own `format` with the repository's config, as V1a's script does. `.prettierignore` does not change. (The first revision cited `scripts/lib/cuss-list.ts` for this; it writes its lines by hand.)
- **The second run is named** (finding 4): the lead runs both scripts again at every change to the mockup and before T6. Each script takes `--check`, which writes nothing and fails when the folder's data hash, worked out as the scaffold's own `dataHash` does, or the script's SHA-256 is not the one in the generated file's header. The gate itself never reads outside the repository.

**What the vectors do not hold,** and what holds it instead (the reviewer's four gaps):

| Gap | Held by |
|---|---|
| Vectors nobody made again | The second run and `--check`, above |
| The stand-in figure number, which the mockup does not have | Hand-worked values, below |
| The stylesheet's numbers | The measures files' three checks (section 2) |
| What a component measures: the name key's form, the composer's height, the last line in view | The gallery, by eye and by measurement (section 5). The composer's height in `moved-typing` and `keyboard-open` is whatever the stand-in's canvas says, so it is not a vector |

Vectors alone would let a wrong generator pass everything, so each test also holds numbers worked out by hand. Both reviewers worked them again against the script and found them right.

**Which rows are in V1a's table, and which are a task's own tests** (the second review's; the lead's word):

- **In the table,** and so part of V1a's "done": the figure table, the five figures, the silences inside a day, the gauge, and the bar's heights.
- **P's own tests,** since the mockup cannot make them: the stand-in number's hashes, and the two silences across midnight and over a day.
- **P's own as well, from V1a's review:** the silence at its cap of ten ticks, which no gap inside a day reaches.
- **PL1's:** the pile's rows, in the table once PL1 has added it.

| Rule | Input | Expected |
|---|---|---|
| Figure table | the 155 masks | begins `56, 57, 182, 63, 176, 58, 376, 500, 27, 484, 423, 30, 94, 318, 316, 125, 122, 126, 124, 187, 186, 189`; ends `472, 200, 480, 496, 416`; the sizes of the first 22 run 3, 4, 5, 6, 3, 4, 5, 6, 4, 5, 6, 4, 5, 6, then 5, 6 four times |
| Figure | number 0 | squares (1,0) (1,1) (1,2); the last one coloured; colour 0; no bar |
| Figure | number 1 | squares (0,0) (1,0) (1,1) (1,2); the last two coloured; colour 1 |
| Figure | number 6 | squares (1,0) (1,1) (1,2) (2,0) (2,2); the last two coloured; colour 0 |
| Figure | number 155; number 310 | the squares of number 0: on a bar, colour 2; no bar, colour 1 |
| Silence | 89 s; 90 s; 9 min; 30 min; 1 h; 8 h; 12.8 h and over | none; 1 tick, 17 high; 3, 27; 5, 37; 6, 42; 9, 57; 10, 62 |
| Silence | a line at 23:59:00 and the next at 00:10:00 the day after; a gap of 25 hours | 3 ticks, 27 high; 10 ticks, 62 high. No scene crosses midnight, so only these two hold the rule |
| Silence, the cap | a gap of 92,160 s (25.6 hours); a gap of 200,000 s | 10 ticks, 62 high, both. Uncapped they would be 11 and 12. **Nothing else holds the cap** (V1a's review): no gap inside a day reaches it, and 25 hours gives ten ticks with or without it |
| Gauge | 9 min; 38 min; 8 h 30; 3 days 4 h | the cap alone, 12 wide; the ten-minute piece and 2 squares, cap 12; six-hours, hour and ten-minute pieces, no square, cap 22; day, six-hours, hour and ten-minute pieces and 2 squares, cap 24 |
| Bar's height under the inset | text scale 1; 1.3; 1.6; 2 | 68; 85; 127; 154 |
| Pile, growing, counting dropped lines | 4; 9; 25; 99; 512 (300 kept and 212 dropped) | 4 bricks, 18 high, the block at its full three rows; 9 bricks, no course, 18 high; 9 bricks, 2 courses (the upper 4 long), 27 high; 9 bricks, 4 courses, 35 high; 9 bricks, 6 courses, 43 high |
| Pile, growing, the head at the oldest line kept | the view at the 1st kept of 300, with 212 dropped | 1 coloured brick and 8 empty outlines, over 204 messages in courses |

A square is written (row, column), from the top left. The figure table was read by running the script's own generator in memory, again on the script as it now stands: it is unchanged.

### The numbers the figures need

A figure is drawn from one whole number per member per room. The mockup takes it as given by the server with the name. **The app does not hold it,** and the server does not send it.

**For the first slice, a stand-in the phone works out** (`memberCue.ts`), written so that a builder cannot get it two ways (the reviewer's):

- The text hashed is the room id, a bar, the member key: `roomId + "|" + memberKey`.
- **The room id is the reader's room now, for every line.** Never a line's own `message.roomId`: after a merge a carried line has the old room's id, and using it gives one person two figures in one conversation.
- The hash is FNV-1a, 32 bits: start at 2166136261; for each UTF-16 code unit, exclusive-or it in, then multiply by 16777619 with `Math.imul`; read the result as unsigned.
- **The number is the hash `mod 930`** (decision 7). A figure's look has 930 forms, not 310: shape and bar repeat every 310, colour every 3, and the two share no factor.
- Hand-worked values, the test's own: the empty text gives 2166136261; `"a"` gives 3826002220, the published value; `"1794387600000-12|m7"` gives 4057533930, so number 660: figure 40, no bar, colour 0; `"1794387600000-12|m8"` gives 3839424883, so 793: figure 18, on a bar, colour 1; `"1794387600000-13|m7"` gives 2559762163, so 403: figure 93, no bar, colour 1.

It needs nothing from the server; every phone in a room draws the same figure for the same person; and a person's figure is new in each room, as the owner decided for a person's mark (2026-11-14: "a person stays new in every room, name and mark alike"). It tells a phone nothing new: both inputs are already on it. **What it costs:** two members can be dealt the same number. By arithmetic, with 930: about one room of 12 in fourteen has two people alike in figure and colour (it was one in five with 310), and about one in three still has two of the same shape; in the room of 200 about 21 pairs of twins are expected (it was 64). It also gives everyone on the absorbed side of a merge a new figure, though they keep their names. Telling who is who was the owner's one complaint about the look, so **the twins go before the owner as pictures** (section 9).

**The cure is a change to what the server sends, and that is a feature change with its own spec** (X2). Its smallest form: one field, `cue`, a whole number from 0, on each member of a room state, given by the store that gives the name, at the same moment; the lowest number no present member holds; kept through a change of name; and through a merge kept unless someone in the room joined already holds it, as names are. Nothing is added to a delivered message: the phone remembers the last number it saw for each member key in the room as `rememberNicknames` remembers names. The same spec can carry the reader's changes of name left. **Bring it forward** (the reviewer's): the spec is the lead's to write, or to give to whoever writes specs, while steps 3 to 5 are built (the second review found it given to nobody), so that X2 can be built as soon as the switch has landed, and it stands third in the lane after it. It is not built beside the first slice, because it changes the room state the gallery's fixtures are checked against: when it lands, V1b's script gains the figure numbers it already holds and is run again.

### Not heard (finding 6, decision 6)

A silence says the room was quiet. The phone knows only that it heard nothing, and the server keeps no messages: what was said while a phone was not connected never reaches it.

- **What the app holds:** the connection's changes of state, which the socket client already tells its subscribers. Nothing keeps when they happened.
- **What is kept:** `listening.ts` holds the stretches during which the connection was anything but connected, each as a start and an end in the server's time (by the last welcome). It is a pure reducer over "the connection changed, at this time". T6's `apps/mobile/src/hooks/useListening.ts` feeds it from the client, whose `subscribe` tells of every change and whose snapshot holds the state and the last welcome (the second reviewer read both). Three details for M (the second review's):
  - The client starts as reconnecting, with no welcome and so no server time. The reducer takes such a change and records nothing until the connection has first been connected: no line can be older than that.
  - **A stretch is dropped only when it ends before the oldest line the log keeps.** A cap by number would turn an old dotted stretch back into a silence at the next drop, which states something false.
  - The stretches are kept through a change of room and through a merge; they are times, not lines.
- **The rule** (`transcriptRows.ts`): between two lines with times, and from the last line to the present, if any such stretch overlaps the gap, **no silence is drawn**, however long the gap. In its place stands a **not-heard stretch**: the line runs dotted in `faint`, the look the thread has where there is no room, 17 high (a silence of one tick), with no ticks. It claims no length and no quiet. Otherwise the silence is drawn by its ticks. So the silence to the present does not grow while the connection is down.
- A drop of two seconds between two lines a minute apart draws the stretch too: something may have been said in it.
- **The designer's, and not in the mockup.** No scene shows it: in `offline` and `reconnecting` the last line is under a minute old. It should be drawn into the mockup at its next round. The lead put the choice to the designer; it is section 9's to show the owner.
- **A hole, said plainly:** an app the phone suspended, whose connection was never seen to drop, is counted as having listened. The app also knows when it left the front and came back (`useAppReturnedToFront.ts`), which would narrow the hole (the second review's, offered as a choice). **Not taken now** (the designer's): in the web build a hidden tab keeps its connection and goes on receiving, so counting every return as time not listened would draw false stretches there, and telling a phone from a browser needs a platform twin. If the first trial on phones shows silences drawn over a pocketed phone, that twin is the cure.

### The pile (finding 5, decision 6)

**The owner chose the pile that always grows** (2026-11-14, over an exact count, on `stack-two-ways.png`). As the notes stand after their last round:

- **Its place.** A box 14 wide at x 2 to 16 of the gutter, left of the line, so nothing a row draws meets it: knots begin at x 16 and ticks at x 24.
- **Its bricks.** The nine messages nearest the view, 4 × 4, three to a row, in the sender's colour, the reader's in ink; message k, numbered in the whole conversation from 1, in place (k − 1) mod 9. A brick's place is fixed by its message's number, never by where it sits in the pile. The block of bricks keeps its full three rows whenever it holds a brick. A place whose message the phone has dropped is an empty outline.
- **Its courses.** Every message further away lies in a course above the bricks, the first holding 10 and each above twice as many; a course being filled is as long as it is full.
- **What it counts: the whole conversation on this phone,** the lines the log keeps plus those it has dropped. **Every line that is not a marker counts** (the lead's choice, 2026-11-14, after L1's review): delivered messages, and the reader's own lines that are waiting, sent, refused or not delivered, the ones carried from the room left among them. It is what L1 built and how the mockup's script numbers what it is handed, unsent lines included, so PL1's table and the app agree.
- **A line's number** is the log's dropped count, plus its rank among the lines the log holds now that are not markers, counted from 1. The rule is asked afresh at every change of the log and remembers nothing.
- **The head** counts from the first message to the last in view. **The foot** holds those below the view, the same way up; its bricks are the nine nearest the view, each in the place its own number gives, and are not renumbered at the view. It is not a count.

**The exact count is not built, and there is no switch for it** (the designer's, as the lead asked: whichever is less code). A switch would mean the second rule, its vectors and its tests, kept for an answer the owner did not give. `pile.ts` holds the growing rule, and nothing else; `Pile.tsx` draws its rectangles.

**What the count costs, known and accepted with the lead's choice:**

- A waiting line that is cut and later delivered is counted twice: the reader sends, 300 other messages are delivered, then the reader's own delivery comes, and 301 messages read as 302.
- A refused line, or one carried from the room left, that is cut counts as a message though the room never had it.

Both need a conversation past 300 lines with the reader's own unsent line at its far end. The growing pile is not read as a count, and one too many lengthens a course by a fraction of a pixel.

**A line's place is not fixed, and a brick can move** (found by L1's review; the answer is the designer's). The notes say a brick never moves while it stands, and this plan said a brick's place is fixed by its message's number. Both are true of a line whose place in the conversation is settled. They are not true of the reader's own line while it waits:

- **What the log does.** The reader's waiting line stands where it was written, at the end. When its delivery comes, the log takes the waiting line out and puts the delivered copy at the end, where the server placed it. Every line that arrived in between then stands one earlier. If nothing arrived in between, nothing changes place.
- **What the rule does with it.** Nothing special. The numbers are ranks, so at that moment each line that arrived in between has a number one lower and the reader's line has the newest. The total is the same.
- **What PL2 draws at that moment.** The reader's ink brick stands in the newest place, and the brick of each line that arrived in between stands one place earlier than it did. With no motion, which is how PL2 is built, they are simply there. How it moves is B5's.
- **How often.** Only when another message arrives between the reader's send and its own delivery, which is one trip to the server and back: seldom in a quiet room, now and then in a fast one, and then by one place for one or two bricks.
- **Accepted as it is, and said,** in PL2's report and to the mockup's designer, as something a person can see. Three reasons. The conversation's own rows do the same thing at the same moment: the reader's message moves below what arrived while it waited, and the pile shows what the list shows. The server's order is the room's order, and the waiting line's place was only the phone's guess. And any cure that held a brick still would need a memory of where each brick stood, which a pure rule does not have.
- **If it is to be cured, the cure lives in `pile.ts`,** as one more line of the rule: the reader's lines that still wait are numbered after every other line, so a settled line's brick never moves and only the reader's waiting brick does. It is not built: it makes the pile's order differ from the list's for those lines, and the split at the view has to follow it. It is not a change to the log. **A change to the log, so that a delivered copy took its waiting line's place, would show the reader an order no one else has,** and would be a task of its own; it is not proposed.
- **One more thing moves the count, rarely:** a waiting line carried from the room left, once the server accepts it, is taken out of the log, since it went to a conversation the phone no longer shows. The total falls by one. It can happen only just after a change of room.

**How long the count lasts** (L1's review). The count is a field of the log, beside its lines, in the one place the page keeps them. So it lasts exactly as long as the lines do, and whatever empties the conversation sets it to 0: a change of room, a reload, the page being taken down. The pile therefore never claims more than the conversation this phone shows and what it dropped from it, and nothing in this plan needs the count to outlast the lines. **What is unchecked** is whether the page stays up under the debug screen and the gallery on a phone, which matters for the conversation as much as for the pile: `docs/zones/rooms.md` has it "read in the navigator's source for the web; not seen on a phone". It is checked by T6, which first puts a way to the debug screen on the new page, and again by PL2, which first draws the pile (section 6). Opened by its address, the debug screen comes back through a fresh page, and the conversation is gone then as it is today.

**The pile is built in two steps,** because its rule waits on nothing and its drawing waits on the list:

- **PL1, with the other drawing rules:** `pile.ts` and its test, and the pile's table added to V1a's script, with the generated table made again.
- **PL2, right after S1:** `Pile.tsx`, its board, and its lines in the model and the page's hook; head and foot from the last line in view, which S1 brings.

**L1: the log counts what it drops** (decision 6). Past 300 lines the log drops its oldest (`newest()` in `apps/mobile/src/lib/messageLog.ts`) and counts nothing, so a pile made from the kept lines alone would state a count that is short. What it takes: **one number in the log,** `droppedBefore`, raised by every line each cut removes that is not a marker (so the reader's unsent lines are counted, as above), set to 0 at a change of room, and kept through a merge that joins and through the same room. It is built (`t3/track-dropped-message-count`), and reviewed. It touches `apps/mobile/src/lib/messageLog.ts` and `apps/mobile/src/lib/messageLog.test.ts`, and nothing else: about fifteen lines and their tests. It changes nothing a person sees by itself. **It is a task of its own** (the designer's), because it needs nothing of the look, no other task touches the log before B3, the merge that rewrote the file has landed, and with it on `main` early V1b's fixtures and M's types can name the count as the log does.

## 4. The components

### The contract, landed by M (finding 2, decision 2)

**The page is drawn from one decided value.** `RoomPage` (`apps/mobile/src/components/RoomPage.tsx`) draws a `RoomPageModel` and calls back; it holds no rule. `RoomScreen` (`apps/mobile/src/screens/RoomScreen.tsx`) is the route's screen: it calls `useRoomPage` (`apps/mobile/src/hooks/useRoomPage.ts`), which wires today's hooks in today's order, and hands the result to `RoomPage`. The gallery hands `RoomPage` a model made from a fixture by the same functions.

M lands, in `apps/mobile/src/lib/roomPage.ts`, with its tests:

1. **The model's types,** one per part: the strip or none; the bar or none; the rows; the tail; the overlay (the count below, the card, both `null` in the first slice); the piles (`null` until PL2); the composer; the page with no room or none; what is open; **and the two sheets' parts, present whenever there is a room** (the second review's finding 2):
   - *the members sheet's part:* each member's key, name, whether they are the reader, whether away, and figure number; and the values of its two header sentences (how many people; the room sentence's count, reach and start);
   - *the name sheet's part:* the reader's name and figure number; `canAsk`, `isAsking`, the result of the last request and its tone; and the cuss filter's choice: on, off, not saved, or not yet read.

   A part that comes after the switch has its place in the types from the start, so that the page never changes shape.
2. **The callbacks' type,** `RoomPageActions`: send; change the draft; open a sheet and close it; ask for another name; switch the filter; go to the newest; close a card; try a line again; open settings; use it here; go on from the first screen; open the debug screen. Those with nothing behind them yet are absent from the model's parts, so nothing pressable is drawn for them.
3. **Who hides listed words: the model.** The part function for rows is handed `hide`, the one function the screen's single `useCussFilter` returns, and a row carries its text as the reader is shown it. A component never calls `hide`. The log and the draft are never touched, so the filter still works at draw time and never on what is stored or sent (`docs/zones/mobile.md`). The polls panel keeps its own `hide` prop, as today.
4. **The polls panel's place.** `RoomPage` takes one more prop beside the model, `pollsPanel`. **It is the body of the panel and nothing more: no dim, no title, no Close. The shell owns the sheet it stands in** (the lead's word): while what is open is the polls, `RoomPage` draws `Sheet` as its top layer, hands it the way to close, and places `pollsPanel` inside. `RoomScreen` makes the body from `useRoomPolls`, `seen` and `hide`, which the panel needs whole; the gallery leaves it empty. The model carries only what the key shows: the number open, or `null`.
5. **The clock.** The time is an input, `nowMs`, in the server's clock. M gives its rate as a pure rule: a step of one second while the room is under a minute old, when its age reads in seconds, and fifteen seconds after. T6's `apps/mobile/src/hooks/usePageClock.ts` keeps it; the gallery hands the scene's own time, still.
6. **The insets.** `PageInsets`, a top and a bottom. `PageFrame` takes them from the safe area, with the top at 0 because the root layout already keeps every screen under the status bar, and pads the page's foot by the bottom one, so the composer knows nothing of insets. The gallery's frame hands its own: 24, or 0 with the keyboard.
7. **What only a component can measure,** and so is in no model and no vector: the name key's form (one line, broken before the name, the name alone), by the width it is given; the composer's height, from the field's own content; the last line in view, from the list; the height of the stack over the conversation's foot. **The text scale is not measured by a part: it is read from `useTheme()`** (the second review's finding 3), and `TopBar` hands it to `barShedding`.
8. **What stays the same row.** The model is a joining of part functions, each from its own inputs, and `useRoomPage` remembers each part by those inputs. The rows are made again only when the log's lines, the names seen, the figure numbers, `hide`, the room's size class or the not-heard record change. **The draft, the clock and the scroll are not among the rows' inputs:** the draft feeds the composer, the clock the bar and the one tail row, the scroll the overlay and the piles. A row hands its component only values that compare equal when nothing of its own changed (the line, a name, a number, two booleans, a time), so a row component that is remembered is not drawn again.
9. **A message's time is carried as a time,** with whether it shows; the words are made at draw time. The mockup's times are fixed to British form and UTC and the gate runs on a machine five hours behind, so a model that carried the text would fail its own test (the reviewer's).
10. **A placed part's props are a rule, not a list** (the second review's finding 1, the lead's word): a part the shell places is handed **its part of the model, whole, and the actions,** and beyond those only the extra its row in "Each component" names (an element, an inset, the draft). So a field added to the contract reaches the part that needs it with no change to `RoomPage.tsx`, and no part's builder ever edits that file.
11. **When the contract is short** (the lead's word): a part's builder who needs a field the contract does not have **reports the field to the lead, goes on with a stand-in of its own that is marked** (a value on its board, named as a stand-in in its report), **and edits neither `roomPage.ts` nor `RoomPage.tsx`.** The lead orders the change to the contract as its own small change, landed alone; the builder merges `main` and drops the stand-in.

**Two more states of the position report, and one rule M must not write a second time** (Rough positions, reviewed, waiting on the owner's approval). The branch adds two kinds to the report's status, too rough and needs precise, and its fix round put the plain page's two choices into a pure module, `apps/mobile/src/lib/chatSummary.ts`: `reportSentence`, the sentence code for a report's status, and `roomSummary`, what stands for the room: waiting, not known, no room, or the room. In it lives a rule of that feature's spec: a reader whose reading was set aside as too rough is never told that nobody is near; with a room state and no room they are told their room is not known.

- **M uses it** (the designer's). The page with no room asks `roomSummary` which of the four holds and `reportSentence` for the report's words, and maps the answer and the report's kind to its own states. It does not copy the rule into `roomPage.ts`, replace the module, or leave it to the plain page: `chatSummary.ts` outlives the plain page, and T6 does not delete it.
- **The page's states from it:**

  | What stands for the room | The report | The page |
  |---|---|---|
  | Waiting | Starting, reported, or not answered | Looking |
  | Not known | Refused permission | Refused |
  | Not known | No position | No position |
  | Not known | Too rough | Stands with "no position": the thread's break, the app tries again by itself. Its sentence: "Your phone's position is too rough to put you in a room. The app keeps trying." |
  | Not known | Needs precise | Stands with "refused": the bar across; it is put right in the phone's settings, so B2's key serves it too. Its sentence: "The app needs precise location to put you in a room. Your phone gives it only an approximate position: allow precise location in your phone's settings." |
  | Not known | Anything else (the server refused the report, the app has no server, the connection has stopped) | Looking's frame, with the report's or the connection's sentence |
  | No room | Any | Nobody near |

- **If the branch is not on `main` when M is built,** M writes the same decision from the kinds that exist, in its own module, with a switch that does not compile on a new kind. Whichever of the two lands second then routes the page's decision through `chatSummary.ts`, as a small change the lead orders. T6 does not land without the two states, since nothing the plain page says may be lost at the switch.

**Where the new look names the app** (the owner named it Blip, 2026-11-14). In one place: the first screen's headline, which B1 draws, says "Blip puts you in a chat with the people around you." in place of "This app puts you…" (the designer's wording, the lead's to confirm, since the words are the lead's). Nowhere else: the page with a room has no title, as the mockup draws it and the owner approved it, and the top bar's first row is the room's name; the sheets and the pages with no room say "the app" where they speak of it. The plain page's title, "Blip", goes at the switch. So from T6 until B1 lands no screen of the app says its name; it is on the phone's own list of apps and nowhere inside. Where the name or a mark stands on the page for good is a piece of design not yet done (the owner: "we'll base the logo on the styles in the app"). Section 9 puts it before the owner.

**Three things W's review left for the tasks that will meet them:**

- **The name sheet's note is untrue at a merge.** "It changes when your room does." A merge that joins keeps a person's name unless it clashes. X1 settles the note with the merge's own sentences.
- **"Phone" in the web build.** The two report sentences, and Rough positions' two, say "your phone" and "your phone's settings" in a browser too. B1 and B2, which draw the first screen and the way to settings, either word the web build apart or accept it; until then it stands.
- **A short time's text is the phone's own.** `formatShortTime` follows the phone's language and region. Nothing parses the text, and nothing sizes a column to five characters: the time's box takes the width of its text. T2 first draws it and owes a look on an emulator.

**Three corrections to what the first version said the app holds** (the reviewer's check 1):

- `useAnotherNickname` returns `canAsk`, `ask` and `result`; that a request is on its way stays inside it. M makes it return `isAsking` as well, one line in `apps/mobile/src/hooks/useAnotherNickname.ts`.
- `serverNowMs` is called by `apps/mobile/src/hooks/useRoomPolls.ts` and tested in `apps/mobile/src/lib/polls.test.ts`; `polls.ts` only holds it. Moving it to `serverClock.ts` touches all three, and M owns the move.
- Whether the location permission was ever asked is not held (section 1). It is B1's.

So "every hook stays as it is" is true of all but those two.

### Send while the connection is down (the owner's answer)

The owner, 2026-11-14: while the connection is down, Send works for the first ten seconds, while the app says "Connecting…", and is off once it says "No connection". It replaces the default they had let stand, under which Send always took a message and marked it "may or may not have been delivered" after ten seconds.

| The connection | Send | The writing line | The strip |
|---|---|---|---|
| Connected | Takes a message | The room's line | Nothing |
| Reconnecting: the first ten seconds of a drop | Takes a message; it goes when the connection returns | The room's line | "Connecting…" |
| Offline: from ten seconds on | **Off** | Dashed | "No connection…" |
| Replaced or stopped | Off, as today | Dashed | Its sentence |

- **Where the rule is written.** `chooseSend` in `apps/mobile/src/lib/sendChoice.ts` is asked by the page, to turn Send on or off, and by the sending hook, before it sends, so that the two cannot disagree. The answer goes there: it gives "unavailable" when the connection's state is offline. `composerLook.ts` reads it and adds nothing of its own. There is no switch.
- **It is a behaviour change, made by M and named in M's report.** The plain page asks the same function, so from the day M lands its Send is off as well once the app says "No connection". That is the owner's answer arriving before the new look, and nothing is lost by it: the words stay in the field.
- **What is left for B3.** A message written in those first ten seconds, when the connection then does not return, is still marked "may or may not have been delivered" though it was never sent. Try again is what puts that right.
- **Against the mockup.** The mockup draws Send off and the line dashed in both `reconnecting` and `offline`. `offline` now agrees with the app and is back in the check against the scenes. `reconnecting` does not, for Send's look and the line's kind: those two readings of that one scene are left out of the check, named with this reason, until the mockup's designer redraws it.

### The shape of the page

- **The room's line is in three pieces, each with its owner** (the second review's finding 6, the lead's word). The piece in the bar is the gauge's: it runs down from the cap (T1, with `AgeGauge`). **The still line the height of the conversation belongs to the conversation's part: `Transcript` draws it as its lowest layer, with `LineSegment`** (T2); the shell draws no line. The turn into the line a person writes on is the composer's (T3).
- **Two layers make the conversation,** both inside `Transcript`: that still line, and over it the list, whose rows are see-through except for what they draw. A row that changes the line (a silence, a not-heard stretch, later the rows before a join) covers it with paper and draws its own. The pile, when it comes, stands left of the line in a place no row draws in, so the order of layers no longer matters to it: the first version's worry about a silence's dashes over the pile is gone with the mockup's change.
- **The list is not inverted.** Its content is pushed to the bottom when short. In the first slice it follows the newest whenever a line arrives, as the plain page does. S1 changes that.
- **The stack over the conversation's foot exists from the first slice,** empty: `Overlay.tsx` is a stack with three named places (the foot's pile, the "new messages" key, a card) that reports its height, and the list ends in an inset of that height. T2 and T3 meet only there, through the page (the reviewer's). S1, PL2 and C1 each fill their own place.
- **A sheet is a layer inside the page,** not a system modal: the page dimmed, the sheet from the bottom. A system modal would cover the made-up-position bar, could not be drawn inside the gallery's frame, and differs in the browser.
- **The back key** (decision 8). In the web build the web library's `BackHandler` does nothing but write an error to the console each time a listener is added (`node_modules/react-native-web/dist/exports/BackHandler/index.js`), and Expo's log box shows errors in a dev build. So closing by a key is a hook with two files: `apps/mobile/src/hooks/useBackToClose.native.ts` listens to `BackHandler`; `apps/mobile/src/hooks/useBackToClose.web.ts` listens for Escape and never imports `BackHandler`. `Sheet.tsx` is written once and calls the hook. **Proved by T4:** on an emulator, Android's back closes a sheet; in the browser, Escape closes it and the console holds no such error.
- **The way to the debug screen** (decision 5). `PageFrame` owns a fixed press area at the page's top-left corner, 32 wide and 48 high, on every state of the page, whatever is drawn under it: the gauge's column in a room, the thread's head with no room. A long press there opens the debug screen. Nothing is drawn for it and a screen reader is not told of it. It does not reach the name key, which begins at 32, and nothing under it is pressable in any state (the second reviewer checked). It lies under an open sheet, so that a tap on the dim there closes the sheet. It opens a screen that shows real coordinates, so it stands with the gallery on the lead's list for before real users. `/debug` still opens it by address in the browser. It hangs on no drawing: `EmptyHead` can go without touching it.
- **What every component must never do:** work a value out in its render body that a pure module could; write a colour, a size, a weight or a face; hold a sentence (it is handed a code and values, or text a person wrote); read the clock, storage or the socket; call `hide`. A list of member text is keyed by id or place, never by the text.

### Each component

All under `apps/mobile/src/components/` unless a path is given. `RoomPage` places fifteen parts itself: `TopBar`, `Transcript`, `Composer`, `StandingStrip`, `Overlay`, `MembersSheet`, `NameSheet`, `Sheet` (for the polls panel's body, point 4), `BeforeRoomPage`, `PollsKey`, and, for after the switch, `NewMessagesKey`, `ChangeCard`, `Pile`, `RoomEndedPage` and `IntroPage`. G creates each of those files as a placeholder whose props follow point 10 (the last five draw nothing), so the task named here fills a file that already exists and never edits `RoomPage.tsx` (the designer's, in place of the reviewer's "each task changes its own slot line": that would give one file to five tasks at once). Every other file in the table is made by its own task.

A placeholder that draws nothing must still pass the linter, which refuses a parameter that is never read: it is declared with its props' type and takes no parameter, which the type allows (the second review asked how; this was not read in the installed preset, and G's gate run proves it).

| File | Given | States it must show | Task |
|---|---|---|---|
| `Figure.tsx` | A number or none, a size key, away, faint | Whole; away (ink squares outlined in grey, coloured ones in their colour); faint; on a bar; none; every size | D |
| `AgeGauge.tsx` | The gauge's rectangles | Under ten minutes; each unit; the deepest | D |
| `LineSegment.tsx` | A kind: room, dashed, dotted, former, former dashed; a length | Each kind, upright and across, and the turn with its corner | D |
| `Knot.tsx`, `StateSquare.tsx` | A kind | The reader's knot; the hollow knot; on its way, sent, may not have arrived, refused | D |
| `KeySurface.tsx` | Open or not, children | The raised key with its heavy left and bottom edge and turned corner, at rest and filled with ink. Used by the name key, the members key and the polls key (the reviewer's: nobody owned it) | D |
| `TopBar.tsx` | Name or none, age, gauge, the two keys' contents, a third key as an element or none | No name; a long age; each step of shedding; a key open. No reach row is built | T1 |
| `NameKey.tsx` | The sentence, the name, the figure, asking | One line; broken before the name; the name alone on two lines; asking; open | T1 |
| `MembersKey.tsx` | Here, away, two figures | Nobody away; away; no figures; open | T1 |
| `Transcript.tsx` | The rows, the tail, the inset at its foot | Empty with its sentence; one line; a screenful; 300; the dense form. It draws the room's still line under its list | T2 |
| `MessageRow.tsx` | One row: head or not, name, figure, a time and whether it shows, text as shown, state or none | Another's; the reader's with its knot and underlined name; each state; a long name; a long text; a refused text cut at three lines; dense. A message's text can be selected, as on the plain page | T2 |
| `SilenceRow.tsx` | Ticks, or not heard | 1 to 10 ticks; the dotted stretch | T2 |
| `MarkerRow.tsx` | The merge's marker | A room joined yours; your room joined an older one; renamed. A quiet row with the sentence; X1 adds the drawing | T2 |
| `Composer.tsx` | The line's kind, Send's look, the hint, the draft | Empty; a draft of one, three and many lines; no room; stopped; reconnecting, with Send on and the line whole; offline, with Send off and the line dashed; the keyboard open | T3 |
| `StandingStrip.tsx` | Tone, sentence, action or none | Quiet; warning; danger; with and without its key; a sentence of three lines | T3 |
| `Overlay.tsx` | Three places, each an element or none | Empty (no height); each alone; all three | T3 |
| `Sheet.tsx` | A title block, the way to close, children | Short; tall and scrolling; the keyboard open inside it. Used by the two sheets, and placed by the shell around the polls panel's body | T4 |
| `MembersSheet.tsx` | The members sheet's part | 2; 12 with one away; 200; a name of 40 characters. **The reader and someone away are marked as the mockup marks them:** by the app's own member label, "(you)" and "(away)", which therefore stays in the wording, with the reader's name underlined and an away member's figure in outline (the reviewer's) | T4 |
| `NameSheet.tsx` | The name sheet's part | May ask; asking; no more; a result; the filter on, off, not saved, not yet read (the row absent) | T4 |
| `PollsKey.tsx`; and the panel's body, exported from `PollsSheet.tsx` | The count or none; today's panel body | No poll; some. The body is today's, unchanged | T4b |
| `BeforeRoomPage.tsx`, `EmptyHead.tsx` | Which state, its sentences, the connection's line, a key or none | Looking; no position; refused; nobody near | T5 |
| `RoomPage.tsx`, `PageFrame.tsx` | The model, the callbacks, the draft, the polls panel, the insets | Every part in its place, real or placeholder | G |
| `NewMessagesKey.tsx` | The count | 1; many | S1 |
| `Pile.tsx` | A pile's rectangles and each brick's owner | None; fewer than nine bricks; nine bricks under courses; the reader's bricks in ink; a dropped message's empty outline; the tallest | PL2 |
| `ChangeCard.tsx`, `QuietRow.tsx`, `RoomEndedPage.tsx` | A card's sentence and swaps; a row's sentence and figures; the ended room's page | Each kind of card; closable or not; arrivals of 1, 2 and many; departures | C1 |
| `IntroPage.tsx` | The three sentences, Continue | Text at twice its size, with the promise and Continue held at the foot | B1 |

### What is replaced, what stays, and the plain page meanwhile

- **`/` stays the plain page until T6 lands, with everything it does today.** Everything before T6 only adds, and what it adds is reachable only in the gallery. After F1b the plain page's shared components are in the new colours and type, in light. T6 changes one line of `apps/mobile/app/index.tsx`.
- **Replaced, and deleted by T6:** `apps/mobile/src/screens/ChatScreen.tsx`, `apps/mobile/src/components/CussFilterBar.tsx`, `FixedScreenFrame` in `ScreenFrame.tsx`, and the plain page's own way to the polls: the `PollsSheet` wrapper with its show-and-hide control, and that control's sentence in `wording.ts`.
- **Added to, not reshaped, before the switch** (the second review's finding 4, the lead's word): `apps/mobile/src/components/PollsSheet.tsx`. T4b exports the panel's body from it, today's `ShownPolls`, and changes nothing the plain page uses. The first revision had T4b take the control out, which would have left polls unreachable on `main` between T4b and T6.
- **Changed by M, each by a line or a move:** `useAnotherNickname.ts`, `useRoomPolls.ts`, `polls.ts`, `polls.test.ts`.
- **Stays, and is not deleted with the plain page:** `apps/mobile/src/lib/chatSummary.ts`, once Rough positions has landed; the new page asks it as the plain page did.
- **Stay as they are:** every other hook and module the page uses, `DebugScreen.tsx` but for the gallery's row, `OverrideBar.tsx`'s place above the page.
- **Docs that name what goes,** all T6's: `docs/zones/mobile.md`; `docs/zones/rooms.md`, which names `ChatScreen.tsx` and "its five hooks"; `docs/PARALLEL.md` and `docs/PHONES.md`, which say "tap Debug at the top right" (the reviewer's).
- **One fault to cure while the page is rebuilt** (the lead's note in `docs/zones/rooms.md`): `useRoomMessages` hands the log a room learnt from a reply one render late. It is task R1, a fix, not a look.

## 5. A way to look

**A gallery inside the app, for development only:** a route, `/gallery`.

- **From the first day** (F1b) it holds boards: type in both appearances, with the fact face and with the font forced to fail; and the shape probe of section 8. F1b also writes the gallery's list, `apps/mobile/src/gallery/index.ts`, once, naming every board there will be, and creates each as an empty board. A later task fills its own board file and never edits the list (the reviewer found the first version's "no file is shared" untrue of that list).
- **The page's shell** (G, decision 2): `RoomPage.tsx` with every placed part's file as a placeholder that draws a labelled box of its part's size, the sizes in G's own measures file, `apps/mobile/src/theme/parts/page.ts`. From the day G lands, every scene opens and draws the whole page, part real or part placeholder, so each part's builder has a page to stand in.
- **The model meets the mockup here, before any part is built** (the second review's finding 5, the lead's word): G's "done" includes `apps/mobile/src/gallery/scenes.test.ts`, which holds the model of every scene the app can hold to what the mockup drew for it. A head, a time, a silence or a strip the model puts where the mockup does not is found while one builder is at work, not five.
- **The fixtures are the mockup's scenes,** translated by V1b (section 3). `apps/mobile/src/gallery/galleryScenes.ts` checks each room state against the protocol's schema as it loads and refuses one that fails.
- **Two ways to draw a scene.** *Held:* only what the app holds today. *As the mockup has it:* the fixture's figure numbers and room name fed through the same parts of the model the server's values will use, so a frame can be laid over the mockup's, and so the components are proven ready for those values.
- **Its controls,** as address values in the browser and as switches on its index on a phone: `scene`, `appearance`, `data` (held or mock), `frame` (412x915, 412x615, 320x640; the sizes are in `apps/mobile/src/theme/parts/gallery.ts`), `font` (system), `scale` (1.3, 1.6, 2). `appearance`, `font` and `scale` are the theme's three overrides (section 2), so each reaches every part, in a browser as on a phone. Two scenes can be played, a line arriving each second.
- **Who can reach it, said plainly** (the reviewer's check 6). In Expo Go and in the web build served by the dev server, which is how every phone runs the app today, the gallery opens by its address and from a row on the debug screen. It shows made-up data only. A built web bundle does not hold it: the route's file draws it only when `__DEV__` is true and loads it by a `require` inside that test (section 2), and F2 refuses any other import of the folder. **What the gate must show:** after `npm run check`, no fixture text is in `apps/mobile/dist` (search it for "Curious Otter"). It goes with the debug screen on the lead's list for before real users.

**Comparing a frame with the mockup.**

- **By eye, in the browser:** the same scene twice, side by side: `docs/plans/ui/phase3/mockups/one.html?d=e&scene=busy-twelve&appearance=light` and the worktree's own `http://localhost:<8100 + slot>/gallery?scene=busy-twelve&appearance=light&data=mock`, the browser started with a British locale and UTC, which is what the mockup's times are fixed to.
- **By measurement, in the browser:** every drawn part carries a `testID`, which the web library writes as `data-testid` (confirmed in its `createDOMProps`). The gallery page offers one function, from `apps/mobile/src/gallery/readParts.web.ts`, that returns each part's rectangle inside the frame and its computed size, line height, weight and colours. The mockup is read the same way by class, as the critic's `docs/plans/ui/round2/critique/e/round3-tools/measure3.js` does.

  | Part | Mockup | App `testID` |
  |---|---|---|
  | Top bar; gauge piece; room name; age | `.e-bar`; `.e-strata .e-hbar`; `.e-room-name`; `.e-age` | `top-bar`; `gauge-piece`; `room-name`; `room-age` |
  | Name key; members key | `.e-name-ctl`; `.e-members-ctl` | `name-key`; `members-key` |
  | Figure, its squares | `.e-mark[data-cue]`, `.e-cell` | `figure-<number>`, `figure-square` |
  | Message row; name; time; text; state | `.e-msg`; `.e-sender`; `.e-time`; `.e-text`; `.e-status` | `message-row`; `sender`; `message-time`; `message-text`; `message-state` |
  | Knot; silence | `.e-knot`; `.e-silence[data-silence-ticks]` | `knot`; `silence-<ticks>` |
  | Strip; composer; field; Send | `.e-strip`; `.e-composer`; `.e-field`; `.e-send` | `standing-strip`; `composer-bar`; `composer` (today's id, kept); `send-button` (kept) |
  | Sheet; member row | `.e-sheet`; `.e-row` | `sheet`; `member-row` |
  | Later: piles and their pieces; card; new messages | `.e-pile-head`, `.e-pile-foot`, `.e-course`, `.e-hundred`, `.e-slab`, `.e-brick`; `.e-card`; `.e-below` | `pile-head`, `pile-foot`, `pile-course`, `pile-bar`, `pile-slab`, `pile-brick`; `change-card`; `new-messages` |
  | Everything pressable | `[data-press]` | every `Pressable`'s own id |

  What must hold: a drawing (a figure, the gauge, a silence, a knot, the line) within 1 of the mockup in every edge; a box of text the same number of lines and within 2 in height; nothing pressable under 48 by 48 or closer than 8 to another; no text cut. Widths of text in the system face are not compared.
- **The pictures the mockup's designer made** (`marks.png`, `ages.png`) have no classes to measure. A board is compared with them by eye; its rectangles are already held by P's vectors (the reviewer's).
- **On an emulator:** a builder opens its worktree's app with `npm run dev:start -- --emulator <serial>`, once the phone tools have landed, takes pictures with `adb -s <serial> exec-out screencap -p`, and reads them beside the mockup's frame. A Pixel 9 is 411 wide in layout units against the mockup's 412. By eye only. An emulator serves one slot at a time: the lead hands a serial to one builder at a time (`docs/PARALLEL.md`).
- **Whether a builder has a browser tool is settled at D,** the first task whose "done" needs browser pictures, before T1 to T5 start (the reviewer's). If builders have none, the browser pictures and measurements of every T task fall to the lead, from each builder's worktree, and the lead should count that time.

## 6. The tasks

Sizes are relative: S a short task, M a few times that, L the largest. "The gate" is `npm run check`, read to the end, with Node from `C:\Users\leofo\tools\node24` first on the path. Every task's builder also meets the done checklist in `CLAUDE.md`.

### The order, and what runs at once

On `main` now (`4ead36e`): the merge that joins conversations, the Android position fix, the phone and emulator tools, F1a, V1a, and the app's name, Blip. Not yet on `main`: the send limit (approved; one sentence in `wording.ts`) and Rough positions (reviewed; on the owner's queue for approval). No task waits on a choice of the owner's any more.

| Step | At once | Waits on |
|---|---|---|
| Done | **F1a** (`727c91f`), **V1a** (`62b6797`): on `main` | |
| Landing | **W** (reviewed, in its last round), **L1** (reviewed), **P** (built, in review) | Their landings |
| 2 | **F2**, **F1b**, **V1b**, **PL1**: being built | Nothing: F1a and V1a are on `main` |
| 3 | **M**, **D**: to brief now. **V1c** when PL1 and V1b have both landed | M: W and P on `main`. D: F1b and P on `main` |
| 4 | **G**, ending with the model checked against the scenes | F1b, M, V1b, W |
| 5 | **T1**, **T2**, **T3**, **T4**, **T5**; **T4b** after T4. The lead writes X2's spec meanwhile | G, D, M |
| 6 | **T6**, the switch | T1 to T5, T4b; Ethan's look; Rough positions' two states either told by the new page or not yet on `main` |
| 7 | One lane, in order: **S1**, **PL2**, **X2**, **C1**, **B3**, **B1**, **B2**, **B4**, **X1**, X3 and X4 as they land, **B5**, **C4**, **Z1**. Beside the lane: **C2**, **C3**, **R1** | T6; PL2 also L1, PL1 and V1c. The lane is one lane because every task in it touches `roomPage.ts` or `useRoomPage.ts` |

Two notes on step 2. PL1 adds its table to V1a's `scripts/lineage-vectors.ts` and keeps its reader of a drawn pile in a file of its own, `scripts/lib/mockupPile.ts` (the lead's word); V1b adds two things to V1a's `scripts/lib/mockup.ts`. So the two share no file. The piles of the 35 scenes are neither's: they are V1c's, after both have landed. And `Pile.tsx` with its board are PL2's own files from the day G lands, so a free builder may begin them beside T1 to T5; only PL2's lines in the model and the hook wait for S1.

It differs from the first reviewer's order in two places: the pin to light is in F1b, where the root's provider is written, not in F1a; and V1b runs at step 2, because the gallery's shell needs the scenes on its first day. The second reviewer found both sound.

Beside the lane, C2 and X3 both have lines in `TopBar.tsx`: not at once (the second review's).

### Foundation

| Task | Owns | Size | Done means, and what its builder runs | Its reviewer looks for |
|---|---|---|---|---|
| **F1a** Tokens, app config, font file (hub). **On `main`** (`727c91f`; section 2) | Section 2's list | S | After the corrections: the pile's outline 1, no pile switch in the tokens, no appearance line in `app.json`. The gate, with the tokens test seen to fail on a changed colour. `npm why expo-font` shows one copy. The lockfile's diff is the app's new line and nothing else. No component changed | Every value against the notes' tables; a role for every `font` in the stylesheet; an expected ratio that is a typed number |
| **F2** The gate's rule (hub) | Section 2's list | S | The eight planted violations, each failed and passed through the gate | What the rule misses, written into the conventions; the colour rule still in force and still excepting one file |
| **F1b** Theme, font, shared components, the gallery's start | Section 2's list | L | The gate, with a `.ttf` in `apps/mobile/dist`. In the browser and on one emulator: the plain page and the debug screen in light; the type board showing Overpass at five weights that differ, in both appearances, and the system face with the font forced to fail; the shape probe. The type board also at a `scale` of 2 and with `font` forced to the system's, in the browser, to show the theme's overrides reach text. The report says what Expo Go did with the font, with the upright lock and with the phone's dark setting (the app config's appearance line set in the builder's own worktree to look, and not committed), and which way of drawing a dashed side and a turned corner looked alike in both | No colour read except through the theme; the root pinned to light; nothing waits on the font; no test imports the font's module; the gallery loaded only inside the `__DEV__` test; the root layout still only wiring |
| **V1a** The rules' vectors. **On `main`** (`62b6797`) | `scripts/lineage-vectors.ts`, `scripts/lib/mockup.ts`, `scripts/lib/mockup.test.ts`, and the generated `apps/mobile/src/lib/lineageVectors.ts` | M | The script runs on the mockup's folder and `git status` shows only the generated file. **Of section 3's hand numbers, these are found in the table:** the figure table, the five figures, the silences inside a day, the gauge, and the bar's heights. The stand-in's hashes and the two silences across midnight are not, and cannot be: they are P's own tests. The pile's are PL1's. `--check` fails on a folder whose hash is another and on a scene that throws; the generated file passes the format check | That the script is run as it is and nothing of it is written again; that the gate never reads outside the repository |
| **V1b** The scenes | `scripts/lineage-scenes.ts`; the generated `apps/mobile/src/gallery/scenes.ts`, with the fixtures' own type, and `apps/mobile/src/gallery/sceneVectors.ts`; and two additions to V1a's `scripts/lib/mockup.ts` and its test, after V1a has landed | M | The same; every room state it writes passes the protocol's schema as it stands on `main`; the translation table of section 3 is in the script; in the two `joined-older` scenes the lines before the marker carry the old room's id; the dropped count in a fixture is named `droppedBefore`, as L1 names it. The scenes' piles are not V1b's (the lead's word: it was half built when they were asked of it); they are V1c's | Each row of the translation; that what the app does not hold is kept apart |
| **P** The drawing rules | `figure.ts`, `memberCue.ts`, `ageGauge.ts`, `silence.ts` under `apps/mobile/src/lib/`, and their tests | M | The gate. Against V1a's table: the figures, the gauge, and the silences inside a day. **Its own tests, by hand,** since no table can hold them: the stand-in number's five hashes; the two silences across midnight and over a day; and a silence at its cap, 92,160 s and 200,000 s, each ten ticks (section 3). A figure on a bar is computed in the script's own order, multiplying before dividing, or the table's unrounded numbers fail in the last digit. Each test seen to fail with its rule changed: the order of the deal, the count of coloured squares, 930, the room id hashed, the 90 seconds, the gap across midnight | No platform, no clock; no expected value made by the function it tests |
| **W** The words | `apps/mobile/src/wording.ts`, `apps/mobile/src/wording.test.ts`, `apps/mobile/src/lib/format.ts`, and a new `apps/mobile/src/lib/format.test.ts` | S | The gate; section 7's "with W" list present; no sentence a person reads says "nickname" (the file searched, the debug screen's own words aside); the two sentences that sent a person to the debug screen gone. **Named as a change to what a person reads,** on the plain page from the day it lands | No sentence anywhere else; an age and a short time with room for a 12-hour phone's form |
| **L1** The log counts what it drops. **Built and reviewed** (`t3/track-dropped-message-count`) | `apps/mobile/src/lib/messageLog.ts`, `apps/mobile/src/lib/messageLog.test.ts` | S | The gate; the count rises by every line each cut removes that is not a marker, the reader's unsent lines among them (the lead's choice); it is 0 after a change of room and kept through a merge that joins; each seen to fail with its line removed. Nothing a person sees changes | That nothing else in the log moved; that a carried line and a marker are counted as section 3 says |
| **V1c** The scenes' piles | A reading of each scene's two piles added to `scripts/lineage-scenes.ts`, through PL1's reader in `scripts/lib/mockupPile.ts`; `apps/mobile/src/gallery/sceneVectors.ts` made again | S | After PL1 and V1b have both landed. For each of the 35 scenes, what the head's pile and the foot's drew: how many messages each stands for, its courses and its bricks' places. The rest of the generated file comes out as it was; `--check` passes. PL2's wiring is then held to the mockup scene by scene | That the reader is PL1's and is not written again; that nothing else in the scenes' vectors moved |
| **PL1** The pile's rule. **Handed out** (`t3/lineage-pile-rule`); its brief is written out under this table | `apps/mobile/src/lib/pile.ts`, `apps/mobile/src/lib/pile.test.ts`; `scripts/lib/mockupPile.ts` and `scripts/lib/mockupPile.test.ts`, its reader of a drawn pile; the pile's table added to `scripts/lineage-vectors.ts`, and `apps/mobile/src/lib/lineageVectors.ts` made again | S | The gate; the growing pile against the new table, head and foot, with and without dropped lines; section 3's hand rows; its own hand tests for what the script cannot make: a marker takes no number, the reader's delivery behind two arrivals, a carried line taken out. No exact count and no switch | That the rule remembers nothing; a brick's place from its line's number only; the table's other parts unchanged; `scripts/lib/mockup.ts` untouched |
| **M** The contract. **It makes one behaviour change:** Send is off once the app says "No connection" (section 4), on the plain page too from the day it lands | `roomPage.ts`, `transcriptRows.ts`, `standing.ts`, `composerLook.ts`, `barShedding.ts`, `listening.ts`, `serverClock.ts` under `apps/mobile/src/lib/`, their tests; `apps/mobile/src/lib/sendChoice.ts` and its test, for the owner's answer on Send; and the changes of section 4 to `polls.ts`, `polls.test.ts`, `apps/mobile/src/hooks/useRoomPolls.ts`, `apps/mobile/src/hooks/useAnotherNickname.ts` | M | The gate; each of the eleven points of section 4 present, the two sheets' parts among the types; the bar's heights against V1a's table; tests that the rows are the same objects when only the draft, the clock or the scroll changed; `chooseSend` giving "unavailable" while offline and "send" while reconnecting, each seen to fail with the rule removed, and the composer's look following it; a not-heard stretch in place of a silence; a marker line as a row. **Its report names the behaviour change,** and says it reaches the plain page | A switch over a line's kind that fails to compile on a new kind; nothing decided that a component will have to decide again; no text of a time in the model |
| **D** The drawn parts | `Figure.tsx`, `AgeGauge.tsx`, `LineSegment.tsx`, `Knot.tsx`, `StateSquare.tsx`, `KeySurface.tsx`, `apps/mobile/src/theme/parts/drawn.ts`, `apps/mobile/src/gallery/boards/PartsBoard.tsx` | M | The parts board in the browser and on an emulator, both appearances, read by eye beside `marks.png` and `ages.png`. **The number that fails:** mounting the board's 930 figures takes over 450 ms of script time in the browser, which is half a millisecond a figure and would make a screenful of 25 cost most of a frame | Nothing computed in a render body; a rectangle list turned into views and nothing else; nothing hanging outside its parent |
| **G** The page's shell and the scenes | `RoomPage.tsx`, `PageFrame.tsx`, `apps/mobile/src/theme/parts/page.ts`; the fifteen files `RoomPage` places (section 4), each as a placeholder; `apps/mobile/src/gallery/galleryScenes.ts`, `PhoneFrame.tsx`, `readParts.web.ts`, `readParts.native.ts`, `apps/mobile/src/gallery/scenes.test.ts`; the scene pages of `GalleryScreen.tsx`; a row on `apps/mobile/src/screens/DebugScreen.tsx` | M | Every scene opens in both modes and both appearances and draws the whole page in placeholders; the long press at the corner opens the debug screen on every page state, and not through an open sheet's dim; no fixture text in `apps/mobile/dist` after the gate; the measuring function returns the parts. **And the model is held to the mockup:** `scenes.test.ts` passes, with the model of each scene the app can hold equal to what the mockup drew, by V1b's vectors, leaving out what section 3 says no vector holds, Send's look and the line's kind in `reconnecting`, where the owner's answer differs from the drawing, and the piles. A mismatch is M's to cure, by the lead's order, before T1 to T5 start | That a person cannot reach it in a built bundle; a fixture that fails its schema is refused; every placed part has a file whose props are its part of the model and the actions; a scene left out of the test is named with its reason |

### M's brief

**The goal.** The contract the page's parts are built against: the types of what the page draws, the pure functions that decide it, and the callbacks. It also makes one behaviour change, the owner's answer on Send.

**It owns** `roomPage.ts`, `transcriptRows.ts`, `standing.ts`, `composerLook.ts`, `barShedding.ts`, `listening.ts` and `serverClock.ts` under `apps/mobile/src/lib/`, each with its test; `apps/mobile/src/lib/sendChoice.ts` and its test; the move of `serverNowMs` out of `apps/mobile/src/lib/polls.ts`, which also touches `apps/mobile/src/lib/polls.test.ts` and `apps/mobile/src/hooks/useRoomPolls.ts`; and one line of `apps/mobile/src/hooks/useAnotherNickname.ts`, which comes to return `isAsking`. It touches no component, no token and no wording.

**It needs** W and P on `main`: W for the codes it names, P for the rules it calls. V1a's table is there for the bar's heights. It does not need L1, PL1, V1b, F1b or D.

**What it builds** is the eleven points of section 4, "The contract":

1. The model's types, one per part, the two sheets' parts among them, with a place from the start for each part that comes after the switch: the count below, the card and the piles, all `null` now.
2. The callbacks' type, `RoomPageActions`.
3. A row carries its text as the reader is shown it: the rows' function is handed `hide`, and no component calls it.
4. `pollsPanel` is the panel's body, placed by the shell inside its sheet; the model carries only the number of polls open.
5. The time is an input, `nowMs`, in the server's clock; the clock's rate is a pure rule, a second while the room is under a minute old and fifteen after.
6. `PageInsets`.
7. Nothing a component measures is in the model. The text scale is read from the theme, and `barShedding` is handed it.
8. The model is a joining of part functions, each from its own inputs. The draft, the clock and the scroll are not among the rows' inputs, and a row hands its component only values that compare equal when nothing of its own changed.
9. A message's time is carried as a time, with whether it shows. The model holds no text of a time.
10. A placed part's props are its part of the model, whole, and the actions.
11. When the contract is short, a part's builder reports it and does not edit this file.

**It calls, and does not write again:** P's `memberCue`, for each member's figure number, with the reader's room now as the room for every line; `silenceGapMs` and `silenceTicks`, so that a silence's row carries its ticks, whose rectangles are the row's own to ask of `silenceRects`; `gaugeOf`, for the bar; and `roomSummary` and `reportSentence` in `apps/mobile/src/lib/chatSummary.ts`, for the page with no room, if Rough positions is on `main` (section 4 gives the page's states either way).

**What is not its:** the shorter ticks of a silence above a join, and any mark on the rows before a join (X1); the pile (PL1 and PL2); reading older and the count below (S1); the card and the quiet rows (C1). In the first slice a marker line is one row carrying its sentence's code.

**The behaviour change.** `chooseSend` gives "unavailable" while the connection is offline and "send" while it is reconnecting, and `composerLook` follows it (section 4, "Send"). The report names the change and says it reaches the plain page.

**Names as W landed them.** The count of members is `room.members`. A message's time is `line.time`, called by the row's component with the time the model carries; its text is the phone's own and nothing parses it.

**Tests.** Each part function, by hand. The bar's heights against V1a's table, in its rows without the reach row. The rows the same objects when only the draft, the clock or the scroll changed. A not-heard stretch in place of a silence, and a stretch dropped only when it ends before the oldest line kept. A marker as a row. `chooseSend` in both states, each seen to fail with its rule removed. The page with no room in every state of section 4's table.

**Done** is the gate read to its end, with the test count above zero and the new tests among them, and a report that lists the eleven points against the code and names the behaviour change.

### D's brief

**The goal.** The drawn parts every part of the page uses, each turning rectangles and tokens into views and deciding nothing.

**It owns** `Figure.tsx`, `AgeGauge.tsx`, `LineSegment.tsx`, `Knot.tsx`, `StateSquare.tsx` and `KeySurface.tsx` under `apps/mobile/src/components/`; `apps/mobile/src/theme/parts/drawn.ts`, its measures; and `apps/mobile/src/gallery/boards/PartsBoard.tsx`, which F1b made as an empty board. It touches nothing else.

**It needs** F1b and P on `main`: F1b for the theme, `themedStyles` and what its shape probe found; P for `figureOf`, `figureRects`, `gaugeOf`, `gaugeRects` and the shared `Rect`. It does not need M.

**The parts.**

| Part | Given | It draws |
|---|---|---|
| `Figure` | A number or none; a size, which is a key of `FIGURE_SIZES`; away; faint | The squares `figureRects` gives, the coloured ones in the person colour the figure names. Away: the same squares as outlines, ink squares outlined in grey and coloured ones in their colour. Faint: every square grey. None: an empty square of its size. On a bar when the figure says so |
| `AgeGauge` | The rectangles `gaugeRects` gives | The cap, the pieces with a week's stamp and a day's slot in paper, the count squares, and the line from the cap down |
| `LineSegment` | A kind (room, dashed, dotted, former, former dashed) and a length | Each kind, upright and across, and the turn with its corner. Dashes are drawn the way F1b's probe found alike in the browser and on Android: as one bordered side if that held, as pieces if not |
| `Knot` | A kind | The reader's knot, 8 × 8 in ink with no rim; the hollow knot of the page with nobody near |
| `StateSquare` | A kind | On its way, hollow; sent, filled grey; may not have arrived, half filled; refused, crossed |
| `KeySurface` | Open or not; children | The raised key: outlined at `STROKE.edge`, its left and bottom edges at `STROKE.heavy`, its bottom-left corner turned by `TURN.key`, never under `PRESS_MIN` high; filled with ink when open |

**Not its:** the pile (PL2); a silence's row and the not-heard stretch (T2, from P's `silenceRects`); the primary and secondary press (F1b's `AppButton`).

**Rules.** Nothing is worked out in a render body that P's functions give. No colour but through `useTheme()`. No number in a style but from the tokens or from `drawn.ts`; a margin that is in `PAGE` is read from `PAGE`. Its measures are read from the stylesheet's lines 46 to 73, 90 to 111 and 134 to 145, and the hollow knot's one rule among the pages with no room, and its report carries the table of them (section 2). Nothing hangs outside its parent. Each part is remembered by its inputs. Each carries the `testID` section 5 gives it.

**The board.** Every figure from 0 to 929 at the conversation's size; a handful at every size, away and faint; the gauge at the nine ages of `ages.png`; every kind of line; the knots; the four state squares; the key at rest and open. In both appearances.

**Done** is the gate; the board in the browser and on an emulator, in both appearances, read by eye beside `marks.png` and `ages.png` (their rectangles are P's, already held by the table); and **the number that fails:** mounting the board's 930 figures takes over 450 ms of script time in the browser. The report says whether the builder had a browser tool, which settles who takes the pictures for T1 to T5.

### PL1's brief, as it is handed out

**The goal.** The rule for the pile that always grows (the owner's choice), as a pure module the page can later draw from, held to what the mockup's own script draws.

**It owns** `apps/mobile/src/lib/pile.ts` and `apps/mobile/src/lib/pile.test.ts`; `scripts/lib/mockupPile.ts` and `scripts/lib/mockupPile.test.ts`, its reader of a drawn pile (the lead's word); one more table in `scripts/lineage-vectors.ts`; and `apps/mobile/src/lib/lineageVectors.ts`, made again by that script. It touches nothing else: not `scripts/lib/mockup.ts`, which V1b is editing; not the log, the model, a component or a token.

**The reader.** What reads a pile out of the stand-in's tree is in `scripts/lib/mockupPile.ts`, with its test, and is strict as the readers in `scripts/lib/mockup.ts` are: it refuses a piece it does not know, a piece outside the pile's box, and a pile with no pieces where one was expected, so that a change to the mockup's pile fails the tool loudly. V1c reads the scenes' piles through it later.

**It needs** F1a and V1a, both on `main`. It does not need L1: the dropped count is a number it is handed.

**The rule.**

- **What counts:** every line of the log that is not a marker, the reader's own waiting, sent, refused and not-delivered lines among them.
- **A line's number:** the dropped count, plus its rank among the lines that are not markers, from 1. The rule is asked afresh each time and remembers nothing. It does not try to hold a brick still when the log moves a line (section 3, "A line's place is not fixed"): that is accepted, not cured, and nothing about it is to be built here.
- **`pileOf(lines, droppedBefore, lastIndexInView)`** gives the head's pile and the foot's. The head holds the lines up to and including that index of the log's lines, and all of them when there is none, with the dropped ones counted before them; the foot holds the lines after it.
- **Bricks:** the nine lines nearest the view, each in place `(number − 1) mod 9`, three to a row. In the head, a place whose number is not above the dropped count has no line: it is an empty outline. Each brick names its line, or none; whose colour it wears is PL2's to decide from the line's sender.
- **Courses:** every line further from the view, the first course holding 10 and each above twice the one under; a course's length is `round(14 × how full it is)`, never under 2.
- **The block of bricks** is three rows high whenever it holds a brick.
- **`pileRects(pile)`** gives the rectangles, every length from `PILE` in `apps/mobile/src/theme/tokens.ts`. `pile.ts` names only the rule's own numbers: nine, ten, two.
- **No exact count and no switch.** The tokens' slab and bar are left unread.

**The table.** Add one table to `scripts/lineage-vectors.ts`, made as its others are: start from a scene's model, change only the messages, the dropped count and where the view stands, let the script draw with its options at their defaults, and read the two piles out of the stand-in's tree. Nothing in the table is computed by the tool. Enough conversations to cross every place of nine and every course's edge up to 600 messages; with nothing dropped and with 212 dropped; with the view at the newest, at the oldest line kept, and between; some ending in an unsent line, as six of the mockup's scenes do. Then run the script and commit the generated file; the other tables must come out as they were.

**Tests.** Against the table. Section 3's hand rows: 4, 9, 25, 99 and 512 messages, and the head at the oldest line kept. And by hand, since the script cannot make them: a marker between two lines takes no number; the reader's waiting line with two lines after it, then the same log with the waiting line gone and its delivered copy at the end, where the total is the same, each of the two stands one place earlier and the reader's stands in the newest place; a waiting line carried from the room left and then taken out, where the total is one fewer.

**Done** is the gate read to its end, with the test count above zero and the new tests among them; the script's `--check` passing on the mockup's folder; each rule seen to fail when changed (the nine, the ten, the doubling, the dropped count left out, a marker counted). The report says, in plain words, what a person would see when the reader's own delivery lands behind lines that arrived meanwhile.

### The first slice

T1 to T5 share no file: each fills its own placeholders, its own measures file and its own board. Each reports its measures table (section 2) and its scenes' pictures in both appearances.

**When the contract is short** (the second review's finding 1, the lead's word; section 4's point 11): a part's builder reports the missing field to the lead, goes on with a stand-in of its own that is marked, and edits neither `apps/mobile/src/lib/roomPage.ts` nor `RoomPage.tsx`. The lead orders the change to the contract as its own small change. This sentence goes into every T task's brief.

| Task | Owns | Size | Done means | Its reviewer looks for |
|---|---|---|---|---|
| **T1** Top bar | `TopBar.tsx`, `NameKey.tsx`, `MembersKey.tsx`, `apps/mobile/src/theme/parts/topBar.ts`, `apps/mobile/src/gallery/boards/TopBarBoard.tsx` | M | `busy-twelve`, `two-hundred`, `old-room`, `long-names`, `name-asking`, with a name and with none; the gallery's `scale` at 1.3, 1.6 and 2 against `shed.png`; 320 wide | The name's rule by the width given; nothing essential only in the top-right corner (section 8) |
| **T2** Conversation | `Transcript.tsx`, `MessageRow.tsx`, `SilenceRow.tsx`, `MarkerRow.tsx`, `apps/mobile/src/theme/parts/transcript.ts`, `apps/mobile/src/gallery/boards/TranscriptBoard.tsx` | M | `busy-twelve`, `two-hundred`, `old-room`, `busy-twelve-failed`, `long-conversation`, `merged-in` and `joined-older` for the marker row; a not-heard stretch on its board. A silence's dashes and ticks come from P's `silenceRects`, with the full tick; nothing here draws the shorter tick. **A look on an emulator at a message's time,** which this task is the first to draw: it is in the phone's own form, and its box takes its text's width. **The numbers that fail,** scrolling `long-conversation` for five seconds in the browser: fewer than 95 % of frames within 16.7 ms, or any over 700 ms (the brief's B9) | Lines keyed by id; no call of `hide`; a row drawn again only when its own values change; the still line drawn here and nowhere else; a message's text selectable |
| **T3** Composer, strip, the stack's frame | `Composer.tsx`, `StandingStrip.tsx`, `Overlay.tsx`, `apps/mobile/src/theme/parts/composer.ts`, `apps/mobile/src/gallery/boards/ComposerBoard.tsx` | M | `keyboard-open`, `reconnecting`, `offline`, `replaced`, `report-unanswered`, `no-room` for the composer; drafts of one, three and many lines; in `reconnecting` Send on and the line whole, in `offline` Send off and the line dashed | A control that cannot work is off; the stack reports no height when empty |
| **T4** Sheets | `Sheet.tsx`, `MembersSheet.tsx`, `NameSheet.tsx`, `apps/mobile/src/hooks/useBackToClose.native.ts`, `useBackToClose.web.ts`, `apps/mobile/src/theme/parts/sheets.ts`, `apps/mobile/src/gallery/boards/SheetsBoard.tsx` | M | `members-open`, `name-open`, `name-no-more`, each drawn from its sheet's part of the model; the filter's row in its four states; `Sheet` alone round a made-up body, as the shell places it round the polls; Android's back closes a sheet on an emulator; Escape closes it in the browser with no error in the console | A list of 200 that scrolls and does not draw 200 at once; no import of `BackHandler` in a web file |
| **T4b** Polls behind a key | `PollsKey.tsx`, `apps/mobile/src/theme/parts/pollsKey.ts`, `apps/mobile/src/gallery/boards/PollsKeyBoard.tsx`, and one addition to `apps/mobile/src/components/PollsSheet.tsx`: the panel's body exported, its own colours read through the theme. It touches no wording. After T4 | S | The plain page's polls work as before: asking, voting and closing a poll in two browser tabs, on the plain page; every `testID` of the panel still present; the key on its board with none and some open. The new sheet is seen with live polls at T6 | Nothing the plain page uses changed; no rule of polls moved; the panel's clock still runs only while it is shown |
| **T5** Pages with no room | `BeforeRoomPage.tsx`, `EmptyHead.tsx`, `apps/mobile/src/theme/parts/beforeRoom.ts`, `apps/mobile/src/gallery/boards/BeforeRoomBoard.tsx` | M | `finding-position`, `no-position`, `permission-refused`, `no-room`. The looking page carries the connection's line as the mockup draws it, "Connected to the server." included (the second review's). A room that ended is not drawn here: it is C1's, with its sentence (the reviewer's) | Each state told by words and a mark, never by colour; no sentence naming the debug screen |
| **T6** The switch | `apps/mobile/src/screens/RoomScreen.tsx`, `apps/mobile/src/hooks/useRoomPage.ts`, `usePageClock.ts`, `useListening.ts`, `apps/mobile/app/index.tsx`; as one change, the pin out of `apps/mobile/app/_layout.tsx` and `"userInterfaceStyle": "automatic"` into `apps/mobile/app.json` (a hub file: one line); the deletions of section 4, the old polls control and its sentence in `wording.ts` among them; the docs of section 4 | M | Every covered scene in the gallery, both appearances; then the real page: two browser tabs 20 m apart and one far away, as `docs/zones/rooms.md` says to verify, with a merge seen to leave its line; two emulators in one room exchanging a message, the keyboard open on one; the connection dropped and returned between two lines, seen to leave a dotted stretch; on an emulator, the debug screen opened by the corner and left again, with the conversation still there (read for the web only until now, `docs/zones/rooms.md`); polls asked, voted on and closed through the key and the new sheet, in two tabs; if the pin goes, the debug screen and the polls sheet in dark, and on an emulator set to dark the status bar and the keyboard over the dark page. **Before it lands, Ethan has seen where polls and the filter went** | The hooks called in the plain screen's order (the room state before the keeper, the polls before the first report, the filter once); every behaviour of the plain page still reachable; section 0's list of what is no longer read, and nothing beyond it |

### After the switch

| Task | Owns | Size | What it is |
|---|---|---|---|
| **S1** Reading older | `apps/mobile/src/hooks/useTranscriptFollow.ts`, `NewMessagesKey.tsx`, `apps/mobile/src/theme/parts/readingOlder.ts`, `apps/mobile/src/gallery/boards/ReadingOlderBoard.tsx`; lines in `Transcript.tsx`, `roomPage.ts`, `useRoomPage.ts` | M | The list follows the newest only while the person is there; a count of what arrived below; one press returns. **A behaviour change.** The web library keeps no place when lines above go (it has no `maintainVisibleContentPosition`), so at the 300th line a reader of older lines sees them shift by a row in the browser: seen in the played scene, and said |
| **C1** A change is told | `apps/mobile/src/lib/roomChange.ts` and its test, `ChangeCard.tsx`, `QuietRow.tsx`, `RoomEndedPage.tsx`, `apps/mobile/src/theme/parts/change.ts`, `apps/mobile/src/gallery/boards/ChangeBoard.tsx`; its sentences in `wording.ts`; lines in `transcriptRows.ts`, `roomPage.ts`, `useRoomPage.ts` | M | The page keeps the room state before the newest. Joined, moved, name changed, alone; arrived and left; a room that ended. **A behaviour change** |
| **PL2** The pile on the page | `Pile.tsx`; `apps/mobile/src/gallery/boards/PileBoard.tsx`; lines in `roomPage.ts`, `useRoomPage.ts` and `apps/mobile/src/gallery/scenes.test.ts` | M | The growing pile (the owner's), drawn from PL1's rule: the head under the age, the foot over the conversation's foot, both from the last line in view and the log's dropped count; a foot of fewer than nine, and the head at the oldest line kept. Each brick's colour from its line's sender, the reader's in ink. **Its report names two things a person can see** (section 3): in the played scene, the reader sending while lines arrive, the reader's brick taking the newest place and the bricks between each standing one place earlier; and the count falling by one when a carried line is accepted. **And it checks what L1's review could not:** on an emulator, the debug screen opened by the corner and left again, with the conversation and the pile as they were. Its wiring is held to the mockup's scenes by V1c's vectors, which `apps/mobile/src/gallery/scenes.test.ts` then checks for the piles too (G's file, by then landed). Needs S1, PL1, L1 and V1c; it waits on no choice. `Pile.tsx` and its board may be begun beside T1 to T5 |
| **B3** Try again | A log action and its tests in `messageLog.ts`, `apps/mobile/src/hooks/useRoomMessages.ts`, a key on `MessageRow.tsx`, lines in `transcriptRows.ts`, `useRoomPage.ts` | M | **A behaviour change:** a pressed line is sent again as a new message. Offered as `docs/plans/ui/phase3/words.md` says, and for the send limit's refusal |
| **B1** Before the location question | `IntroPage.tsx`, `apps/mobile/src/theme/parts/intro.ts`, `apps/mobile/src/gallery/boards/IntroBoard.tsx`; `apps/mobile/src/lib/position.ts` and `positionSource.ts`, whose device source is widened to say whether the system would still ask; the keeper's opening; lines in `useRoomPage.ts` | M | **A behaviour change:** nothing is asked until Continue. Its headline is where the app is named: "Blip puts you in a chat with the people around you." (section 4). It settles, with B2, whether the web build's sentences say "phone" (section 4). After Rough positions, which edits the same sources |
| **B2** Open settings | `apps/mobile/src/lib/openSettings.native.ts` and `.web.ts`, a key on `BeforeRoomPage.tsx`, a line in `useRoomPage.ts` | S | Native only. The key serves the refused page and the needs-precise page. In the web build there is no key, and the sentences that send a person to "your phone's settings" are worded apart or accepted here (section 4) |
| **B4** Use it here | `apps/mobile/src/lib/socketClient.ts` and its tests, `standing.ts`, a line in `useRoomPage.ts` | M | **A behaviour change** to the connection |
| **X1** The merge's drawing | Lines in `MarkerRow.tsx`, `transcriptRows.ts`, `Transcript.tsx`, `SilenceRow.tsx`, `apps/mobile/src/lib/silence.ts` and its test; the name sheet's note in `wording.ts` | M | The other room's line curving in; the two lines before a join, the older room's at `PAGE.olderLineLeft`; **the shorter ticks of a silence above a join** (`SILENCE.tickWidthBeforeJoin`), which are this task's and nobody's before it: the rows before a join are marked in the model here, and `silenceRects` takes the tick's width here. The marker's sentence that differs from the lead's list is settled here, and so is the name sheet's note, which is untrue at a merge (section 4) |
| **X2** The server's numbers | The spec of section 3; then the protocol, the server, `memberCue.ts`, `memberList.ts`; the squares in `NameSheet.tsx`; a line in `roomPage.ts`; a line in `scripts/lineage-scenes.ts` and the scenes made again | M | The spec is written during the foundation; the build is third in the lane. The hash deleted |
| **X3** A room's name | Lines in `TopBar.tsx`, `ChangeCard.tsx`, `RoomEndedPage.tsx`, `roomPage.ts` | S | After call signs land |
| **X4** The nearest area | A block in `BeforeRoomPage.tsx`, a line in `roomPage.ts` | S | After its feature |
| **B5** Motion | Lines in `Pile.tsx`, `AgeGauge.tsx`, `Transcript.tsx` | M | The notes' "What moves, and when", with React Native's own `Animated`; nothing travels under reduced motion |
| **C2** Text at twice its size | Lines in `TopBar.tsx`, `NameKey.tsx`, `MembersKey.tsx`, `Composer.tsx` | S | The page at the phone's own text scale, which the theme carries: the bar's shedding, Send widening, nothing cut. Not at once with X3, which shares `TopBar.tsx`. **Seen only on an emulator:** in the web build the scale is always 1 (the web library's `Dimensions` sets it), so the browser shows it only through the gallery's `scale` |
| **C3** The keyboard in a phone's browser | `apps/mobile/src/hooks/useKeyboardInset.web.ts` and `.native.ts`, a line in `PageFrame.tsx` | S | The composer above the keyboard in the web build on a phone |
| **R1** The log follows a reply at once | `useRoomMessages.ts`, `apps/mobile/src/hooks/useRoomState.ts` | S | The lead's noted fix. Not at once with B3, which shares a file |
| **C4** For a screen reader | Lines in every component | M | A name for every control; new lines and changes of standing announced without moving focus. **It runs alone,** since it meets every other task (the reviewer's) |
| **Z1** Clearing up | `tokens.ts` (hub), unused codes in `wording.ts` | S | Today's token names and the plain page's own sentences deleted |

### Where the work in flight meets this

| Branch | It changes | Meets | Order |
|---|---|---|---|
| The merge that joins conversations (**landed,** `71c9f8f`) | The room state (`joined` and `mergedFrom` for `roomsEndedInto`, and a fifth reason, `merged`), a marker line in the log, `memberList.ts`, `useSeenNicknames.ts`, `polls.ts`, `PollsSheet.tsx`, `ChatScreen.tsx`, `wording.ts` | W, V1b, M, T2, T4b, T6, L1, X2 | Done: W, V1b and M no longer wait on it |
| The Android position fix (**landed**) | `position.ts`, `positionSource.ts`, the debug screen, 136 lines of `wording.ts` | W, G's row on the debug screen, B1 | Done |
| The phone and emulator tools (**landed**) | The dev tools and `docs/PHONES.md` | Every picture on an emulator; T6's words | Done: any builder may open its worktree's app with `npm run dev:start -- --emulator <serial>`; an emulator is one slot's at a time |
| `t3/add-send-rate-limit` (approved; lands within the hour) | One refusal code and one sentence in `wording.ts` | W, by position only; B3 | Keep both; W need not wait |
| `t3/ignore-rough-location-readings`, Rough positions (reviewed; waits on the owner's approval) | Two kinds of report status, "too rough" and "needs precise", each with a sentence; `apps/mobile/src/lib/chatSummary.ts`, the pure function the chat screen now asks for its header and its report sentence, which M uses (section 4); nine lines of `OverrideBar.tsx`; the position's sources | W (keep both); **M and T6,** which must tell the two states in the new page (section 4); F1b, which restyles `OverrideBar.tsx`: whichever lands second merges the other's lines; B1 | Before M if it can be; if not, a small change to the contract before T6 |
| F1a and V1a (**landed,** `727c91f` and `62b6797`) | The tokens, the font file; the vectors' script, its stand-in and the generated table | Everything | Done |
| `t3/lineage-wording`, `t3/track-dropped-message-count`, `t3/lineage-drawing-rules` | W, L1 and P | M and D; PL2 | W reviewed, in its last round; L1 reviewed and landing; P built and in review |
| `t3/lineage-pile-rule`, `t3/lineage-theme-gallery`, `t3/add-scene-fixtures`, `t3/add-style-token-lint-rule` | PL1, F1b, V1b and F2 | V1c; D and G | Being built |
| Later features | Each adds to the chat screen today | `RoomPage` and `useRoomPage` after T6 | Each builds on the new page; the home for a room's activities (section 1) should be drawn before the second of them |

### Behaviour changes, each named in the task that makes it

For the lead to weigh under the approval rule:

- **W:** every sentence says "name"; two report sentences no longer send a person to the debug screen. The owner's answer covers the first; the second is the lead's wording.
- **M:** Send is off once the app says "No connection" (the owner's answer), on the plain page too from the day M lands.
- **S1:** the list no longer jumps to the newest while a person reads older lines.
- **C1:** a change is told. **B1:** a screen before the location question. **B3:** Try again. **B4:** Use it here. **X2:** the server sends a number with each name.

### Dash lengths (the lead's choice, 2026-11-15, from D's review)

The mockup leaves dash and dot lengths to the browser, and Chromium's depend on the screen: at a pixel ratio of 1 a 2-wide dashed line draws 6 on, 4 off; at 1.5 or more, which is every phone, a dash is twice the line's width and the gap equal to it, and a dot is as wide as the line with a gap equal to it. The app takes the phone's rule, as a token (`BROKEN_LINE` in `tokens.ts`, added by D): 4/2 and 2/2 for the 2-wide line, 3/1.5 for a 1.5-wide outline. The pieces' rule itself lives in `apps/mobile/src/lib/brokenLine.ts`, with tests, so T2, T3 and T5 build on a tested rule.

### From G's review (the lead's, 2026-11-15)

- **The not-heard foot needs 90 seconds,** like a silence: an open stretch draws it only once it has lasted the silence threshold (the lead's call, so a short drop draws nothing, as the mockup's `offline` and `reconnecting` scenes show, and a long one draws the dotted stretch). Built in G's round.
- **The contract takes `cues` and `roomName` as inputs** (G's round), so X2 and X3 each feed one input and "as the mockup has it" feeds the fixture's values through the model.
- **For T1 and T5:** nothing pressable in the top-left 32 × 48, where the debug corner is. **For T4:** `Sheet.title` widens to an element (the members sheet has a title and a subtitle, the name sheet only a note); the dim must fill the layer, or the corner is reachable through an open sheet. **For T3:** an empty stack drops the overlay's padding of 8 so it reports a height of 0. **For T2:** the foot inset ends the list's own content, as the mockup's hidden copy of the stack does.
- **From T3's build (the lead's, 2026-11-15):** two contract shortfalls, held in T3 with marked stand-ins (`StripStandIns` in `StandingStrip.tsx`): a wording code for the "Use it here" key (`words.md` has it under `useHere`; B4 adds it with the key's action), and a report sentence in the strip while offline (`Standing` gains `report: ReportSentence | null`, filled by `standingOf` only while the connection is down and never "report not delivered"; the strip carries it as a second sentence in its regular weight, growing from 36 to 76 high). The second is ordered as a small change to the contract before T6, since T6 must lose nothing the plain page says.
- **From T1's review (the lead's calls, 2026-11-15):** the polls key stands between the name key and the members key, since Expo Go's floating gear covers a phone's top-right corner; when the keys' row is narrow (a third key, or a 320-wide screen) the members key drops its figures, by a pure rule in `apps/mobile/src/lib/barFit.ts` that the top bar calls with its own measured width (the model holds nothing measured); the age takes its own row only beside a room name (`barShedding`); a long age at scale 2 on a narrow bar ends in an ellipsis, the gauge carrying the age too.
- **From T2's review (the lead's calls, 2026-11-15):** no `inverted` list (it fails in the browser build, which is how iPhones run the app); the conversation follows a new last row, never the foot's clock; the opening of a long conversation is recorded before any cure. The frame test is read as no dropped frame: every frame within one 60 Hz interval (the 16.7 ms line fails on the browser clock's jitter alone). **Owed at T6:** a look on an Android emulator at a message's time and at the name and time on one baseline.
- **From T4b's build (the lead's, 2026-11-15):** on a 320-wide screen at large text the keys' row cannot hold three keys (at scale 2 the name key's words get 12 to 32). C2 takes it: at large text on a narrow bar the name key gets the keys' row to itself and the other two keys go on a row below. **For T6:** the polls panel's body has no side inset inside the sheet (give it one); the panel's notice keeps the old orange `colors.warning` in both appearances (check it on the dark sheet); `PLACEHOLDER.pollsKeyWidth` is now unused (delete it with the other placeholders). From T4b's review: the polls key needs a spoken label, "Polls, 2 open" (a new wording code, T6's); the poll cards' outline on the plain page moved from #D0D5DD to #DCDCDC by being read through the theme, the one visible change to the plain page before the switch, and it does not matter.
- **The writing field stays a text input in every state** (the lead's call, 2026-11-15, from T3's review): when the model's hint gives a reason it cannot send, the reason is the field's placeholder while the draft is empty, and Send is off; a draft stays editable and selectable. So a brief move out of range never closes the keyboard mid-sentence, and a replaced tab's words can still be copied. T3's own default, a plain box in those states, was set aside.
- **Unowned until now, given here:** T6 deletes `Placeholder.tsx` and its measures once the last part is built; the played scenes (a line arriving each second, section 5) are built by S1, which needs them first, and PL2 uses them.

### What the later tasks must know from M's review (the lead's, 2026-11-15)

M's reviewer listed what the next tasks will need of the model and not find. Each goes into that task's brief:

- **G (the shell and the scenes):** the fixtures carry no listening record, filter or polls, so G supplies defaults; in the scene vectors the foot's silence is the last row, in the model it is `tail`; the vectors' "none" row is the model's `emptySentence`, and their "join" row is a marker row.
- **T6 (the switch, `useRoomPage`):** hold the previous result in a ref and call `nextRoomPage`, never `roomPageModel` each render, or every part is new; feed the listening reducer the connection's state when the page mounts, not only its changes (a page that mounts already connected, after the debug screen or the gallery, otherwise never notes its first drop); date each change with `serverNowMs`, and send `linesKept` with `oldestLineAtMs` after each change to the log; reset `open` at a change of room (the model only hides a sheet while there is no room, so one left open reappears in the next room); have `send` say whether it took the draft, so the draft is cleared only then.
- **PL2 (the pile on the page):** `droppedBefore` is not yet an input of the model, though the log's count is on `main`; the model's `lastKeyInView` is a row key, while `pileOf` takes an index into `log.entries`, markers included: PL2 maps one to the other.
- **B3 (Try again):** rows have no "may try again" field yet. **C1 (a change is told):** the previous room's names are not held yet.
- **Open, not settled:** "Another name" stays pressable while offline, though Send now goes off; whether the owner's reason for Send applies to it too is put to the owner with the other pictures before T6.
- **Open, for T3 and T6 (M's builder, after its round):** in a room, the strip shows only the connection's sentence while the connection is down, as the mockup draws it; the plain page shows the report's sentence beside it. So that sentence is not shown on the room page while offline, against "nothing the plain page says is lost". T3 says how the strip carries it, or the lead puts it to the owner with the pictures before T6.

## 7. The words

Every sentence goes into `apps/mobile/src/wording.ts` under a typed code and is read through `say`. The source of the new ones is `docs/plans/ui/phase3/words.md`, the lead's.

**Every sentence a person reads says "name" where it said "nickname"** (the owner's, 2026-11-14). W writes the word into each sentence; there is no switch. That is every sentence in the wording module that a person can meet, the plain page's own among them while it lasts ("Your name in this room: …"), and the merge's ("Someone there already had your name, so you have a new one"). The debug screen's words are a developer's and are left. The wire and the code keep `nickname`. A room's name is never called a name in a sentence: it is shown, in brass, and where a sentence must speak of it the word is "call sign".

**With W:**

- The room: "11 here"; "1 away"; "You are Curious Otter here."; "12 people in this room" and "1 person in this room"; "Close". No sentence for a reach row: there is none (the owner's), and the room's reach stays in the room sentence the members sheet shows.
- **The sentences about a person's name,** since T1 and T4 both draw them (the second review's): "Another name"; "Getting another name…"; "No new name: …" in each of its forms; "Your name may or may not have changed."; "The app gives everyone a name for each room. It changes when your room does."
- The room's age: "38 minutes old". `formatAge` follows the scaffold's rule (`RULES.md`, "More facts"). "old" is the mockup designer's one word, allowed by the lead.
- A short time, hours and minutes in the phone's own language and region: `formatShortTime`, read through the code `line.time`. As reviewed, it asks for the hour and the minute by name and not for a time style, since a phone's engine could not be checked for the second. Nothing parses its text or sizes a column to it.
- As reviewed, the code for "12 people in this room" is `room.members`.
- The composer: "You can write when you're in a room."; "Nothing can be sent from here.".
- The two report sentences that sent a person to the debug screen are replaced by "The app can't put you in a room without your location. You can allow it in your phone's settings." and "Your phone couldn't find where it is. The app keeps trying." This changes the plain page too, from the day W lands.
- "Polls", for the key; the count stands alone beside it.
- "Gallery", for the debug screen's row.

**With the task that first draws them:** "1 new message" and "14 new messages" (S1); the joined, moved, arrived, left, name-changed, alone and room-ended sentences (C1); the three sentences before the location question and "Continue" (B1); "Open settings" (B2); "Try again" (B3); "Use it here" (B4).

**From the merge, now on `main`:** its three marker sentences, as they are but for the word "name". One differs from the lead's list: it says "Someone there already had your name, so you have a new one", and the list names both names. X1 settles it.

**Coming with their branches, kept beside W's lines:** the send limit's one sentence, and Rough positions' two, which with the owner's approval land in W's voice: "Your phone's position is too rough to put you in a room. The app keeps trying." and "The app needs precise location to put you in a room. Your phone gives it only an approximate position: allow precise location in your phone's settings."

**The app's name.** The plain page's title says "Blip" on `main` and goes with the plain page. The new look says the name once, in the first screen's headline (B1): "Blip puts you in a chat with the people around you." Every other sentence says "the app".

**Left by W's review for later tasks** (section 4): the name sheet's note, untrue at a merge, for X1; "phone" and "your phone's settings" in the web build, for B1 and B2.

**Staying as they are:** the sentences under a message, "No messages yet…", the connection's five, the filter's, the polls' (the old control's sentence goes at T6, with the control), the debug screen's, **and the member label with "(you)" and "(away)"**, which the members sheet draws.

**Going with Z1:** the plain page's title, its room sentence outside the members sheet, the "from" line, "Your name in this room", "Debug".

**Known and left to the mockup's designer:** for the half minute before a unit's edge, the age in words is ahead of the gauge, because the words round to the nearest minute and the gauge takes whole ones (the reviewer's). The vectors hold both.

## 8. Risks, and how each is seen early

| Risk | Why it is one | How it is seen early | If it bites |
|---|---|---|---|
| **300 lines with a figure each** | A figure is three to six views, a row several more | D's number on the parts board; T2's two numbers on `long-conversation`; an emulator by eye | Figures and rows are remembered by their inputs; then fewer rows kept drawn |
| **Rows made again on every key press, tick or scroll** | The first version's model took all three as inputs | M's test that the rows are the same objects; T2's reviewer | Point 8 of the contract |
| **Reading older, and the 300th line** | Which lines are in view is read from the list, which the web library supports; keeping a reader's place when lines above go, it does not | S1's played scene, in the browser and on an emulator | The shift is said; or the log stops dropping while a person reads older lines, which is the lead's to decide |
| **The keyboard** | Seen once, on the plain page, on an emulator. Not seen: a sheet with a field in it, an iPhone, a phone's browser | T6 on an emulator with the keyboard open in the page and in the polls sheet; C3 | C3; for the iPhone, the first person with one |
| **Text at twice its size** | Heights in the mockup are fixed; the web build always reports a scale of 1, so a part that read the scale for itself would never shed in a browser | The theme carries the scale and its override (F1b); the gallery's `scale` from T1 on, against `shed.png`; C2 on an emulator with the system's own font scale | Every key and row has a least height, never a height; the bar sheds by `barShedding.ts` |
| **The font failing, or arriving late** | Expo Go fetches it from the dev machine at each cold start; a browser gives up after 12 seconds | F1b forces the failure; the gallery's `font=system` on every scene | The system face at the same sizes |
| **The font's weights on a phone** | One variable file. Read, not seen: the plain form instances the weight on Android and iOS since 58.0.0; Android below API 29 loads the regular face only | F1b's type board on an emulator; an iPhone at the first trial | Separate files per weight, a change to the font module and the loaders |
| **The two appearances** | The root is pinned to light until the switch; after it the plain parts that remain must hold in dark | F1b's boards in dark; T4b's panel through the theme; T6's debug screen in dark | The pin stays (section 9) |
| **What the system draws, against the page** | The pin holds only the app's own colours. With the app config's appearance line in and the pin on, a dark phone would draw the status bar's text, the keyboard and scroll marks for dark over a light page. Reasoned by the second reviewer; what Expo Go does is known to nobody | The line and the pin move together, at T6; T6 looks at an emulator set to dark | The line stays out, and the app is light until themes |
| **Dark in Expo Go on Android** | `app.json`'s setting may need a package that is not installed | F1b, in its own worktree, with `adb shell cmd uimode night yes` | Dark waits there for a person's own choice of theme, which uses the same override |
| **Shapes React Native may not draw as the browser does** | Not in the installed style types: a thickness or offset for an underline or a strike. Allowed by the types, drawn how on Android nobody knows: a dashed line on one side (the types hold one border style for all sides), a turned corner on uneven borders, a width of 1.5, a shadow | F1b's shape probe, before D writes a line | `LineSegment` draws dashes as pieces; the reader's underline is a bar under the name where the name is its own box, and the platform's underline inline; a sheet stands apart by its edge and the dimmed page |
| **Expo Go on Android against the web build** | Recorded in `docs/ANDROID-SETUP.md` and `docs/plans/phones/README.md`: Expo Go reaches the dev machine only through `adb reverse`; the device's own position never reached the app on an emulator; opened from Expo Go's own launcher, a floating gear lies over the top-right of the page, where the age and the members key stand; Expo Go's own sheets lie over the first screen; a field that asks for numbers gets a letter keyboard. Android cuts whatever hangs outside its parent | T6's pictures on an emulator opened the way a teammate opens it | Nothing essential is only in the top-right corner: the age is also the gauge, the count is also the sheet |
| **Sideways in a phone's browser** | Upright is locked only in Expo Go | The gallery at a wide frame | The page keeps its greatest width and centres; nothing more |
| **The stand-in figure numbers** | Section 3: twins, and new figures for the absorbed side of a merge | The gallery's held mode on `busy-twelve` and `two-hundred`; the owner's pictures | X2, brought forward |
| **A measure that is in neither file** | F2 cannot see a number passed through a variable | The reviewer of each T task; the measurement against the mockup | A finding against the measures file |
| **Vectors gone stale** | The mockup changed twice on the day this was written | `--check`, run by the lead at each change and before T6 | The scripts run again; the tests say what moved |
| **Five builders, one contract** | T1 to T5 build against M's types and G's placeholders; a late change moves all five | M's review; G's check of the model against every scene, before T1 to T5 start | A builder who finds it short reports the field and goes on with a marked stand-in; the change is ordered by the lead and landed alone |
| **A brick that moves** | The log moves the reader's own line to the end when its delivery comes, so the lines that arrived meanwhile each stand one earlier, and their bricks with them. The notes say a brick never moves | PL1's hand test of that very case; PL2's played scene, the reader sending while lines arrive | It is accepted and said. If it reads badly, one line of `pile.ts` numbers the reader's waiting lines last (section 3) |
| **The conversation gone on the way back from the debug screen** | The log and its count live in the page; whether the page stays up under another screen is read for the web and seen on no phone | T6 and PL2, each on an emulator | The lines and the count are held above the page, which is a change to where the log lives and a task of its own |
| **A step back on `main` before the switch** | A task before T6 that takes something from the plain page leaves `main` without it | Every task before T6 only adds; T4b's check is the plain page's own polls | The taking waits for T6 |

## 9. Pictures still to be shown

**No question is open.** The owner answered every choice on 2026-11-14 (`docs/DECISIONS.md`): the pile that always grows; no reach row in the top bar; "name" for "nickname"; and Send working for the first ten seconds of a dropped connection and off after. Each is now a settled value where it lives: the pile's rule in `pile.ts`, the bar in `TopBar.tsx`, the word in `wording.ts`, Send's rule in `sendChoice.ts`. None is a switch.

The owner also wrote: "I like all your designs. Keep them all going forward." The lead reads that as approval of round 3 as drawn, and not as an answer to what they have not been shown. So these go to them as pictures on the review queue, each when it exists. None blocks a task.

| Picture | Why it goes to the owner | It exists after |
|---|---|---|
| The dotted stretch where the phone was not connected, beside a silence | It is the designer's, and in no picture they chose | T2, on its board; T6, on the real page |
| The corner that opens the debug screen, marked on the page | Nothing is drawn for it, and it is not in the mockup | G |
| The page in light and in dark | The one default that is still a switch, below | T6 |
| The twins: `busy-twelve` and `two-hundred` as the app holds them today | Who is who was the owner's one complaint; section 3's arithmetic goes with it | G |
| Send in `reconnecting` and in `offline`, side by side | Their answer, drawn; the mockup still draws the first otherwise | T3 |
| The page with no room name, and with no pile | What the first slice will have until call signs land and PL2 follows | T6 |
| The page with the app's name nowhere on it | The owner named the app Blip; the plain page's title goes at the switch, and until B1 no screen says the name. Where a name or a mark stands for good is not yet designed | T6 |
| Polls behind a key, and the filter in the name sheet | Where two features went. **Ethan sees these first,** as their author, before T6 lands | T4 and T4b |

**The one default that is still a switch: the appearance until themes exist.** It is the lead's, not the owner's word (the reviewer's check 9): the owner said a person will choose a theme and did not say what holds until then. It is two lines that move together, the pin in `apps/mobile/app/_layout.tsx` and `"userInterfaceStyle": "automatic"` in `apps/mobile/app.json`: light until T6, with the pin on and the line out; at T6 the pin goes and the line comes in, and the app follows the phone. Leaving both as they are keeps the app light until themes.

**To tell, not to ask:** Vrishin, as the author of the names' spec, that every sentence now says "name".

## 10. What I am unsure of, and what I did not read

**Unsure, each with where it gets settled:**

- What Expo Go's own build holds: the font's family form (not relied on), the upright lock, the phone's dark setting. F1b, on an emulator.
- How a dashed side, a turned corner on uneven borders, a width of 1.5 and a shadow draw on Android. F1b's probe.
- Whether a third key fits the bar beside a long name at 412 and at 320. T4b's pictures; the name key breaks before the name first.
- Whether the `__DEV__` test alone keeps the gallery out of a built bundle. The reviewer read the transformer folding constants before it collects dependencies, in that order only. G's search says.
- Whether the web list reports the lines in view as the phone's does in every case. The reviewer found its helper; S1 sees it.
- The dotted stretch is mine and undrawn; the corner for the debug screen, at 32 by 48, is mine and unseen.
- The stand-in's twin rates are arithmetic, not a count over real rooms.
- Whether a builder has a browser tool. Settled at D.
- Whether a placeholder declared with its props' type and no parameter passes the installed linter. G's gate run.
- Whether the theme's text factor, applied to a role's size and line, lays text out in a browser as a phone's own scale does on a phone. F1b's type board at a scale of 2, then T1 against `shed.png`.
- What the system draws over the page on a dark phone once the app config's appearance line is in. T6, on an emulator.
- The mockup's last round is finished and its notes were read; the second re-check's own report was not.
- Nothing here has been seen on a real phone or an iPhone, and no motion has been seen by anyone.

**Unsure since the fifth pass:** whether Rough positions is on `main` when M is built, which decides whether M calls `chatSummary.ts` at once or is routed through it later; and the first screen's headline with the app's name in it, which is the designer's wording and the lead's to confirm.

**Read for the fifth pass:** what P's four modules export, on `t3/lineage-drawing-rules`; the new codes of `t3/lineage-wording` and the names of its formatters; `chatSummary.ts` on the Rough positions branch, whole; `SILENCE` in the tokens on `main`; the owner's entry on the app's name in `docs/DECISIONS.md`; `main`'s log to `4ead36e`. The reviews of W, P and L1 were not read: what they found is as the lead reported it.

**Unsure since the fourth pass:** whether the page stays up under the debug screen and the gallery on a phone (T6 and PL2 look); how the moving brick reads to a person, which nobody has seen (PL2's played scene).

**Read for the fourth pass:** `delivered` and `accepted` in the log on `main`; the diff of `t3/track-dropped-message-count` against `main` for the log; `PAGE`, `KNOT`, `PILE`, the fact face's name and the easing in the tokens as landed; the script's `readingSplit` and its pile's rule; the zone doc's line on the chat screen staying mounted. L1's review itself was not read: its three findings are as the lead reported them, and each was checked against the code named here.

**Unsure since the third pass:** whether Rough positions lands before M, which decides who gives its two states their place in the new page; and when the mockup's `reconnecting` scene is redrawn to the owner's answer, until which two of its readings stay out of the check.

**Read for the third pass:** the owner's two entries of the evening in `docs/DECISIONS.md` (the growing pile; the three choices for building Lineage); `main`'s log to `af94665`; the Rough positions branch's lines on the chat screen, in the override bar and in the wording module, and its list of files; the send limit branch's list of files; the log's `newest` on `main`. The traps for P are as the lead reported them from V1a's review, which was not read; the cap's two hand numbers were worked in memory.

**Read for the second revision:** the second review, whole; the notes' Round 3 again, whole, as it stands after the second re-check; in the script as it stands since 22:04, the pile's rule and the looking page's connection line; the stylesheet's lines 347 to 396 and its knot's rule; on `t3/add-lineage-theme-tokens`, `tokens.ts` from its Lineage part to its end and `app.json`; on `t3/lineage-mockup-vectors`, the head of the generated table, the names of its tables and the head of its script. The branch `t3/ignore-rough-location-readings` was seen to exist and was not read.

**Read for the first revision:** the first review, whole; the notes' Round 3 again, whole, as rewritten at 21:36; in the script as it stood at 21:31, the top bar, the pile, the page's `render`, and the figure, silence, gauge and composer rules; the stylesheet's section comments and its pile and overlay rules, by search; `RULES.md` and the scaffold's `README.md` for the dropped count and the new scene; the review queue's item titles. In the packages: `expo/types` (its four files), the web library's `BackHandler`, `Dimensions` and `PixelRatio`, React Native's `useWindowDimensions` type, the lint rule that refuses `require` and its options, Expo's Metro config for the font's extension. In the repository: `apps/mobile/src/lib/position.ts` (the device source), `DebugScreen.tsx`'s styles, `.prettierignore`, the end of `lint/workspace-imports.js`, `scripts/cuss-list.ts`, and the four branches' file lists against `main` at `fcdabbf`.

**Read for the first version, and still the basis:** `CLAUDE.md`; `docs/CONVENTIONS.md`, `docs/PLATFORM.md`, `docs/PARALLEL.md`, `docs/DECISIONS.md`, `docs/REVIEW.md`, `docs/ANDROID-SETUP.md`, `docs/zones/mobile.md`, `docs/zones/rooms.md`, `docs/zones/gate.md`; `eslint.config.js`, `workspaces.js`, both manifests, the app's config and tsconfigs; the three route files, `tokens.ts`, `wording.ts`, `ChatScreen.tsx`, every file under `components/`, and `messageLog.ts`, `memberList.ts`, `sendChoice.ts`, `format.ts`, `nicknameChoice.ts`, `config.ts`, `storage.ts`, `socketClient.ts`, `dependencies.test.ts`, and fourteen hooks; `shared\model.js`, `words.md`, the brief, the structure, the critic's `round3.md`, the phones' `README.md`; `expo-font`'s types, loaders and changelog.

**Not read, then or now:** the rest of `apps/mobile/src/lib/` (the keeper, the filter's rule and list, the feature-state keeper, identity, address, log, reply order, room pushes, stored value, most of polls), `useWhoami`, `useSavedPositionEditor`, `useLogFailure`, and every test file: the brief asked for the app whole, and this much was not. The reviewer read `DebugScreen.tsx`, the position keeper, `position.ts` and `polls.ts` and found nothing else in them against the plan. Also not read: the server; `packages/shared` beyond the two protocol files; the specs 000 to 006; `docs/TEAM-BRIEF.md`, `docs/SPEC-INTAKE.md`, the other zone docs; most of the inventory; the two research reports; the critic's measurements, earlier rounds and re-checks; the other five directions; `make-scenes.js`, `check-scenes.js`, `frame.js`; `merge-joins-design.md` and `room-width-design.md`; the owner's other specs; every picture but `bar-two-ways.png`.

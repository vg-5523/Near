# Direction A, "Stream": notes

Drawn by the designer of direction A on 2026-11-14 from `../../designer-brief.md`, then revised the same day after the critique (`../../critique/a/critique.md`) and the re-check (`../../critique/a/recheck.md`). Every choice below is the designer's own unless it says otherwise. Scenes data `57d405a6`, 28 scenes. Pictures: `pictures/sheet-light.png` and `pictures/sheet-dark.png`, both on `57d405a6`. Both sheets showed `data-ready` true, `data-error` empty and `data-check` 0.

## The idea, and how it answers its two risks

One column. Every group of lines starts at the same left edge with the sender's mark (initials on a colour, round or squared) and their name in the same colour. Consecutive lines from one person sit under one name. A time shows only at a gap (90 s or more since the previous message). A slim room bar sits at the top and never leaves; before a room it carries the state itself. Changes of room are a rule across the column with the model's sentence. **In a busy room (30 or more present) the column gets denser:** a 24 px mark, and the name runs inline before the text. The room of 200 shows 21 messages wholly in view, against 12 in the room of 12.

**Risk 1: it feels like a feed.** The stream is anchored to the bottom, by the composer, like a conversation. The bar says who is here as a count and as faces. Changes to the room are events *in* the conversation, and the ones that change who reads you are told on the composer as well. There are no cards, no counters on lines and no reactions. The critic's verdict stands: this answers the risk in behaviour, not in looks. It still looks like a channel at first sight.

**Risk 2: the person's own lines are the least distinct.** These cues are none of them colour alone:
1. A 6 px accent rail down the left edge (6.28:1 against the page in light, 8.67 in dark). This is the cue a glance finds.
2. "(you)" in bold accent after the name.
3. A tint. It is 1.16:1 in light and 1.34 in dark, so it supports the other cues and does not carry anything alone.
4. The person's own mark and "You are **X** here." sit on the composer, and the same mark heads their lines.
5. A failed own line turns its rail red and carries a glyph, its sentence and "Try again" on the line itself.

## Where no app is a guide

- **The room changes under a person (`moved`, `moved-typing`).** The conversation empties. A 2 px accent rule spans the column with "You're in a different room now." in bold and the second sentence under it. A card follows: the old mark (dashed, the same colour and shape the person wore in the old room, from `previous.readerCue`) with the old name struck through, then ↓, then the new mark with "Your name here is Brisk Panda.". **The same change is told on the composer**, because the stream scrolls away and a typing person looks at the field. An accent-bordered notice ("You're in a different room now.") sits right above the identity row, and the identity row says "Your name here is **Brisk Panda**." on a tint. In `moved-typing` the notice is 1 row above the half-written draft. The notice stays until the person sends their next message. That needs the app to keep it, which it does not do today; see the requests below.
- **Their name changes (`name-changed`).** An accent rule with the new mark in the gutter and "You are now Jovial Marten.". The identity row is tinted. Earlier own lines show the new name in the same colour and shape: the cue comes from the number the server gave the person in this room, not from the name.
- **A merge (`merged-in`).** An accent rule, the whole sentence, and the arrivals' marks at 24 px with initials. The composer's notice carries only the first sentence ("Another room merged into this one."), as a move's does, so nothing is said twice. The name row is not tinted, because the name did not change: the tint on the name row now means only "your name changed" (`name-changed`, `moved`, `moved-typing`).
- **Empty is normal.** Each state before a room now has its own picture and its own sentence first. See "States before a room".
- **The room's size is a place.** "Reaches about 150 m from you" beside a small three-ring glyph lit from the centre out (up to 100 m: 1; up to 300 m: 2; 1 km or more: 3). Lit rings are 2 px in the accent and unlit rings 1 px in ink-3 (5.63 light, 6.92 dark), so they differ by weight as well as colour, and the words carry the meaning. The size is never said about a person.

## States before a room (the must-fix that mattered most)

The bar carries each state's own sentence first, in bold at 17 px. The column carries one figure for that state alone, centred, and the action if there is one.

| Scene | Bar (first, bold) | Under it | Column |
|---|---|---|---|
| `finding-position` | "Finding your position…" with a still accent ring | "Finding out which room you are in…" (what comes next); the band below says "Connecting to the server…" | The person's dot inside a ring with a gap, in the accent |
| `finding-room` | the same | the same, with no connection band | the same (the scaffold cannot tell the two apart) |
| `permission-refused` | "The app can't put you in a room without your location. You can allow it in your phone's settings." with an amber "!" | (`noRoomState` left out, the lead's call) | An amber ring with a bar across it, and "Open settings" under it, low and central |
| `no-position` | "Your phone couldn't find where it is. The app keeps trying." with a dashed ring | (`noRoomState` left out) | A dashed grey ring with a hollow centre; no action, because waiting is the only honest one |
| `no-room` | "You are not in a room." with a plain grey ring | none | Rings around the person, nobody inside, and "A room forms when someone else with the app is near you." directly under them, at 17 px in ink |
| `no-room-again` | the same as `no-room` | none | the same figure and sentence; at the foot of the column, the rule "You're no longer in a room." with the old name struck through |

The rings figure is now used only where it is true: nobody inside the rings.

## The page's parts

| Part | Where | What it holds |
|---|---|---|
| Room bar | Top. Its surface runs up under the status strip | In a room: up to four marks of present members, "11 here · 1 away", the reach glyph and sentence, and ›. The whole bar is one press that opens the member list. When opened elsewhere (`replaced`) the marks turn to rings and the count greys, because the room shown is the last one known. Before a room, or with none, it carries the state (above). |
| Standing | A band under the bar, only while there is something to say | Reconnecting: a grey band with the ring-with-a-gap. Offline, or a report problem in a room: amber with "!". Replaced or stopped: red with "×". |
| Conversation | The rest, anchored to the bottom | Groups of lines, change rules, empty rows, and the figure of an empty column. The old line where the room began ("In a room of 4 … since 16:20:30.") is gone, because it repeated the bar and read like a log entry. |
| Composer | Bottom | "Nobody else is in this room…" when alone; the change notice (move or merge); the identity row (own mark, "You are X here.", ›), which opens the name sheet and shows "Getting another name…" or the refusal under the name; "Use it here" when opened elsewhere; the field and Send. |
| Member list | A sheet over a dimmed page, from 132 px down | `membersTitle`, the counts and reach, then the person first (tinted), then everyone else in the room's order. Away members have a ringed mark and "(away)". **Close is a full-width button at the sheet's foot**, where the thumb is. There is no grab handle, so no drag is promised. |
| Name sheet | A sheet over a dimmed page | One row: the 56 px mark, "You are Curious Otter here." small, the name at 24, and Close beside them. No empty header and no rule. Then `nameNote`, "Another nickname" (outlined; dashed when it cannot be pressed), and "Getting another name…" or the refusal under it. |

### Send, the field, and the connection

- **Field:** a solid 1.5 px ink-3 edge when it can be written in (6.02 light, 6.41 dark), the same 1.5 px edge in the accent with a draft (so the field stays 48 high at the first character), and dashed with the reason inside when nothing can be sent.
- **Send:** filled accent with a draft; quiet and solid (`--idle` fill, off-ink text, 5.35) with nothing typed; dashed outline when it cannot send at all.
- **Offline:** the model says Send may be pressed, as the app behaves today. Structure state 18 says it must not look as if it works, so Send is drawn dashed while offline, and the "Try again" on the failed line is dashed too (it cannot go either). The amber band says why. The person can still type: the field stays live. This is a departure from what the app does today; building it needs the composer to read the connection state.
- **Reconnecting:** the composer is left as the model says (doubt D5 is not mine to settle).

## Colour tokens and measured contrast

Ratios are from the WCAG formula, computed two ways: from the token values in `direction.css`, and, on the rendered pages, for every text node against its composed background (1,086 text nodes per appearance; the page dimmed behind an open sheet was left out). Text needs 4.5; marks that carry meaning need 3.

| Token | Light | Dark | Use |
|---|---|---|---|
| ground | #f7f7f9 | #0e0e12 | the column |
| surface | #ffffff | #17171d | bar, composer, sheets |
| own | #e4e5fc | #24264d | tint of own lines, the change notice, the moved card, the own row in the list |
| field | #f2f2f6 | #202028 | the field's fill |
| idle | #ececf1 | #24242d | Send with nothing typed |
| quiet-bg / warn-bg / danger-bg | #eeeef3 / #fff4e0 / #fdeceb | #20202a / #2e2208 / #351414 | standing bands |
| ink / ink-2 / ink-3 | #15151a / #55555f / #62626d | #ededf2 / #a9a9b5 / #9a9aa6 | text; ink-3 also for edges, dashed and unlit marks |
| accent / accent-ink / on-accent | #4448d4 / #3d41c9 / #ffffff | #a3a6ff / #aeb1ff / #0e0e12 | |
| warn-ink / warn-mark | #7a4a00 / #9a5b00 | #f3c46b / #e6a53a | |
| danger-ink / danger-mark | #a8231f / #c62c27 | #ff9d97 / #ff7d76 | |
| off-ink | #5f5f6a | #a3a3ae | a control that cannot be pressed |
| line, line-strong, sheet-edge | #e3e3e9, #c9c9d3, #c9c9d3 | #2a2a33, #3d3d48, #5a5a68 | decorative only (below) |

**Text, from the tokens (light / dark):**

| Pair | Light | Dark |
|---|---|---|
| ink on ground / surface / own / field | 17.01 / 18.20 / 14.65 / 16.30 | 16.51 / 15.29 / 12.33 / 13.86 |
| ink-2 on ground / surface / own | 6.88 / 7.37 / 5.93 | 8.28 / 7.67 / 6.19 |
| ink-3 on ground / surface / own / field | 5.63 / 6.02 / 4.85 / 5.39 | 6.92 / 6.41 / 5.17 / 5.81 |
| accent-ink on surface / own | 7.51 / 6.04 | 8.95 / 7.22 |
| on-accent on accent | 6.72 | 8.67 |
| warn-ink on warn-bg / own | 6.86 / 6.02 | 9.58 / 8.85 |
| danger-ink on danger-bg / own | 6.28 / 5.78 | 8.34 / 7.21 |
| off-ink on surface / idle | 6.30 / 5.35 | 7.14 / 6.16 |
| "!" on warn-mark, "×" on danger-mark | 5.43, 5.54 | 8.66, 7.69 |

**Rendered, lowest text:** light 4.70 (an own name in crimson, orange or magenta on the own tint, 14 px bold, and the "CO" initials of the struck mark in `moved`); dark 5.17 (the "›" on a tinted identity row), then 5.76 ("Try again" dashed, offline) and 5.81 (the hint "Message").

**Marks (need 3):**
- Field edge: 6.02 light, 6.41 dark.
- Own rail: 6.28 against the page, 5.41 against the tint (light); 8.67 and 6.48 (dark).
- warn-mark on ground / own: 5.07 / 4.37 light, 9.00 / 6.72 dark.
- danger-mark on own: 4.46 light, 5.79 dark.
- Refusal glyph (ink-2): 7.37 light, 7.67 dark.
- Waiting ring and dashed marks (ink-3): 5.63 light, 6.92 dark.

**Below 3, carrying nothing alone:**
- The own tint against the page: 1.16 light, 1.34 dark. The rail and "(you)" carry it.
- The idle Send fill: 1.18. It now also has a solid 1.5 px ink-3 edge (6.02 light, 6.41 dark), and its word is 5.35.
- The sheet's top edge: 1.64 light, 2.63 dark. The page is dimmed behind the sheet.
- `line-strong`: the quiet hairline over arrivals and the faint outer rings of the nobody-near figure, 1.54 light, 1.80 dark.
- `line`: only the borders between the bar, the bands and the composer, and the rows of the member list. It is no longer on any control.

**Members' colours.** Seven hues, with blue and violet left out because they are the accent's, and two shapes: 14 pairs. How the cue numbers map onto them is in "A member's second cue" below. The table gives the name's colour on the ground and on the own tint, and the initials' colour on the mark (which equals the mark against the surface).

| | Light | name/ground | name/own | initials | Dark | name/ground | name/own | initials |
|---|---|---|---|---|---|---|---|---|
| m0 crimson | #c0234f | 5.46 | 4.70 | 5.84 | #ff8fa5 | 8.92 | 6.66 | 8.72 |
| m1 orange | #a84800 | 5.46 | 4.71 | 5.85 | #ffa566 | 9.93 | 7.42 | 9.70 |
| m2 slate-olive | #5a5a3a | 6.63 | 5.72 | 7.10 | #ccc6a0 | 11.15 | 8.33 | 10.89 |
| m3 green | #1f6a2a | 6.22 | 5.36 | 6.66 | #a0dc8a | 12.01 | 8.98 | 11.74 |
| m4 teal | #006e65 | 5.74 | 4.95 | 6.14 | #4fd3c4 | 10.50 | 7.84 | 10.26 |
| m5 sea blue | #0b6584 | 6.12 | 5.27 | 6.54 | #7fd0f0 | 11.17 | 8.35 | 10.92 |
| m6 magenta | #b02d8c | 5.45 | 4.70 | 5.83 | #ff9ce0 | 10.17 | 7.59 | 9.94 |

**Distance (CIEDE2000), computed by script:**
- **Light.** Closest pair of members: 16.3 (was 10.7). Nearest member to the accent: 17.8 (was 13.1). Simulated deuteranopia (Machado, full): worst pair 3.9 (slate-olive and green); protanopia: worst 4.7 (orange and green).
- **Dark.** Closest pair of members: 13.3 (was 9.8). Nearest member to the accent: 20.3. Deuteranopia: worst pair 5.6; protanopia: worst 7.2. The accent's nearest member under deuteranopia is 8.9; under protanopia it is lower, 6.6 in dark and 9.4 in light, both against magenta.

Seven colours at one lightness cannot all survive full colour blindness. The shape (round or squared), the initials and the name are the backups.

## A member's second cue (the lead's rule, 2026-11-14)

Every mark is drawn from the cue number the server gives with each name: `cue` on a member and on the entries of `change.arrived` and `change.left`, `senderCue` on a message (the person's own unsent lines take `room.readerCue`), `room.readerCue`, and `previous.readerCue` for the struck mark in `moved`, `moved-typing` and `no-room-again`. Nothing is hashed any more.

- **14 pairs:** seven colours by two shapes. Numbers 0 to 6 are round, 7 to 13 squared.
- **Order:** the colours run crimson, teal, orange, sea blue, slate-olive, magenta, green, so that numbers next to each other always differ in colour, and a warm colour sits between two cool ones.
- **Up to 7 members** every colour differs; **up to 14** every pair differs (a colour comes back once, in the other shape). Measured on the sheet: every room of 14 or fewer repeats no pair among its speakers.
- **Past 14** the pairs start again from the beginning (number n takes pair n mod 14). In `merged-in` (17 members) numbers 14 to 18 share pairs with 0 to 4; in the room of 200 each pair is worn by 14 or 15 people. There the cue only narrows: the name and initials do the identifying.
- The numbers are not held by the app today (`notHeldToday` in every room scene).

## Accent, and two alternates

- **Iris** (drawn): #4448d4 light, #a3a6ff dark.
- **Lagoon**: #00707a light (white text 5.84, on ground 5.45); #5fd4d0 dark (dark text 10.84). It would sit beside the teal and sea-blue members; to use it, those two must move or go.
- **Ember**: #b3410e light (white text 5.71, on ground 5.33); #ff9e6b dark (dark text 9.50). It would sit beside the orange and crimson members; to use it, those must move or go.

The drawn accent was tested the same way the alternates were, which the first version of these notes did not do.

## Type (system typeface, no font file; weights in hundreds only)

| Use | Size / line | Weight |
|---|---|---|
| First screen headline | 28 / 34 | 700 |
| Name in the name sheet | 24 / 30 | 700 |
| Sheet title | 20 / 26 | 700 |
| The state in the bar before a room or with none; the sentence under the nobody-near figure | 17 / 23, 17 / 24 | 700; 400 |
| "11 here" | 16 / 21 | 700 |
| Message text, change sentence, empty sentence, notice, buttons | 15 / 21 (20 in the dense stream and the notice) | 400; 700; 600 to 700 |
| Sender name, identity row, standing main line, "what comes next" in the bar | 14 / 19 | 700; 400 with the name 700; 600; 400 |
| Status under own lines, the name result, reach, quiet changes, standing second line, "(you)" | 13 / 18 | 400; 700 for "(you)" |
| Time | 12 / 19 | 400 |
| Initials | 10 to 20 by mark size; none in marks under 24 | 700 |

Mark sizes: 32 on message groups, 24 in the dense stream, 28 in the bar, identity row and list, 24 in the moved card and the merge row, 18 (no initials) in the quiet arrival and departure line, 56 in the name sheet.

**Initials do not grow with the phone's text setting**; the name beside them does. In the app they need font scaling turned off, or Android would clip them in their fixed boxes.

## What a person presses (measured by script, every scene, both appearances)

96 press targets per appearance. All are at least 48 by 48, and no two in any frame are closer than 8.

| Control | Size |
|---|---|
| Room bar (opens the list) | 396 × 52 |
| Identity row (opens the name sheet) | 388 × 48 (more with a second line) |
| Message field | 308 × 48 |
| Send | 72 × 48 |
| Try again | 96 × 48 |
| 14 new messages | 178 × 48 |
| Close, member list (at the foot) | 380 × 48 |
| Close, name sheet | 61 × 48, on the row of the name |
| Another nickname | 372 × 48 |
| Continue | 372 × 52 |
| Open settings | 200 × 48, in the middle of the column |
| Use it here | 388 × 48, above the field |

**Pressed look** (cannot be pictured): the pressed area fills with `--line-strong` (1.64:1 against the surface in light, 1.67 in dark, where presses happen), and solid buttons darken one step. The first notes said the own tint was used, which the critic measured at 1.09 to 1.17, too faint to see. That is corrected here.

## Larger text and narrow screens

- **200 %, by experiment** (every text's size and line height doubled once, the marks left alone; in the browser's memory only):
  - `before-location`: Continue stays at 819 to 871 on the 915 page. The text above it is a region that scrolls (`min-height: 0` and overflow on `.a-intro-top`); in the app it is a ScrollView over a pinned button.
  - In every frame tried, nothing runs off sideways and every control stays on the page.
  - With the keyboard open the conversation falls to 218 px (`keyboard-open`) and 106 px (`moved-typing`). In `moved-typing` the move is still said on the composer, which is the point of the notice.
  - `no-room-again`: the whole sentence "A room forms when someone else with the app is near you." stays in view (141 to 285 in a 301 px column area). The nobody-near figure gives way first: its box shrinks to 101 px and clips the outer rings. In the app the figure would be left out when the column is shorter than the figure and the sentence together.
- **320 wide:** the re-check ran it on the fix round and found nothing failing; nothing added in this last round has a fixed width.

## Nothing told only by colour

- **Own lines:** rail, "(you)", and the tint.
- **Statuses:** pending is a hollow ring plus "Sending…"; sent is a filled dot plus "Sent."; not delivered is an "!" tile plus its sentence; refused is a "×" disc plus its sentence.
- **The name refused (`name-no-more`):** a grey ring with a bar plus the sentence, deliberately not the red of a failed message, because its tone is `refusal`, not `danger`.
- **Standing:** a different glyph and sentence for each state.
- **The states before a room:** a different figure and sentence for each.
- **Away:** a ring plus "(away)". Gone and old names: dashed, plus "left." or strike-through.
- **Send:** filled, quiet-solid or dashed, by state.
- **Reach rings:** lit and unlit differ by thickness as well as colour.
- **Changes:** a strong and a quiet change differ by rule thickness and type weight.

## Characters used as marks, and the icon each stands for

| Character | Where | Icon it stands for |
|---|---|---|
| › | end of the room bar and the identity row | chevron-right ("opens") |
| ↓ | "14 new messages"; between the old and new name in the moved card | arrow-down |
| → | the move glyph in `moved` and its notice | arrow-right, or a "move" or "swap" icon |
| ! | the warning tile | alert or exclamation |
| × | the failure disc | close or x |
| · | between "11 here" and "1 away" | a middle dot (typographic, not an icon) |

The ring-with-a-gap (waiting), the ring with a bar (location off, name refused), the rings and the merge glyph are drawn from boxes. In the app they would come from the same icon set.

**Which waiting mark turns.** At most one per screen, and only after a second (B5). Before a room it is the column's figure (the ring with a gap around the person's dot); the bar's mark is a still ring. In `finding-position` the connection band also shows a ring with a gap: it stays still while the column's figure turns. In a room, the band's ring turns while reconnecting, and in `name-asking` the small ring by "Getting another name…" turns.

**Styles that differ by name in React Native:** the time uses `font-variant-numeric: tabular-nums`, which is `fontVariant: ['tabular-nums']` there; the 4-line cut uses `-webkit-line-clamp`, which is `numberOfLines`.

## Drawn but not held today (`notHeldToday` names)

- `beforeLocation` (the first screen), `openSettings`, `retry` ("Try again"), "Use it here", `newBelow`.
- `arrivalsAsLines`: arrivals, departures and merges as lines in the conversation.
- `previousRoom`: the old name and mark in `moved`, `moved-typing` and `no-room-again`.
- The members' cue numbers, which every mark is drawn from (named in `notHeldToday` in every scene with a room).
- Not held anywhere in the app, and asked for here: keeping the composer's change notice until the person sends; Send drawn as off while offline; the stale look of the bar when opened elsewhere.
- Not drawn: `lookingOrReporting`, `ownLineTime`, `whichRoomMerged` (the merge row shows everyone who arrived, which the phone has), `changesLeft`, `whoseNameChanged` for others, `reachedHowMany`, `aboutToMove`, `lengthLeft`, `deliveredUnknown`.

## Words on screen that come from neither `model.say` nor `model.sayNew`

- **Members' initials**, made from their names: the first word's initial and the last word's, with a trailing number kept ("Mellow Otter 2" → "M2").
- **The characters in the table above.**
- **Nothing else.** The screen-reader label "Messages" on the list and the invalid `role="header"` are gone. Sheets are labelled with `membersTitle` and `youAre`.
- **Sentences split at their own full stops, never reworded:**
  - `say.noRoom`: the first sentence in the bar, the second under the figure.
  - `sayNew.introLocation`: three rows on the first screen.
  - `sayNew.moved`: the first sentence bold, also used as the notice.
  - `sayNew.roomEnded`: the first sentence bold, the second under it.
- **The own label** "Curious Otter (you)" is split into the name and "(you)" for styling.
- **Not drawn:**
  - `say.title`: the page carries no name.
  - `say.connection` while connected.
  - `say.noRoomState` for a refused or missing position (the lead's call).
  - `say.readerNickname`: the identity row uses `youAre`, and `newName` just after a move.
- **Times:** `timeShort` is a form the app does not have yet. Every row that holds a time wraps, so the long form "12:39:58 PM" fits. No scene draws it.

## Wanted, but not allowed or not given

- **A member key in `previous`**, so that `no-room-again`'s old mark could wear its old colour. It is drawn as a plain grey ring instead.
- **An icon set** (see the table of characters).
- **Line clamping:** a message refused as too long is clamped to 4 lines, cut at its end (`numberOfLines`). A way to put it back in the field would be a feature.
- **The moving waiting mark** (the ring-with-a-gap turning, only after a second, per B5) is drawn still, as the rules require.

## Where this direction does not fully keep the brief

- **The cue cannot identify anyone in a big room.** With the server's numbers a room of up to 14 repeats no pair, but a room of more than 7 repeats colours (in shapes that differ), and past 14 the pairs repeat in full: in the room of 200 each pair is worn by 14 or 15 people, and in `merged-in` (17 members) the three newest share pairs with three others. The initials and the name tell them apart.
- **Colour blindness still merges two members' colours:** slate-olive and green are 3.9 (light) and 5.6 (dark) apart under deuteranopia, orange and green 4.7 under protanopia in light. Shape, initials and name are the backup.
- **It is colourful, not calm.** Every group carries a saturated mark and a coloured name. In the room of 200 the members' colours are louder than the accent. I left this as the direction's nature: quieter names would cost the left edge that makes the column scannable.
- **Two rows never leave.** The bar (about 61 px) and the identity row (56) take 117 px in every room scene. Just after a move or a merge, the notice adds about 52 more.
- **Changes in the stream still scroll away.** Only moves and merges are kept on the composer.
- **It looks like a channel.**
- **A move or a merge costs conversation until the next message is sent:** the notice takes about 44 to 52 px.
- **Not checked:** a phone, a screen reader, a real 200 % setting, and how small dashed rings, and the ring with a gap (a border with one transparent side, rotated), draw on Android and iOS.

## After the critique

Each must-fix, and what was done. The measured numbers below are on hash `57d405a6`; the re-check's verdicts are given where it gave one.

1. **The field's edge (1.28 / 1.26).** Cured. A solid 1.5 px `--ink-3` edge: 6.02 light, 6.41 dark. With a draft, the same width in the accent: 6.72 / 8.04.
2. **Five states shared one picture, and the wrong sentence came first.** Cured. Each state has its own figure (a ring with a gap, location off, dashed, nobody-near rings). The bar's first, bold line is the state's own sentence (`say.report`, or the first sentence of `say.noRoom`). `noRoomState` is left out where the report says it. The rings figure is kept for no-room alone. The no-room sentence now sits directly under the figure, at 17 px in ink (about 120 px below the figure's centre, not 700 below the bar). `finding-room` and `finding-position` still differ only by the connection band, as the scaffold allows.
3. **200 % text on the first screen.** Cured. The text area scrolls over a pinned button. By experiment, Continue lands at 819 to 871 on the 915 page.
4. **The waiting mark was three dots.** Cured. It is a ring with a gap, in the bar, the band, the name row and the name sheet. In `name-asking` the › stays, and "Getting another name…" sits under the name with the ring-with-a-gap.
5. **The accent sat inside the members' colours.** Cured. Blue and violet were dropped; seven hues remain. The nearest member to the accent is now 17.8 (light) and 20.3 (dark), against 13.1 and 11.6. The closest members are 16.3 and 13.3, against 10.7 and 9.8. Orange and brown are no longer both in the set. Under simulated colour blindness, the worst pair is now 3.9 (light) and 5.6 (dark), against 1.6 and 0.2 before.
6. **The name sheet's empty header.** Cured. There is no header band and no rule. Close sits on the row of the mark and the name, under "You are Curious Otter here.".
7. **The struck mark was not the one worn.** Cured, then redone in the last round: every mark now comes from the server's cue number, and the old mark in `moved` from `previous.readerCue`, the green disc Curious Otter wore in `busy-twelve`.
8. **Pictures and notes on old data.** Cured. Both pictures were retaken on `57d405a6` with 28 scenes. The icon each character stands for is listed, and `timeShort` and the long time form are answered.

**Smaller fixes from the same list:**
- Initials are drawn only in marks of 24 px and up; the 18 px marks carry none.
- Send with nothing typed is quiet and solid; dashed now means only "cannot".
- The member list's Close is at its foot, and the grab handles are gone.
- Sentences under a failed message are 13 px, up from 12.
- The bar's surface runs under the status strip.
- `role="header"` and the "Messages" label were removed.
- Squared corners are numbers, not percentages.
- `display: block` was replaced with flex.

**Eased, as asked:**
- **Density in a busy room:** 21 messages wholly in view in the room of 200, against 12.
- **Own lines at a glance:** the rail is now 6 px (6.28:1 against the page), "(you)" is bold accent, and the tint is stronger (1.16, up from 1.09).

**Also done:**
- **`moved-typing`:** the move is told on the composer, directly above the draft.
- **The name refusal** is drawn as a refusal: a grey ring with a bar, not red.
- **Offline:** Send and "Try again" are drawn as off.
- **Opened elsewhere:** the bar greys and its marks turn to rings, the identity row loses its ›, and "Use it here" sits low, above the field.

**Corrections to the first notes the critic found:**
- `--line` was on a control (fixed).
- The two orange members in `long-names` differed in shape.
- A dense message in the room of 200 cost about 55 px, not 50 (it now costs about 30).
- "→" was missing from the list of characters.
- "Nothing should be lost" at 200 % was wrong for the first screen (fixed).
- The pressed look's tint was too faint (now `--line-strong`).
- The own tint could not "be seen while scrolling fast" (the rail does that now).
- The hash changed.

**Left as they are, and why:**
- **Colourfulness, and the look of a channel:** the direction's nature.
- **The two fixed rows:** the identity row is the answer to principle 6 and to the moved case.
- **`finding-room` against `finding-position`:** the scaffold cannot tell them apart.
- **Changes other than a move or merge still scroll away:** they are quiet on purpose.

### The last round, after the re-check

1. **Members' marks from the server's cue numbers.** Done. No hashing is left. 14 pairs, ordered so that neighbours differ in colour; past 14 they repeat (above). Every room of 14 or fewer repeats no pair; in `busy-twelve` the six speakers wear six different pairs. The struck mark in `moved` and `moved-typing` comes from `previous.readerCue` and is the green disc the person wore in the busy room; `no-room-again`'s old name now has that colour too.
2. **`merged-in` said the sentence twice.** Done. The conversation has it whole; the notice has only its first sentence, as a move's does; the name row is no longer tinted after a merge.
3. **At 200 %, `no-room-again` cut its sentence.** Done. The figure's box gives way first (to 101 px in the experiment) and the sentence stays whole.
4. **Smaller:** the field stays 48 high with a draft (the accent edge is the same 1.5 px); in `finding-position` the bar's mark is now a still ring, and the notes say which waiting mark turns; Send with nothing typed has a solid ink-3 edge (6.02 / 6.41).
5. **Pictures and measurements.** Both pictures were retaken on `57d405a6` with 28 scenes. Both sheets: `data-ready` true, `data-error` empty, `data-check` 0. 1,087 text nodes per appearance and none under its ratio: lowest 4.70 in light (a crimson own name on the own tint, `long-names`), 5.17 in dark (the "›" on a tinted name row). 96 press targets per appearance, all at least 48 by 48 (the narrowest 60.6 wide), none closer than 8. Nothing clipped.

**Corrections from the re-check:** 21 messages are wholly in view in the room of 200 (not "about 22"); the accent's nearest member under protanopia is 6.6 in dark, 9.4 in light; the pressed look against the bar and composer in dark is 1.67, not 1.80; 320 wide was run by the re-check and nothing failed.

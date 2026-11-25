# Direction C, "Signal": notes

By the designer of direction C, 2026-11-14. Revised twice the same day: after the critic's report (`../../critique/c/critique.md`) and after the re-check (`../../critique/c/recheck.md`); the changes are listed at the end under "After the critique" and "After the re-check". Every number below was measured again on data hash `57d405a6`, 28 scenes. Both sheets: `data-ready` true, `data-error` empty, `data-check` 0, no `data-address-error`, 28 frames, no red box.

Pictures: `pictures/sheet-light.png`, `pictures/sheet-dark.png` (full page; I looked at both and at every frame of each, row by row).

## The idea, as drawn

The page answers "where do I stand?" from the top down.

- **The panel** (top, always in view, on its own tinted ground). It starts with **one standing band** if anything is not fine: the most serious item leads with its mark, any further item is a quieter line in the same band. Then **the room**, in a block whose height does not change with what happens in the room:
  - line 1: the count of people here drawn large (34), with "away" beside it after a hollow ring, on the same baseline as "here";
  - line 2: the reach as the phrase;
  - line 3: **who else is here**, in one line. A few short names are shown with their marks (in a room of two: the other person's name). Otherwise as many whole marks as fit in the line are shown, the ones here first, with the away ones hollow; if not all fit, the last place says how many more ("+5", "+188"). At 412 wide 13 marks fit, at 360 eleven, at 320 nine.
  - Alone, lines 2 and 3 hold "Nobody else is in this room right now. A message would reach nobody." instead. A small **place figure** stands to the left.
  - Last, **who you are**: "You are **Curious Otter** here.", the name in the accent. The mark before it is an accent ring holding the cue the others see for this person in this room.
  - The room block opens the full list; the name row opens the person's name.
- **The stream** holds only messages. Others' lines sit flat on the ground under a quiet mark and their name, with the time after the name in the same line of text, so a 12-hour time (`12:39:58 PM`) just wraps with it. The person's own lines are the only filled shapes: right-aligned accent bubbles. I chose two sides over one column because the accent is kept for what is the person's, so their own lines are found at once in a room of 200. Others' lines stay flat and dense, which costs less height than bubbles on both sides.
- **The dock** holds one thing at a time, in this order: moved; merged in; a refused name change; your name changed; joined; (keyboard open) alone; arrivals and departures. **It lies over the foot of the conversation and never changes the conversation's size.** While the person is at the newest message, the list is padded by the card's height so the newest line stays above it, as when a message arrives. While they read older messages, the card simply lies over the foot.
  - In the picture, an invisible copy of the card stands in for that padding (`c-dock-pad`, opacity 0, hidden from screen readers). In the app it is the card's measured height.
  - Cards about the person carry a 4 px accent edge (a box of its own, not a border) and a Close. Quiet cards (arrivals, departures, alone with the keyboard open) carry a grey edge and no Close.
  - **How long cards stay (the designer's choice):** moved, merged, name changed and a refused name stay until Close or until the person sends their next message. Joined, arrivals and departures leave by themselves after 6 seconds. A second thing that arrives while a card is up waits for the first to leave, unless it ranks higher, when it replaces it.
- **"14 new messages"** is a pill lying over the foot of the conversation at the right. It never takes height. It shares one layer and one column with the dock: if a card is up, the pill stands above it, 8 apart, so neither covers the other.
- **Being moved** is drawn whole in one frame. The dock card says it is a different room and the earlier messages are not shown. Its old-to-new line shows the old mark and the old name struck through, then the new mark (in its ring) and the new name. The old mark is drawn from `previous.readerCue`, the new one from `room.readerCue`. The panel's name row is tinted with the accent too.
- **Being moved with the keyboard open** (`moved-typing`):
  - the panel is one row (52), with the name row tinted;
  - the dock card holds the move's sentence (at most three lines; whole at 412 and 360 wide) and the old-to-new names under it, with Close: 90 high at 412, 128 at 360. So the sentence stays when the first message of the new room arrives; the empty conversation shows `noMessages` as any new room does;
  - the half-written message stays in the field.
- **Waiting**: with no room, the panel is the whole page, as a scroll view. The place figure's top is fixed at 168 in every waiting state. One headline sits under it, a quieter line under that, and an action only where a real one exists (Open settings; Continue at the bottom). The figure differs by state: dashed rings and a hollow dot while looking; dotted rings and no dot when location is refused; solid rings and a dot when nobody is near; and, when the room has just ended, a dashed ring for the room that was. Where `say.report` speaks (location refused, no position), `say.noRoomState` is left out.
- **Offline, the composer says so too:** the warning mark stands before the field, and Send keeps its off look whatever is typed. This goes against `composer.canPressSend`, which the app holds today, because structure state 18 says Send must not look as if it works offline. It is a change the app would need: Send off while offline, the draft kept. Reconnecting keeps Send as the model says (doubt D5).
- **Opened elsewhere**: "Use it here" sits where the composer was, beside "Nothing can be sent from here."

## Colour tokens and measured contrast

Ratios are WCAG relative-luminance ratios, computed by script from the token values in `direction.css`. The critic measured the drawn page and found the same figures to two decimals wherever we both measured.

| Token | Light | Dark | Role |
|---|---|---|---|
| `bg` | #FFFFFF | #0F0F14 | stream, composer |
| `panel` | #F3F2F8 | #1A1922 | panel, waiting page |
| `dock` | #F3F2F8 | #1E1D29 | dock card |
| `sheet` | #FFFFFF | #1A1922 | sheets |
| `sheet-edge` | #E2E0EB | #77738C | a sheet's top edge |
| `off-bg` | #ECEBF1 | #24232E | "Another nickname" when off, the stopped composer |
| `field` | #FFFFFF | #16151D | composer field |
| `line` | #E2E0EB | #2C2A37 | rules (decoration) |
| `ring-faint` | #CFCCDB | #2C2A37 | inner rings of the place figure (decoration) |
| `control-edge` | #85829A | #77738C | outlines of controls, outer ring, quiet dock edge |
| `text` | #16151C | #F2F1F6 | |
| `text2` | #5B5869 | #A9A5B8 | secondary text, quiet and refusal marks |
| `accent` | #4B3BDB | #9C90FF | own bubbles, filled actions, the person's marks |
| `accent-ink` | #4231CF | #ABA2FF | the person's name in text |
| `on-accent` | #FFFFFF | #120E33 | text on accent |
| `accent-soft` | #E6E2FF | #2A2552 | reach disc, "new name" tint, moved card |
| `warn-bg` / `warn-ink` / `warn-mark` / `warn-glyph` | #FFF1D4 / #6B4100 / #A86400 / #FFFFFF | #2E2410 / #F6C76E / #E9A93A / #1A1000 | |
| `danger-bg` / `danger-ink` / `danger-mark` / `danger-glyph` | #FDE8E6 / #A0180F / #C5251A / #FFFFFF | #3A1715 / #FF9C92 / #FF6E61 / #1A0503 | |
| scrim | #0B0A12 at 38 % | #000000 at 62 % | behind sheets |

**Text (need 4.5)**

| Pair | Light | Dark |
|---|---|---|
| text on bg / panel / dock / sheet / accent-soft / field | 18.13 / 16.29 / 16.29 / 18.13 / 14.41 / 18.13 | 17.01 / 15.50 / 14.80 / 15.50 / 12.59 / 16.12 |
| text2 on bg / panel / dock / off-bg / sheet / field / accent-soft | 6.90 / 6.20 / 6.20 / 5.82 / 6.90 / 6.90 / 5.48 | 7.97 / 7.26 / 6.94 / 6.47 / 7.26 / 7.56 / 5.90 |
| accent-ink on bg / panel / dock / accent-soft / sheet | 8.16 / 7.34 / 7.34 / 6.49 / 8.16 | 8.50 / 7.75 / 7.40 / 6.29 / 7.75 |
| on-accent on accent | 7.12 | 6.91 |
| warn-ink on warn-bg / bg | 7.89 / 8.82 | 9.68 / 12.12 |
| danger-ink on danger-bg / bg | 6.79 / 7.98 | 7.94 / 9.49 |
| "!" (warn-glyph) on warn-mark | **4.68, the lowest** | 9.12 |
| "×" (danger-glyph) on danger-mark | 5.75 | 7.17 |

**Marks and control edges (need 3)**

| Pair | Light | Dark |
|---|---|---|
| accent on bg / panel / accent-soft / dock | 7.12 / 6.40 / 5.66 / 6.40 | 7.14 / 6.51 / 5.28 / 6.21 |
| control-edge on bg / field (field edge, Send off, outline buttons) | 3.71 / 3.71 | 4.20 / 3.98 |
| control-edge on panel / dock (outer ring, quiet dock edge) | **3.34, just passes** | 3.83 / 3.65 |
| text2 rings (quiet, refusal, away, pending) on panel / dock / sheet | 6.20 / 6.20 / 6.90 | 7.26 / 6.94 / 7.26 |
| warn-mark on bg / warn-bg | 4.68 / 4.19 | 9.28 / 7.41 |
| danger-mark on bg / danger-bg / off-bg | 5.75 / 4.89 / 4.85 | 6.97 / 5.83 / 5.65 |
| a sheet's top edge against the dimmed page | 1.95 (the sheet's fill 2.55 and the scrim carry it) | **4.45** (3.83 against the sheet) |

**Member cues (need 3), lowest of bg, panel, sheet and dock; and inside the person's ring on the accent tint**

| | teal | green | amber | rose | blue | orange | olive | lowest on accent-soft |
|---|---|---|---|---|---|---|---|---|
| Light | #0E7A74 4.65 | #3A7A1C 4.74 | #9C5A00 4.87 | #BC2D68 5.08 | #1A6CAD 4.98 | #C0400C 4.74 | #626409 5.64 | 4.12 |
| Dark | #3CC4BC 7.77 | #7BCB4E 8.31 | #E4A73A 7.83 | #F27AA6 6.42 | #5AAEF0 6.93 | #F28B54 6.81 | #C2C24A 8.80 | 5.46 |

A hollow (away) mark is the same colour as a 2 px edge, at the same ratios.

Below 3:1, and decoration because words or shape say the same: the tinted name row against the panel (1.13 light, 1.23 dark); the dock's fill and hairline; the bands' fills; the inner rings of the place figure; the reach disc's fill.

## Who is who: the second cue

Every mark is drawn from the number the server gives each member with their name (the lead's call, 2026-11-14): `cue` on each member and on `change.arrived` and `change.left`, `senderCue` on a message, `room.readerCue`, and `previous.readerCue` for the old name in the moved card. Nothing is hashed any more. The number changes when the room does, as the name does.

- **21 pairs:** 7 colours by 3 shapes (dot 12, square 11, bar 14 by 8). Number *n* takes colour *n* mod 7 and shape *n* div 7: numbers 0 to 6 are dots, 7 to 13 squares, 14 to 20 bars.
- **Neighbours are easy to tell apart:** the colours run blue, amber, teal, rose, green, orange, olive, an order where each one is far in hue from the next (olive back to blue too). Two neighbouring numbers always differ in colour, and at 6/7 and 13/14 in shape as well.
- **No repeats up to 21 members.** In all 28 frames, light and dark, no strip shows the same mark twice (measured by script); the busy room's 11 others have 11 different marks.
- **Past the last pair:** from number 21 on, the pairs come round again in the same order (21 is a blue dot like 0). So in a room of more than 21 the same mark stands for several people: in the room of 200, up to 10 people share each mark. There the name is the cue that tells people apart, and the mark only helps to follow one speaker down the conversation. The strip shows as many marks as fit and then a count, so in the room of 200 it shows 11 different marks and "+188", never a repeat.
- The person's own mark is their pair inside an accent ring, so they can see the mark the others see for them.
- The numbers are not held by the app today (`notHeldToday` names them in every scene with a room).

## Type (system typeface, no font file)

**Sizes:** 34 the count; 24 the waiting headline and the name sheet; 20 sheet titles and the compact count; 16 messages, body, buttons and the composer; 15 the reach, the strip, the dock, bands and sender names; 13 times, statuses and list headings.

Glyphs inside marks are 13 ("!") and 15 ("×"), and the chevron 24 on a 30 line.

**Weights:** 400, 600, 700 only.

## Sizes of everything pressed (measured by script, all 28 frames, both appearances)

No pressable is under 48 by 48. The smallest gap is **8.0, field to Send** (every frame with a composer); the field is counted as pressable. With a sheet open, only the sheet's controls count.

| Thing | Size |
|---|---|
| Room block in the panel (opens the list) | 412×100 |
| Name row in the panel (opens the name) | 412×52 |
| Compact count, keyboard open | 90.7×48 (79.2 in `moved-typing`) |
| Compact name row, keyboard open | 300.3×48 (311.8 in `moved-typing`) |
| Field | 305.8×48 (50 when focused); at most 136 high, then it scrolls |
| Send | 74.2×48 |
| Try again | 100.3×48 |
| Dock Close | 67.1×48 |
| ↓ 14 new messages | 172×48 |
| Use it here | 117.5×48 |
| Members sheet Close | 88×48 |
| Another nickname, and Close under it (name sheet) | 370×52 each, 12 apart |
| Continue | 372×52 |
| Open settings | 356×52 |

**Pressed look** (cannot be pictured): a row (room block, name row) takes `accent-soft` as its ground and its chevron turns to the accent, which is 5.66:1 light and 5.28:1 dark against that ground, so the press shows in a mark and not only in a tint. A filled button goes to 85 % of its fill. Both last about 100 ms (B10).

## Height (measured)

| Scene | Panel | Conversation | Composer | Messages wholly in view |
|---|---|---|---|---|
| Every room scene without a band (`busy-twelve`, `reading-older`, `people-changed`, `merged-in`, `moved`, `left-alone`, `name-*`, …) | 202 | **624, the same in all of them** | 89 | 9 in `busy-twelve`, 10 in `two-hundred` |
| `keyboard-open`, `moved-typing` (page 615) | 93 | 455 | 67 | 7 |
| `reconnecting` | 258 | 568 | 89 | 9 |
| `report-unanswered` | 280 | 546 | 89 | 8 |
| `offline` | 343 | 483 | 89 | 6 |
| `replaced` | 300 | 518 | 97 | 7 |

The panel's own content is 162 (202 less the inset), 5 more than before the critique; that is the price of the strip of who is here. One line from someone else costs about 60, one of the person's own about 77.

**Probes I drew in memory**, the scene changed in one respect; no file was changed:
- **Keyboard open (412 by 615):**
  - `moved-typing` with one message from the new room: the card (90) still says it is a different room; the message stands above it.
  - `people-changed`: card 66. None of the cards scrolls.
  - `offline`: panel 159 (the band is one item in at most two lines), conversation 389.
  - `replaced`: panel 159, conversation 383.
  - The composer is whole in every one.
- **360 by 640 with a 280 keyboard (page 360):**
  These are taken with the scaffold's 40 px top inset.
  - `keyboard-open`: panel 93, conversation 178, 2 messages.
  - `moved-typing`: card 128 (the sentence whole in three lines, then the names).
  - `merged-in`, `name-no-more`: card 86. `left-alone`: card 64. `people-changed`: card 66.
  - `offline`: panel 159, conversation 112. `replaced`: conversation 128.
  - The composer ends at 360 of 360 in every one. No card scrolls and no card's words are cut.
- **360 by 640, no keyboard:** `busy-twelve`: panel 202, conversation 349, 5 messages. `offline`: panel 365, conversation 186, no whole message.
- **320 wide:** the reach phrase wraps and the panel is 222. The strip shows 9 whole marks (and a count when there are more); it is 192 wide and holds 192. Nothing else is cut, and nothing reaches outside its parent.
- **Text at 200 %** (every size and line height doubled from the measured values):
  - The composer is on the page in every scene I tried: `moved`, `offline`, `replaced`, `busy-twelve`, `left-alone`, `keyboard-open`, `moved-typing`.
  - `before-location` scrolls: Continue is at 1076 to 1128 of 1168.
  - `moved`: the card is limited to the conversation and its words scroll inside it.
  - **`offline` leaves the conversation 102 and `replaced` 32 at 200 %.** The band is held to 10 lines' height and scrolls, but the room block and the two-item band together still take most of the page.

## Accent, and two alternates

- **Chosen: violet**, #4B3BDB light / #9C90FF dark. No member cue is near it.
- **Alternate 1, blue**, #0B5FCC / #7DB2FF (on-accent #06142B in dark):
  - white on it 5.96, it on the panel 5.36;
  - dark text on it 8.47, it on the dark panel 8.03;
  - the blue member cue would have to change to a violet one.
- **Alternate 2, green**, #0A7550 / #4FD39A (on-accent #04170F):
  - white on it 5.72, it on the panel 5.14;
  - dark text on it 9.80, it on the dark panel 9.22;
  - the teal and green cues would have to change.

## Drawn, though the app does not hold it today (by name in `notHeldToday`)

- `beforeLocation`: the first page with Continue.
- `openSettings`: the button.
- `retry`: Try again on the not-delivered line.
- `useHere`: the button, now beside the stopped composer.
- `newBelow`: the "↓ 14 new messages" pill, and the list held at the last message seen.
- `previousRoom`: the old name and old mark, struck through, in the moved card (`moved`, `moved-typing`). Not drawn in `no-room-again`.
- `arrivalsAsLines`, in part: arrivals and departures are not lines in the conversation. They are a quiet dock card that leaves after 6 seconds, which needs the screen to keep `arrived` and `left` that long.
- The cue numbers, by the lead's rule: every member mark is drawn from the server's number.
- Not in the list but new: Send off while offline (see above).

Not drawn: `ownLineTime`, `lengthLeft`, `reachedHowMany`, `changesLeft`, `whoseNameChanged`, `aboutToMove`, `lookingOrReporting`, `whichRoomMerged`, `whyNotDelivered`.

## Words not from `model.say` or `model.sayNew`

None. Every text node is a model sentence, a number, a name, or one of these characters used as a mark. Each is a stand-in for an icon from an icon set, which is a request (no icon library is installed):

| Character | Stands for the icon | Where |
|---|---|---|
| › | chevron right ("opens") | panel rows |
| ✓ | check | "Sent." |
| × | x in a disc (error) | refused message, stopped composer, opened elsewhere |
| ! | alert (warning) | not delivered, offline |
| ↻ | swap / moved | moved card |
| → | arrow right (from, to) | moved card |
| ↓ | arrow down | new messages pill |
| + | plus (arrived, merged) | dock |
| − | minus (left) | dock |
| · | a separator dot, typographic rather than an icon | members sheet |
| +N ("+5", "+188") | a count badge: how many others the strip has no room to show (the members less the ones shown) | the strip of who is here |

Shapes drawn from boxes stand for icons too: the ring with a bar is "no entry" (a refusal), the ring with an open quarter is "in progress", and the small place figure stands for "room" in the joined card.

The list's section headings are `roomHere` and `roomAway` as given. The capitals are gone.

## App sentences I chose not to draw

- `say.connection` while connected.
- `say.noRoomState` where `say.report` speaks (the lead's leave, 2026-11-14).
- `say.room`; the panel's three lines say it.
- `say.readerNickname`; `youAre` says it.
- `say.title`.
- `sayNew.composerNoRoom`; with no room there is no composer.

## What I wanted that the rules do not allow, or that I could not do

- A moving waiting mark after a second (B5). It is drawn still; the dashed ring would turn slowly after 1 s.
- An icon set: see the table above.
- The pressed look, and the dock's padding taken from measured layout, cannot be pictured. The padding is drawn with an invisible copy of the card.
- `-webkit-line-clamp` stands for React Native's `numberOfLines`, cutting at the end only: on the refused 619-character message (4 lines), on the compact band (2) and on compact dock cards (3). No compact card in any scene or probe reaches its cut: measured, none scrolls and none is cut.
- How many marks fit in the strip is computed here from the page width; in the app it is the strip's measured width.

## Where the direction does not keep the brief, plainly

- **The refused too-long message is cut to 4 lines.** It is the person's own text. In the app it would open in full on a press, which is not drawn.
- **At 200 % text, `offline` and `replaced` leave little of the conversation** (102 and 32). The composer stays on the page.
- **The member marks are small** (8 to 14 px) and repeat past 21 members. The strip of who is here shows marks, not names, beyond a few short names.
- **The direction still reads as a status board** more than a place to talk. The largest thing in a room is a number, and the place figure is a range figure on a log scale that nobody is told about.
- **`no-room-again`'s two sentences repeat each other.** That is the words, not the design.
- **Sideways** is not drawn: a page 412 high leaves the conversation little.
- **Screen-reader roles** are set (`status`, `log`, `dialog`, `button` with names); nothing was heard.

## After the critique

The critic's report: `../../critique/c/critique.md`. Each must-fix, and what I did, measured on hash `5c88ffeb`:

1. **Keyboard open with a dock card or a band.** Cured.
   - With the keyboard open, a band is its first item in at most two lines. A dock card is at most three lines (6.5 em, 104 px) and lies over the conversation, so it can never push the composer.
   - The moved card holds the move's sentence and the old-to-new names (see "After the re-check").
   - `moved-typing`: panel 93, conversation 455, card 90, composer whole.
   - A 360 by 640 phone with the keyboard: the composer ends at 360 of 360 in `moved-typing`, `merged-in`, `offline`, `left-alone`, `people-changed`, `name-no-more` and `replaced`. Before the cure, `moved` ended 39 below the page.
2. **The "new messages" pill took 56 from the conversation.** Cured. It lies over the conversation's foot. The conversation is 624 in `reading-older` and in `two-hundred` alike.
3. **The panel grew when someone came or went.** Cured.
   - Arrivals and departures are a quiet dock card over the conversation.
   - "A message would reach nobody" takes the room block's own two lines.
   - The panel is 202 in `busy-twelve`, `people-changed` and `left-alone` alike.
   - More broadly, the conversation is 624 in every room scene without a band. The dock no longer changes its size either: the lead's rule that nothing appearing while a person reads may change it.
4. **The waiting figure stood at seven heights.** Cured. Its top is fixed at 168 in all seven, and the words are laid out from a fixed line under it.
5. **"Use it here" at the top left.** Cured. It sits where the composer was, beside "Nothing can be sent from here.", at 117.5 by 48.
6. **Text at 200 %.** Cured where measured. The waiting page scrolls, so Continue is reachable at 1076 to 1128 of 1168. The dock is held inside the conversation and its words scroll. The band is held to 10 lines' height. The composer is on the page in every probe. What remains is under "Where the direction does not keep the brief".
7. **`name-asking`'s empty card.** Cured. The card is gone. The name row reads "You are Curious Otter here." with "Getting another name…" (`sayNew.nameAsking`) under it, and a still in-progress mark in place of its chevron. The row stays 52 high.
8. **Alone with the keyboard open.** Cured. With the keyboard open, "Nobody else is in this room right now. A message would reach nobody." is a quiet dock card (64). Arrivals and departures are kept the same way.
9. **Numbers in the notes.** Corrected throughout:
   - the busy room shows 9 messages, not "12 to 14 groups";
   - `offline` and `replaced` panels are 343 and 300;
   - the smallest gap is 8.0, with the field counted;
   - "Open settings" is 356 by 52;
   - glyph sizes are listed, and "✓" now shows in `people-changed`.

The smaller ones:

10. **Send's resting look was dashed.** Now a solid edge with no fill, against the filled look when it is on.
11. **The dark sheet was hard to tell from the dimmed page.** Its top edge is now `control-edge`: 4.45 against the dimmed page, 3.83 against the sheet.
12. **`name-open` broke the name across lines.** The sentence takes the full width ("You are Curious Otter here." on one line), and Close moves under "Another nickname".
13. **The pressed look barely showed.** Now the accent tint plus the chevron in the accent: 5.66 and 5.28.
14. **The cue's seed.** Overtaken by the lead's cue numbers: see "After the re-check".
15. **"·" and the icon each character stands for.** Both are in the table above.

Also, from the lead's notes for this round:
- the name refusal is drawn as a refusal (a grey "no entry" ring, words in text colour), apart from a failed message's red disc;
- font weights are whole hundreds;
- no `inline-flex` or `vertical-align`: every mark beside text is a box in a flex row;
- the type now has 6 sizes, not 12;
- "◎" is gone (the critic read it as an eye); the joined card uses the small place figure.

**Eased, of the direction's nature:** who else is here is now on the page, in the panel's third line, without a press: names when a few short ones fit, marks otherwise. It cost the panel 5 px (197 to 202).

**Left as they are, and why:**
- The status-board feel and the large count are the bet itself.
- The refused message's 4-line cut: the full text would push the room's talk out of view.
- The marks' small size: the direction was asked for marks as quiet as it can make them.
- The panel's growth under a band (`offline` 343): when something is wrong, the standing is the news, and that is where Signal puts it.

## After the re-check

The re-check: `../../critique/c/recheck.md`. Measured on hash `57d405a6`, both sheets: `data-ready` true, `data-error` empty, `data-check` 0, 28 frames, no red box.

1. **Marks from the server's cue numbers** (the lead's change, not a fault). Done.
   - Every mark is drawn from `cue`, `senderCue`, `room.readerCue` or `previous.readerCue`; the hashing is removed.
   - The 21 pairs are indexed by the number in an order where neighbours differ in colour.
   - No strip in any of the 56 frames shows the same mark twice (16 of 18 did before).
   - Past 21 the pairs come round again; see "Who is who".
2. **The pill on top of the card.** Done. Pill and card share one column, the pill above, 8 apart. Probes, reading older with a card up:
   - `merged-in`: pill 692 to 740, card 748 to 818, Close uncovered;
   - `name-changed`: pill 704 to 752, card 760 to 818.
3. **`moved-typing`, one message later.** Done. The move's sentence is on the card, above the old-to-new names. The card stays when the first message arrives (probe: card 90, the message above it); the empty conversation shows `noMessages` until then.
4. **Smaller ones.** All done.
   - Compact cards may take three lines (6.5 em) and the moved one four (8 em). Measured with the keyboard at 412, 360 and 320 wide, no card scrolls and none is cut.
   - The strip shows as many whole marks as fit, then "+N" (13 at 412, 11 at 360, 9 at 320). The strip's content equals its width at all three.
   - "1 away" sits on the baseline of "here": the two lines' bottoms differ by 0.00.
   - "Getting another name…" is now kept with the keyboard open too.
5. **The three numbers the re-check corrected:**
   - 320 wide: the strip was cut; now it fits.
   - Compact cards: they needed 64 to 66 in 62; now none scrolls.
   - Small-phone figures: retaken with the 40 px inset (panel 93, conversation 178 to 200).

   Pictures retaken.

**Measured on both sheets:**
- no pressable under 48 by 48; smallest gap 8.0 (field to Send);
- nothing reaches outside its parent;
- no strip overflows, no card scrolls, no compact text is cut;
- the conversation is 624 in every room scene without a band.

The colour values did not change (only their order), so every contrast figure above holds. The lowest pairs:
- 4.68 ("!" on the warning mark, light);
- 4.12 (the teal mark inside the person's ring on the accent tint, light);
- 3.34 (control edge on the panel, light).

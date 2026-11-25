# Direction C, "Signal": re-check after the fix round

By the critic of direction C, 2026-11-14, for the lead. It answers the four questions of the re-check and nothing else; the first report is `docs/plans/ui/phase3/critique/c/critique.md`.

**Verdict: not yet ready to show. Three small cures are left,** one of them a rule that reached `RULES.md` after the designer's last save. Every must-fix of the first critique is cured except the 200 % one, which is cured in two of its three parts. Nothing measured on the 56 frames fails.

**What was measured.** `direction.js` of 12:40 and `direction.css` of 12:42, 28 scenes, light and dark. The scaffold changed at 12:51 while I worked (the cue numbers): the light sheet was measured on data hash `5c88ffeb`, then again on `57d405a6` with every number identical; the dark sheet on `57d405a6`. Both sheets: `data-ready` true, `data-error` empty, `data-check` 0, 28 frames, no red box. "Probe" means a state the scenes do not hold, drawn in the browser's memory from a scene changed in one respect; no file was changed.

## 1. The first critique's must-fixes

| | Must-fix | Now | Number that holds |
|---|---|---|---|
| 1 | Keyboard open with a dock card or a band | **Cured** | `moved-typing`: panel 93, card 56, conversation 455, composer 548 to 615 of 615 (was card 143, conversation 304). Probes: `offline` + keyboard, panel 159, conversation 389, 5 messages (was 230, 318, 4); `merged-in` + keyboard, card 64. On 360 by 640 with a 280 keyboard the composer ends 0 px below the page in `moved-typing`, `offline`, `merged-in`, `left-alone`, `people-changed` (was 39 and 4 below) |
| 2 | The "new messages" pill took 56 | **Cured** | Conversation 624 in `reading-older` and in `two-hundred`. The pill, 172 by 48, lies over the foot at the right |
| 3 | The panel grew when someone came or went | **Cured** | Panel 202 in `busy-twelve`, `people-changed`, `left-alone`; conversation 624 in every room scene without a band |
| 4 | The wait figure at seven heights | **Cured** | Top at 168 and headline at 384 in all seven |
| 5 | "Use it here" at the top left | **Cured** | At 282, 835, 117.5 by 48: where Send was |
| 6 | Text at 200 % (probe) | **Two parts of three** | "Continue" is reachable: the page scrolls, the button is at 1076 to 1128 of 1168. The composer ends 0 px below the page in every probe (was 44 below in `moved`). **Not cured:** `offline` still shows no whole message (panel 702, conversation 102; was 741 and 63), `replaced` leaves 32. The designer says so in the notes |
| 7 | `name-asking`'s empty card | **Cured** | No card; the name row reads "Getting another name…" under the name, 6.20:1, row still 52 |
| 8 | Alone with the keyboard open (probe) | **Cured** | A quiet card of 64 holds "A message would reach nobody." |
| 9 | Wrong numbers in the notes | **Cured**, with two new ones (end of this page) | |
| 10 | Send's dashed resting look | **Cured** | Solid edge, no fill: 3.71 light, 4.20 dark |
| 11 | Dark sheet against the dimmed page | **Cured** | Top edge 4.36 to 4.46 against the dimmed page, 3.83 against the sheet (was 1.41) |
| 12 | `name-open` broke the name over two lines | **Cured** | One line |
| 13 | Pressed look | Described only (accent tint and an accent chevron, 5.66 and 5.28); cannot be pictured | |
| 14 | The cue's seed | Done, and overtaken: see new must-fix 1 | |
| 15 | The characters used as marks | **Cured**: ten, each with its icon, "·" among them; "◎" is gone | |

## 2. What the fix round broke or introduced

**Measured again over everything, both appearances: no failure.** 97 pressables, none under 48 by 48 (smallest 67.1 by 48), no pair closer than 8.0. 675 lines of text judged, lowest 4.68 light ("!" in the warning mark) and 5.90 dark. Every mark that carries meaning 3.34 or more light, 3.65 dark. No text outside the frame or in the top inset; no name shortened; the only shortened text is still the too-long refused message. No forbidden CSS; no word of the direction's own. Type is down to 6 sizes and 3 weights.

### New must-fixes

1. **The second cue is still hashed; `RULES.md` now forbids it.** The line "A member's second cue … is drawn from their `cue` number and nothing else … you no longer hash member keys or room ids" was added at 12:51, after the designer's last save. `cueOf` in `direction.js` hashes the member key with the room id. It shows: the new strip of who is here sets the marks side by side, and 16 of the 18 frames with a strip hold twins. Busy room (10 frames a sheet): 9 different marks for 11 others, two amber dots next to each other. `moved`: 4 for 5, two blue bars. `merged-in`: three amber dots among 13. `long-names`: "Mellow Otter" and "Mellow Otter 2" differ in shape only. *Cure:* index the 21 pairs by `cue`, `senderCue`, `room.readerCue` and `previous.readerCue`, so that neighbouring numbers differ in colour, and say what happens past 21.
2. **Reading older messages while a dock card is up (probe): the "new messages" pill is drawn on top of the card.** Both are pinned to the conversation's foot. Overlap 166 by 48; the card's "Close" is covered for 67 by 31 of its 67 by 48 in `merged-in`, 67 by 43 in `name-changed`; the gap between the two controls is 0, and the card's sentence is cut off ("You are now Jovial Mart"). In a room of 200 someone arrives all the time, so this is the ordinary case of reading back. Picture: `docs/plans/ui/phase3/critique/c/recheck-probe-reading-older-with-card-light.png`. *Cure:* one layer and one column: the pill stands above the card, 8 apart.
3. **`moved-typing`, one message later (probe): the sentence that says the room changed is drawn nowhere.** With the keyboard open, "You're in a different room now…" stands only in the empty conversation; the first message to arrive replaces it, and the card holds two names and a "↻". A room of twelve speaks within seconds. Picture: `docs/plans/ui/phase3/critique/c/recheck-probe-moved-typing-light.png`, middle frame. *Cure:* the card has two lines to spend and uses one: the sentence, held to one line, above the names.

### Small, and cured in a line each

- **Two-line cards with the keyboard open are taller than their own limit and scroll** (probe). Arrivals and departures together: 64 in 62, at any width. `moved-typing` at 360 and 320 wide, where the two names wrap: 66 in 62. The browser draws a scroll bar on the card. *Cure:* a limit of 68.
- **The strip draws a fixed 13 marks.** At 360 wide, the commonest Android width, the 13th is a sliver of 1 to 2 px (`two-hundred`, `merged-in`); at 320 the busy room's 11th, the one who is away, is not drawn at all. *Cure:* let a mark that does not fit drop whole.
- **"1 away" sits 7 to 8 px above the baseline of "here"** on the same line, in every full room frame (their text boxes end at 77 and 85). *Cure:* one baseline.
- At 360 wide with the keyboard open, the merged card and the refused-name card lose their last words to the two-line cut; at 200 % the compact moved card cuts the new name in half. With the keyboard open, "Getting another name…" is dropped and only the ring is left.

### Worse than before

- The panel is 202 (was 197), so the conversation is 624 (was 629); still 10 messages in `busy-twelve` and 7 with the keyboard open. `offline`: panel 343, conversation 483 (was 334, 492), still 6 messages. On 360 by 640, `offline` now shows no whole message (panel 365, conversation 186; was 355, 196 and 1).
- With a card up, 8 whole messages show (was 9): the list is padded by the card's height and 16 more.
- The busy room drew 11 different marks for 11 others in the first round and draws 9 now.
- Lowest member mark 4.12 (teal on the accent tint, the old mark in the moved card; was 5.18). It passes.

### What a card covers

In every scene the list is padded, so a card lies over blank space and the newest message stands whole, 20 px above it. **In no scene is the newest message behind a card.**

| Scene | Card (from, to, height) | Covers | Newest message |
|---|---|---|---|
| `quiet-two` | joined, 748 to 818, 70 | blank; the "No messages yet" sentence ends at 493 | none |
| `people-changed` | arrivals and departures, 746 to 818, 72 | the list's padding | whole, ends at 726 with "Sent." |
| `merged-in`, `name-no-more` | 748 to 818, 70 | the list's padding | whole, ends at 728 |
| `name-changed` | 760 to 818, 58 | the list's padding | whole, ends at 740 |
| `left-alone` | 770 to 818, 48 | the list's padding | whole, ends at 750 |
| `moved` | 670 to 818, 148 | blank; the sentence ends at 454 | none |
| `moved-typing` | 484 to 540, 56 | blank; the sentence ends at 308 | none |
| `reading-older` | the pill, 172 by 48 at 228, 766 | 136 by 22 of the last line's box and none of its text, which ends 15 px short of it | the last one seen, whole |

What the scenes do not show: while a person reads older messages, a card lies over the last 56 to 156 px of what they read (the designer's own rule), and a last line longer than about 27 characters runs under the pill (32 % of "the queue for water is shorter on the left"; 45 % and the whole time at 320 wide).

## 3. `moved-typing`

**As drawn, yes: a person who is typing learns both at once.** The conversation empties and a bold sentence in its middle says it is a different room (5.48 light and 5.90 dark are the lowest ratios in the card; the sentence is text on the ground). The card, 8 px above the field they are typing in, shows the old name struck through and the new one in the accent. The name row in the panel is tinted and reads the new name. The half-written message is still in the field, and Send is on.

Two weaknesses. The words about the room stand 176 px above the card, and they are gone as soon as anyone writes (new must-fix 3). The card alone does not say why the name changed.

**The conversation keeps 455 of 615 px (74 %), 391 of them clear above the card.** It holds no message, because a new room starts empty. In the same layout a talking room keeps 5 whole messages (probes: `merged-in` and `name-changed` with the keyboard open); `keyboard-open`, with no card, keeps 7.

## 4. Is there a frame that would embarrass the direction?

**No.** I looked at all 56 again. Spacing, edges and weights are consistent, both sheets, and dark is as finished as light. The nearest things: the twin marks side by side in the strip (new must-fix 1); "1 away" off its baseline; `no-room-again`, a three-line 24 px headline over a sentence that repeats it (the words'); and the wait pages, whose lower half is bare. That last is the direction's nature, on the screen a person will see most.

## Contradictions with the designer's notes

- "320 wide: … nothing is cut and nothing reaches outside its parent." The strip is 208 wide in a box of 192 in the busy room and 242 in 192 in the room of 200: the last marks are cut off.
- "A dock card is at most two lines high (4 em)." Two-line cards need 64 to 66 and get 62.
- The small-phone figures (panel 77, conversation 194) are not the scaffold's insets: with a 40 px top inset I get 93, and 178 to 200.
- The notes describe the hashed cue, measured on `5c88ffeb`, before the cue rule.

## How it was measured, and the pictures

Chromaphore 156, headless, temporary profile, the pages opened from disk; the browser is closed. The first critique's script, extended to leave out the invisible copy of the dock card, to count opacity through parents, and to measure what lies under the card and the pill. Probes at 412 by 915 with the keyboard, 360 by 640 with a 280 keyboard, 360 by 800, 320 wide, and text at 200 % (every size and line height doubled, as before: an approximation). Not checked: anything on a phone, the pressed look, sideways.

In `docs/plans/ui/phase3/critique/c/`:

- `recheck-sheet-light.png`, `recheck-sheet-dark.png`; `recheck-light-row1.png` to `recheck-light-row10.png`, `recheck-dark-row1.png` to `recheck-dark-row10.png`: three frames a picture.
- `recheck-probe-moved-typing-light.png`: the scene, one message later, and `moved` with one message.
- `recheck-probe-reading-older-with-card-light.png`, `recheck-probe-reading-older-with-card-2-light.png`: the pill over the card; a long last line under the pill.
- `recheck-probe-offline-keyboard-light.png`: offline with the keyboard and a draft, Send off.
- `recheck-probe-keyboard-cards-1-light.png` to `recheck-probe-keyboard-cards-5-light.png`: the keyboard open with each card and band.
- `recheck-probe-small-phone-1-light.png` to `recheck-probe-small-phone-5-light.png`: 360 by 640.
- `recheck-probe-text200-1-light.png` to `recheck-probe-text200-5-light.png`: text at 200 %.

# Re-check of direction B, "Bubbles", after its fix round

Written by the re-check critic of direction B, 2026-11-14, against `docs/plans/ui/phase3/critique/b/critique.md` (the first critique) and the files that critique names. Only direction B was opened. Nothing of the designer's, the scaffold's or the repository's was changed. This file and the pictures named `recheck-…png` beside it are all I wrote.

## Verdict

**Not yet ready to show: one must-fix is left, and it is a rule that landed after the designer finished.** All 12 must-fixes of the first critique are cured. The one left is the cue numbers (`RULES.md` line 22, added 12:51; the direction was last written 12:46). With that done and the pictures retaken, it is ready to show.

## How it was measured

- Chromaphore, headless, temporary profile, the pages opened from disk: `sheet.html?d=b&appearance=light` and `…=dark`. View 2560 by 1305, one device pixel to one CSS pixel. A reload with the network recorder on recorded 0 requests.
- The first critic's `measure.js`, with the selectors of the redrawn direction and a few more readings, added to the open tab as a script element (nothing on disk in the mockups changed). It reads the same things the same way: text against the ground actually behind it, fills and edges, the drawn rectangles of what is pressed, cuts, overlaps, words against the model. Two additions: a hollow ring whose middle is covered is read on its own edge, and the gap from each drawn mark to the name it marks.
- **Hash `57d405a6`, 28 scenes, both appearances, for every number below.** It changed once before I began (from `5c88ffeb`: the cue numbers) and not while I worked. `direction.js` (12:46) and `direction.css` (12:43) did not change while I worked.
- Probes, as in the first critique, drawn by the direction's own `render` in the open tab: every scene at 320 wide; every scene at 412 with every font size and line height doubled and every box left as written; and four scenes changed by hand (a merge with the keyboard open, messages arriving after a move, a draft while offline and while reconnecting, six people speaking in every order). A probe is not the scaffold's picture.
- Pictures, all in `docs/plans/ui/phase3/critique/b/`: `recheck-sheet-light.png`, `recheck-sheet-dark.png`; `recheck-row01-light.png` to `recheck-row10-light.png` and the same for dark (three frames each, in the sheet's order); `recheck-probe-moved-typing-text200.png`, `recheck-probe-moved-text200.png`, `recheck-probe-replaced-text200.png`, `recheck-probe-long-names-text200.png`, `recheck-probe-busy-twelve-failed-text200.png`, `recheck-probe-long-names-320.png`, `recheck-probe-merged-keyboard.png`.

The pages are sound in both appearances: `data-ready` true, `data-error` empty, `data-check` 0, `data-address-error` absent, 28 scenes, 28 frames, 0 error boxes.

## 1. The 12 must-fixes of the first critique

| | Was | Now, light / dark | |
|---|---|---|---|
| 1 | `no-room-again`: the block's glyph a solid grey disc, edge on its own fill 1.00 | A hollow dashed ring, no fill; its edge on the block 5.99 / 7.38 | Cured |
| 2 | The diamond mark touching the name, gap −0.4 | Gap from the drawn mark to the name: diamond 7.3, circle 7.5, square 8.0, bar 6.5, in all 346 first blocks | Cured |
| 3 | The composer's field 1.15 / 1.27 against the page, no edge | A solid edge, 3.78 / 4.86 | Cured |
| 4 | The moved and merged glyphs 2.68 in dark; one at 0.9 opacity | 6.06 / 7.01; no element under opacity 1 | Cured |
| 5 | Size rings lit against unlit by colour only, 1.90 / 1.82 | Lit: solid, 2.5 px. Unlit: dashed, 1.5 px. Against the header 6.65 and 3.50 / 8.17 and 4.49. The two colours are still 1.90 / 1.82 apart; the line now tells them apart | Cured |
| 6 | Amber 6.3 from the warning mark; brick 8.9 from the danger red | Both dropped; 7 colours, 4 shapes, 28 pairs. Nearest to a warning colour: ochre, 21.2 / 15.4. Nearest to the danger red: rose, 36.2 / 26.4 | Cured |
| 7 | Send on and off differing only by fill, 2.66 in dark | Off: the page's colour with a dashed edge, 3.78 / 4.86. On: solid accent. The fills 7.17 / 8.82 apart | Cured |
| 8 | Probe: `replaced` composer 90 off the page at 200 %; the long name cut at 320 and at 200 %; letters taller than their discs | `replaced` at 200 %: the panel is 600 to 915, wholly on the page, "Use it here" 380 by 52 in reach. No name shortened in any scene at 320 or at 200 % (0 found; the 40-character name wraps to 2 lines in its chip). Discs grow with their letter (26 by 32 and 18 by 32 at 200 %) | Cured as listed. What 200 % still breaks is under 2 |
| 9 | The merged block drew a chip for every arrival | 3 chips and "+2"; the block is 166 high (was 250), 82 with the keyboard open | Cured |
| 10 | The own-name chip did not say it opens | It carries "›" (5.46 / 6.34), 48 high with a 2 px edge; other members' chips are 32 high, flat, no edge | Cured |
| 11 | The quiet standing mark was three dots | A hollow ring, 20 across, 6.65 / 8.17 | Cured |
| 12 | "Close" at the top right of the member list, the only way out | "Close" is 380 by 52 at y 823 on both sheets; the dimmed page above is marked pressable as "Close" (412 by 183 and 412 by 566); the grab bar is gone | Cured |

## 2. What the fix round broke or introduced

Measured again over everything, both appearances:

- **Touch targets: no failure.** 101 marked pressable, 8 of them under an open sheet. The smallest is Send, 74.2 by 48. Nothing nearer than 8.0 (field and Send; own chip and list button). Same at 320 wide.
- **Text contrast: no failure.** 74 pairs each. Lowest 4.64 light ("!" on the warning disc, 13 and 15 bold), 5.42 dark.
- **Marks: no failure.** Lowest that carries meaning: 3.20 light, 3.86 dark (the dashed rings of the "nobody near" pages on their tint).
- **Cut or covered: nothing new.** No name shortened, no text off the page, no overlap outside the two sheets. Text is cut only where a list is scrolled.
- **Rules:** `display` is only `flex`; no `inline-flex`, `vertical-align`, opacity, pseudo-class or pseudo-element left. Weights 400, 600, 700; sizes 13, 15, 16, 18, 22, 28. One shadow, on the sheet. One side margin, 16. The script reads no clock, timer, network, storage, window size or scene name. **One rule is broken: the next line.**

### Must fix

| Scene | Element | Number | Cure |
|---|---|---|---|
| Every scene with a room | Every member's mark and block edge | `RULES.md` line 22 (the lead's call, added 12:51, after the direction was last written at 12:46): the second cue is drawn from the `cue` number "and nothing else … you no longer hash member keys or room ids". `direction.js` lines 116 to 122 still hash the key with the room's id. In the pictures: Jaunty Lemur and Plucky Wombat, two of the five who speak in `busy-twelve`, are both a teal diamond, side by side in 12 frames on each sheet; in `merged-in` three members are (with Glad Pelican, whose chip in the merged block matches Jaunty Lemur's chip in the header). 12 members use 11 of the 28 pairs | Take the pair from `cue` (and `senderCue`, `room.readerCue`, `previous.readerCue`, the `cue` of each arrival): 28 pairs then repeat none in a room of up to 28. Retake the designer's pictures after it |

### Worse than before

| What | Before | Now |
|---|---|---|
| `two-hundred`: the header, the conversation, messages wholly in view | 166, 654, 14 | 225, 595, **12** |
| `reading-older`: messages wholly in view | 13 | **9**, and 1 cut |
| 200 % probe, `moved`: the moved block | Its end cut; header 527 | The block is centred in a list too short for it and **cut at both ends**: 715 high in 263. Of the title 1 line of 6 is whole, of "Your name here is Brisk Panda." 1 of 2. Header 537 |
| 200 % probe, `moved-typing` (not probed before) | | Block 532 high in 123: 2 of 6 title lines whole; the two names and the new-name sentence out of view. The header's chip still shows the new name |
| 200 % probe, `offline`: the band, the conversation | 251, 132, no whole message | 303, 128, no whole message |
| 200 % probe, `keyboard-open`: the conversation | 175, 1 message | 167, 1 whole and 1 cut |

Better than before, for the record: `busy-twelve` 8 messages to 11 (header 225, conversation 595); `keyboard-open` 5 to 7 (conversation 375); `merged-in` 5 to 9; `replaced` 7 to 10; at 200 % `busy-twelve` header 415 to 369.

**200 % still does not hold,** for the reason the first critique gave: the header never shrinks or scrolls. Header 369 of 915 in `busy-twelve` (3 messages whole), 313 of 615 in `keyboard-open`, 537 in `moved`; `no-room-again` shows 3 of the 6 lines of its main sentence; `merged-in` cuts the first line of the block's title. In the app a list that scrolls starts at its top, which cures the block cut at both ends; the header's share is the direction's nature and belongs in what the owner is told.

### Introduced, not failures

- **The header now follows who spoke last, so it changes as people speak.** In the room of 6 (the room of `moved`, probed with all 120 orders of its five speakers): the header is 249 high with five chips in 96 orders and 225 with three chips and a list button in 24, so the top of the conversation jumps 24 and two names come and go whenever the member with the longest label is the last to have spoken. In a room over 6 the height holds at 225 and only the two names and the three marks in the list button change, with every new speaker; in the room of 200 that is every message.
- **At 320 wide the fit stops at the first name that does not fit.** `long-names`, a room of 4: the header names nobody but the reader ("4 ›"), though two short names would fit. `recheck-probe-long-names-320.png`.
- **Send is drawn off while reconnecting as well as offline** (probed with a draft in each: Send off, the draft kept in the field). The model lets Send be pressed in both. For offline that is the structure's state 18. For reconnecting it answers the structure's open doubt D5 by drawing. The notes name both as a behaviour change and cite state 18 for both; the lead should know D5 was answered here.
- **`no-position`, the centre mark:** a ring 12 across with a 3 px dashed edge draws as three specks. The least finished mark on the sheet. A ring that size cannot carry dashes.
- **Slate is 7.4 (CIE76) from the app's own grey** for quiet marks, in both appearances: a slate member reads as having no colour. Not an alarm colour.
- **"+2"** in the merged block is a number the direction works out, as "+8" was. The nine characters used as marks are the same nine.
- **Dashes now sit on the most used control.** Send is a dashed outline in 24 of 28 frames, beside the dashed rings, the dashed field of the waiting pages and the dashed "alone" band. It is consistent, and it is the cure the first critique asked for; an owner may still read it as a wireframe. Dash length is also the one thing here that each platform draws its own way.

## 3. `moved-typing`

- **Does a person who is typing learn at once that the room changed? Yes.** The 25 messages are gone and one tinted block stands alone in the conversation, 198 high at 257 to 455 of a conversation that runs 169 to 544: wholly in view, 88 clear above the composer. Its title, 18 bold, says "You're in a different room now."
- **That their name did? Yes, twice.** In the block: the old name struck through, an arrow, the new name as their chip, and "Your name here is Brisk Panda." In the header: their chip already reads "Brisk Panda (you) ›".
- **What the frame does not say where the person is looking:** nothing at the composer changes. The draft is kept and Send stays on, so the half-written message would go to the new room; who that is ("5 here · 1 away", "6 ›") is at the top, nearly 500 above the field, with no names (the keyboard leaves the strip one line).
- **The conversation keeps 375 pixels and no message:** the new room has none. The block stays whole while the first 3 one-line messages arrive; the 4th pushes 41 of it off the top.
- **A merge with the keyboard open** (probe, `recheck-probe-merged-keyboard.png`): the block drops its chips and is 82 high. The conversation keeps 375 pixels, 6 messages whole and 1 cut, against 7 and 1 without the merge. Send stays on; nothing is cut or under 48.

## 4. One judgement

I looked at all 56 frames. **No frame would embarrass the direction in front of the owner.** The grey disc, the jammed diamonds, the faint field and the high "Close" are gone; one margin, six sizes and three weights hold everywhere; dark is as finished as light. The three things nearest to a blemish are the two teal diamonds side by side in the busy room (the must-fix above), the three specks at the centre of `no-position`, and Send as a dashed outline in most frames.

## Contradictions with the designer's notes

Read after everything above was measured and written, except two lines about the second cue that a search for the word "cue" showed me early, after my own count of the repeats was taken.

Everything in the notes that I measured agrees, with these exceptions:

| The notes say | Measured |
|---|---|
| "Drawn from the data at hash `5c88ffeb`", and the pictures in the designer's folder | The data is `57d405a6` since the cue numbers. Not a fault of the direction; the notes and the two pictures need redoing after the cure |
| The second cue is "worked out from the member's key with `room.id`"; the old mark in the moved block from `previous.roomId`; "choosing marks to avoid clashes … would make a person's mark change when someone else walks in, so I did not" | Overtaken by `RULES.md` line 22: the server's number does not change when someone walks in. The section, and "the repeats of the second cue" under what was left, need rewriting. The cue numbers are also a new `notHeldToday` name the notes do not list |
| "The header is the tallest part of the page: 225 px" | 225 is the usual. Measured 249 in `moved` and `long-names` (three lines of chips), 259 in `name-asking`, 275 in `name-no-more` |
| Must-fix 2: "Gap 6 for every shape" | 6 is from the mark's box. From the drawn shape to the name: 6.5 (bar), 7.3 (diamond), 7.5 (circle), 8.0 (square). No fault |
| "ochre to the warning mark is 29.5 in light" | 29.5 to the mark, as said. The warning text colour is nearer: 21.2. Still clear of 10 |
| The contrast table, "every pair now listed" | One pair that is drawn is not in it: the unlit dashed rings on the tinted disc of `no-room` and `no-room-again`, strong line on the accent tint, 3.20 light and 3.86 dark. It passes |
| 200 % probe: "no name cut and no target off the page" | True. Left out: the moved block cut at both ends in `moved` and `moved-typing`, 3 of 6 lines of the main sentence in `no-room-again`, the first line of the merged block's title |

The notes now name the icon each of the nine characters stands for, and say `timeShort` is not the app's and that the divider has room for the long form: both asked for by `RULES.md`.

## What I could not check

As the first critique: nothing on a phone or in React Native; no pressed look or motion; no screen reader; sideways; 200 % and 320 only by probe, and the doubled probe does not re-run the direction's guess at how many chips fit. Still drawn in no scene: a draft while offline, "Another nickname" when none are left (probed: a dashed edge and grey ink, 380 by 52), a merge with the keyboard open.

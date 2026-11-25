# Direction F, "Field guide": re-check after the fix round

Written by the re-check critic (Claude Fable 5.2), 2026-11-14, for the lead. Measured on the pages as they are now: 28 scenes, data hash `7a178387`, `data-ready` true, `data-error` empty, `data-check` 0, no red box, both font faces loaded, in both appearances. Opened from disk in the Chromaphore browser, headless, temporary profile, at 1.25 device pixels per CSS pixel (so sizes differ from the first critique's by under a pixel). The first critic's `measure.js` and `experiment.js` were loaded unchanged; I measured before reading the designer's revised notes. Pictures: `docs/plans/ui/round2/critique/f/recheck-pictures/`. Nothing outside my folder was changed; the browser is closed.

## Verdict

**All eleven must-fixes are cured. I found no new must-fix: ready to show.** Three things the lead should know before showing it: the old room now looks less different from a young one than it did (section 3); a card now moves what a person is reading by 62 to 110 px (section 2); and the reader's own name is underlined in a way the toolkit's style list does not hold (section 2). If there is time for one more change, make it the age.

## 1. The eleven must-fixes

| # | Was | Now, both appearances | |
|---|---|---|---|
| 1 | Grey buttons 1.17 to 1 (dark 1.37), no edge | Every quiet press has a 1.5 px edge, the cut corner's diagonal included: **5.13** against the page and **5.66** on a card or sheet (light); **6.21** and **5.65** (dark). The fill is as it was | cured |
| 2 | "8 hours 30 minutes" on two lines, 6.3 px below the bar | One line in all 21 room scenes; 0 texts outside their place in 56 frames. By experiment one line at 26 hours, 7 days and 30 days | cured |
| 3 | Nothing said which name is the reader's | The tag reads "You are / Curious Otter here." in every room scene; the joined card says `youAre`; the moved card says `newName` | cured |
| 4 | Seven states, three pictures, grey bars | Seven different pictures, no bars, no empty tag; the top bar with no room is 32.8 (was 102) | cured |
| 5 | Three pairs alike in shape in the room of 17 | 17 members, 17 different markings; none alike in colour or in grey (`grey-merged-members.png`). Neighbouring cues, and cues 24 apart, differ in lightness by 1.80 to 1.83 (light), 1.98 to 2.01 (dark) | cured |
| 6 | The card hid the empty-room sentence | The sentence is at the top of the conversation and nothing lies over it (`quiet-two`, `moved`, `moved-typing`) | cured |
| 7 | Arrivals card 118, 111, 138 px over the newest messages | **56 px** in `people-changed`, `left-alone`, `merged-in`, one line per sentence, over nothing. "A message would reach nobody" is a 54.8 px strip under the top bar that stays after Close | cured |
| 8 | Hollow squares read as checkboxes | The strip has no glyph; the family outline is filled (6.77 light, 8.60 dark); the head-count squares are gone | cured |
| 9 | Faded marks 2.10 to 2.99 | No opacity anywhere. Lowest mark **3.68** light, **3.66** dark (on the tag's grey). Away is the word and a grey name; gone is an ink bar, 16 to 1 | cured |
| 10 | Sliced text in an 8 px gap above the standing card | The strip starts at the bar's lower edge: 0 px gap | cured |
| 11 | 24 of 96 pairs; 166 of 200 shared a whole mark; 4 rows with two the same | 24 markings by 8 hues. **4 of 200** share a whole mark (two pairs); **0 rows** hold two the same | cured |

**The first critique's probes, run again:**
- **200 % (206 wide):** the reader's name is whole (tag 126 of 206, the name on two lines; it was gone). The pages with no room scroll, so Continue is reachable (151 px below the fold in `before-location`). The top bar is 213 of 457.
- **320 wide:** nothing is cut in the ten scenes drawn. The facts line and the age row wrap; the 40-character own name holds on two lines.
- **A numbered name** keeps its order: the plate reads "Antidisestablishmentarian / Hippopotamus 2", the list "Otter 3: Curious, Mellow Otter 2, Mellow (away)".
- The reader is first in the list. A mark's cut-outs match what it sits on (0 mismatches).

## 2. What the fix round broke or introduced

**Run again over everything, no failure:** 113 pressables per appearance (86 buttons, 27 fields), none under 48 by 48, none closer than 8 (name tag to members control: exactly 8). 1,893 text nodes per appearance, none under 4.5. No mark or edge that carries meaning under 3. No text cut or outside the frame. No grid, gradient, blur, hover look, pseudo-element, image or transition; one shadow, on the sheets. Hues are on members' marks, the reader's line states, Send when typed, and the underline of the reader's own name, and nowhere else: the allowance is kept. Words of the designer's own: "old" and the five family names.

**Sizes, against the first critique:**

| | First critique | Now |
|---|---|---|
| Top bar in a room, without / with the inset | 102 / 142 | **102.8 / 142.8** (round 1: 169) |
| The same with the 40-character name | 103 / 143 | **123.2 / 163.2** |
| With the keyboard open | 63 / 103 | 62.8 / 102.8 |
| With no room | 102 / 142 | 32.8 / 72.8 |
| `busy-twelve`: conversation, whole messages | 682, 11 | 681.4, 11 |
| `two-hundred` | 682, 22 | 681.4, 21 and a 22nd that loses 0.6 px |
| `keyboard-open` | 445 of 615, 7 and 1 cut | 445.4, 7 and 1 cut |

The third row did not cost height: the census took the room beside the age.

**Cards below the list.** The conversation's box does not change (681.4; 445.4 with the keyboard). The list inside it loses the card and a 6 px gap: **62 px** for arrivals, a merge, a name taken or refused; **71.6** when joined; **109.6** when moved. The list is anchored at its foot, so **every line in view moves up by that much when the card appears and down again on Close**, as it would for a new message of two to four lines; the busy room shows 10 whole messages in place of 11. Nothing is covered any more. This departs from the settled layout's "lying over the conversation without resizing it". No scene shows a card arriving while a person reads older messages; there the build must hold the text still.

**The nearest room without the compass:** yes. `no-room` and `no-room-again` set the distance large ("1.8 km", 44 px) over the model's whole sentence, which says the distance and "north-east"; nothing is cut at 412 or 320. The head count is no longer drawn, and the sentence never said it.

**Worse than before** (all still pass):
- The top bar with the 40-character name: 163.2 with the inset, 20 more than before, 6 under round 1.
- The old room against a young one (section 3).
- What is read moves when a card appears or closes (above).
- The moved card is 103.6 px (was 86): it now carries the name sentence.
- Lowest text contrast in light is **4.77** (white "Send" on the reader's blue, `keyboard-open`; that pair was 6.40). Lowest mark is 3.68 (was 4.20).

**New; fix before it is built** (no scene shows the first five):
- **The underline under the reader's own name** (every own run, both appearances) is drawn with a colour, a 2 px thickness and a 3 px offset. `RULES.md` allows "underline"; React Native's installed style types hold a line, a style and a colour, no thickness and no offset. *Cure:* draw it as the lower edge of the name's box. In the 13 room frames where the reader's hue is blue it also reads as a link.
- **The merge line has no limit.** It holds 18 newcomers' marks; at 19 the rule on each side is gone, at 20 the marks run 8 px past the screen's edge, at 40 by 408 px (`test-many-arrivals-and-200pc-moved-dark.png`). *Cure:* a few marks and a count, as the members control does.
- **The arrivals card has none either.** With 12 arrivals the sentence is squeezed to 107 px and three lines; with 18 to 42 px; with 24 the marks run 71 px under Close.
- **A room a day old with all five families** wraps the third row: the top bar is 122.8 (162.8 with the inset).
- **At 200 %** the moved card (279 px) is taller than the conversation (114): its last lines and Close are cut off.
- **Rust and bark are one colour:** 13 degrees apart in hue, 1.00 to 1 in lightness. Past 48 members two people can wear one shape in the two: 6 such pairs in the room of 200, none in one row.
- **In the moved card** (`moved`, `moved-typing`) the new mark hangs after the arrow, a line above the name it belongs to. *Cure:* set it at the head of the sentence.
- At 320 wide the room of 200's top bar is 158.8 (198.8 with the inset) of 711: all three rows wrap.

## 3. Three scenes

- **The room of 200, eight and a half hours old: only older, and less plainly than before.** Against the 38-minute room it has 9 ticks for 6 (34 px wide for 22, the tallest 10 px for 7.75) and "8 hours 30 minutes old" at 15 px semi-bold ink for 14 px medium grey. The first round's comb of 48 ticks across 292 px was seen in a second; this is seen only side by side. The larger step (18 px, ink ticks) comes at a day, which no scene shows. The busy room (38 minutes), `left-alone` (42) and `moved` (53) all wear the same 6 ticks. The rising ticks also look like a phone's signal bars. Nothing else on the page changes with age.
- **`long-names`: the top bar holds the name.** Whole, on two lines at 17 px, nothing cut, in both appearances and at 320 wide. It costs 20 px of height, and the members control drops its marks and shows "4" alone.
- **`merged-in`: no two members alike.** The nearest pair is the reader, Curious Otter (a blue square, one spot), and Serene Koala (a blue square, a row of three spots): one outline, one hue, told apart by the spots.

## 4. The judgement

**No frame would embarrass the direction.** Nothing is broken, cut or covered in either sheet, and dark is as finished as light.

**"Seriously different in two places only" is no longer so.** The cut-corner tabs with an edge make every control this direction's own, which answers the owner's point about button styles. The marks are bolder in two lightness steps. The census puts the field guide on the main page, and the merge rule is its own. What is still a tidy grey page: the seven pages with no room. What could still pass for any app: the reader's blue, on the tile, the underline and Send.

**The weakest three frames:**
1. **`before-location`**, the first frame of both sheets: five grey shapes nobody has been told the meaning of, a headline, then about 500 px of nothing above Continue. None of the idea's colour.
2. **`finding-position`**, and its twin `no-position`: a 72 px dashed bracket in the corner of an empty page; the two differ by one 16 px dashed dot. A wireframe's level of finish.
3. **`name-open`**: the mark's one home at full size shows the plainest marking, a 112 px blue rounded square with a white square in it. It reads as a stop button (last time, a pause sign).

## Contradictions with the designer's revised notes

- "In the room of 200, 2 members share a whole mark" and "116 share a shape": I count **4** (two pairs) and **166**, by the model and again from the drawn marks.
- "200 % zoom was not tried again": tried here; it holds but for the moved card.

Everything else in the notes agrees with my numbers.

## What I could not check

Pressed looks and motion. Whether a card closes by itself. How a real list behaves when a card takes its space while a person reads older messages. Text scaling as a phone does it (web zoom scales spacing too and is harsher). A phone or an emulator. The other directions, which I did not open.

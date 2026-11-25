**Verdict: build it after small corrections, listed at the end.** Corrections 1 and 2 change what the rule does: one condition in "back", one comparison in the second pass. The lead approves them before the builder starts. The rest are fixes to tests and text. Every finding of check 3 is fixed, two of them only in part. The fourth version adds two defects of its own. The worse one (finding 1) undoes the owner's no-draw rule for exact halves as soon as the far half walks on. It also brings back, at the 50 m link distance, the wobble that check 3 closed at 1 km.

# Fourth review of "A room no wider than 1 km: design" (fourth version)

Written by a review agent the lead started (Opus 5.5), 2026-11-15, on `docs/plans/room-width-design.md`, fourth version. This is a narrow check: what the fourth version introduces, and which of check 3's findings (`docs/plans/room-width-design-review-3.md`) it fails to fix. I formed my own view of the fourth version before rereading check 3. Paths below are relative to `C:\Users\leofo\IdeaProjects\proximity-chat` unless they start with a drive. Nothing was run. Of git I used only `log`, `diff`, `show` and `grep`. Each claim is marked **[read]** (a line of code or a doc says it) or **[reasoned]** (worked by hand through the design's section 2, which is not built). Recommendations marked "the reviewer's" are mine.

**`main` has moved since the design:** from `4fbbc68` to `500295f`, and the only file changed is `docs/DECISIONS.md` [read]. Its line 150 records the owner's choice of 2026-11-15: "The side with more than half the open apps keeps the room" (the design's choice 1). It also says the owner was told: "when nobody of the room stands between two exactly equal halves, the same draw nobody can choose picks, as for any even split". So every "(owner's queue)" in the design is now the owner's (lines 19, 100, 134, 240, 662, 681-696). The bracketed "*the other choice*" in the TEAM-BRIEF text (line 349) should go.

## Findings, costliest first

### 1. People put out together who step out of the gathering count as "back" with each other. That undoes the no-draw, and the room can switch between its halves for as long as one half wobbles across 50 m (new)

**What the design says.** Section 2.2 C (line 135): "A held member is back when they end as a kept member of a part of their own room." Section 2.2 A (line 108): "the users out for width are the held members whose free-run group holds no other member of their room." A part is a room's members in one free-run group (line 112). Nothing requires a part to hold anyone who is not held.

**What follows.** Take two or more people put out together who stand together. Once they are no longer in the room's gathering, they form a part of their own room with no conflict inside it. So they are back: their hold is cleared and they are counted again. A pair within 50 m of each other is a step-1 group of its own, and the free run never merges two step-1 groups: step 2 places only users left unplaced (`packages/shared/src/groups.ts:101-119`, `:257-289`) [read]. So this happens as soon as the far half is more than 50 m from the last person who chains it into the gathering.

**Layout: the design's own step test "The limit decides, not the draw" (line 509), one step further** [reasoned]. Limit 120, margin 15, link distance 50. Room R: w0 and w3 awake, s35 and s80 with the app closed, e126 and e129 awake. The seed puts the room's keeper in the east pair.

- **t0.** Everyone is one chain, 129 m wide. Rule C puts out e129, then e126. That is 2 of the 4 open apps, so the second pass does not run. The west pair keeps R. The east pair is held for width, bound for a new room. All as the design says.
- **t0 + 5 s.** The east pair reports 6 m farther out, at 132 and 135. e132 is now 52 m from s80, so the free run makes two step-1 groups, 80 m and 3 m wide. No group is wider than the take width, so section 2.2 A gives the answer. The east pair's group holds another member of R, so neither of them is out for width. R's counted members are the four awake, and each group holds two of them. `evenSplitKeepers` finds two halves of two (`packages/shared/src/room-step.ts:394-402`) [read], and under this seed the east pair claims R. The west pair and both closed phones get a hold for a new room from t0 + 5. The east pair's destination is their own room, so `applyDestinations` writes no hold for them (`room-step.ts:608-610`) [read].
- **t0 + 10.** e129 reads 49 m from s80 again, so everyone is one chain. Nobody is held for width (the west pair's hold is an ordinary one), so rule C goes by totals and puts the east pair out again. The west pair claims R and its hold is dropped.
- **After that.** The same happens at every reading that crosses the 50 m link. Under this seed, nobody's hold completes while the east pair stands at that seam. R stays 129 to 135 m wide against a limit of 120 (at the starting values, over 1 km), and the pair that keeps the room changes with each report. Under the other seed, the west pair keeps R either way and the east pair leaves on time.

**What it breaks.**

- **The owner's no-draw rule of 2026-11-15.** It holds only while the far half stays chained into the gathering for a whole minute. In the street the owner decided on, the ends "drift to 1,050 m apart". If the east pair drifts 50 m more, the draw decides after all.
- **Two promises.** Section 1, sentence 3: "Someone once picked stays picked until they are back…". Section 9: "Nobody else arriving or moving shifts it onto another person". Here the west pair, who did not move, loses the room.
- **The bound** in section 2.4 and section 9's first bullet. The room stays over the limit for as long as the wobble lasts. This is the seam check 1 found, in a new place. Check 3's finding 1 closed it for one person straddling 1 km, not for a group straddling the link distance.
- **Section 2.4, point 2** says "a person put out who then walks … into another gathering, is still held for width". That is not true of two people who walk there together.
- **With unequal sides it costs only time.** The side put out is back, is counted, loses the claim to the majority, and starts an ordinary minute from then.

**Why it is new.** In the third version the flag carried on as long as the hold did ("put out now, or the hold carried on had it", check 3, finding 4). A pair still held was left out of the count, so their group could claim nothing. The fourth version makes the flag this calculation's list, and defines "back" without asking who else is in the part.

**Cure (the reviewer's).** A held member is back only as a kept member of a part that also holds a member of their room who is not held. In section 2.2 A, "the held members whose free-run group holds no member of their room who is not held". **Cost:** if every member of the room who is not held leaves or times out within that minute, the held members leave too and begin a new room instead of keeping the old one. **Test:** add to the step's "The limit decides, not the draw", and to W5, an east pair that reports 6 m farther at the next calculation. Under both seeds, the west pair keeps R and the east pair leaves one hold after t0. Without the new condition, the test fails under the east seed.

### 2. The second pass also runs when there are three or more sides, and then gives the room to one of the farthest out, sometimes to a side with fewer open apps (new)

**What the design says.** Line 134: "If more than half of the room's counted members are among the people the first pass puts out of a part, the part is worked again … those the first pass kept go before those it put out. Its answer is the answer." The owner's words (DECISIONS line 150) are "the side with more than half the open apps keeps it". The trigger adds up everyone the first pass put out, whatever side they stand on, and nothing checks the answer.

**Layout** [reasoned]. Starting values. One gathering along an east–west street, chained by people with no room 40 m apart from 0 to 2,100. Room R: X awake at 0; Y1 awake at 1,050 and Y2 with the app closed at 1,053; Z awake at 2,100. Each of the three sides has one open app.

- **Totals.** X 4,203, Y1 2,103, Y2 2,103, Z 4,197.
- **First pass.** X goes, then Z; Y1 and Y2 are kept. That is the owner's rule of 2026-11-14: the farthest out are put out.
- **Second pass.** X and Z are 2 of R's 3 counted members, more than half, so the second pass runs. Y1 and Y2 were kept by the first pass, so they go first: each conflicts with X and with Z. Then X and Z conflict, and X goes, having the larger total. Z is left staying alone, is not put out, and is still counted.
- **Claim.** Leaving out those put out for width, R's only counted member is Z, so Z's group claims R. The room goes to the person at the far east end, whom the first rule put out. It is taken from the people in the middle, whom no rule of the owner's puts out. No side holds more than half the open apps, so the owner's rule of 2026-11-15 never called for this.
- **In two dimensions, the side with the most open apps can lose.** Put two awake members at the centre, and one awake member 1,050 m away in each of four directions. Each pair of outer members is at least 1,485 m apart. The first pass keeps the centre (2 of 6 open apps). The second pass puts out the centre, then three of the four outer members, and the room goes to one person with one open app.

**How rare.** It needs a gathering over 2 km long with the room in three clusters: a parade or a long festival street, not the hackathon. None of the design's walks has three sides, which is why section 8's "argued, not proved" (line 643) did not reach it.

**Cure (the reviewer's).** Take the second pass's answer only if its kept members, together with anyone left staying alone, hold more than half of the room's counted members. Otherwise the first pass's answer stands. That is one comparison. Every layout of section 3.3 and both choice-1 tests come out as they do now: the three at 1,050 hold 3 of 4, and the one awake member who walks off holds 1 of 1. **Test:** the three-sides layout above, in `width.test.ts`. Expected put out: X and Z. Without the comparison: Y1, Y2 and X.

**A question for the builder either way.** Does "those the first pass kept" include the person left staying alone? With X, Y and Z each alone and awake, Y is left staying alone after the first pass. If Y counts as kept, the second pass puts Y out and gives the room to an end. If not, the second pass gives the first pass's answer. Say which. The reviewer's answer: Y does not count, and the comparison above makes the question moot.

### 3. Three tests are wrong or cannot fail (new)

**(a) "The held are left out of it" (line 488) passes with its rule removed.** Layout: A awake and ten closed phones at 0, three awake at 1,050 to 1,054, the three held. With the held counted, 3 of 4 are put out, so the second pass runs. But the second pass keeps "held" as its first key, so the three held go first again. After that no conflict is left, and A and the ten stay. Put out: the three, either way. So the design's "taken out" result ("the second pass puts out A and the ten") is wrong.

The rule only matters when someone who is not held is put out beside the held. **Fix:** add a fourth awake member, E4, at 1,052, not held.

- With the held left out: E4 is 1 of 2 counted, the second pass does not run, and the three and E4 are put out.
- With the held counted: 4 of 5, the second pass runs. The three go first (held), then A and the ten (before E4). E4 is left staying alone, and the three are taken back within 900 m of E4. The east side keeps the room.

That difference is the designer's choice that a side put out stays put out: a member who walks over to a side already put out is put out too, even when that side then holds most of the open apps. The lead should see that it is a choice.

**(b) Case 30c's expected groups (line 462) are wrong under the design's own pair order.** In the second run, pairs of two people who are not kept members are tried before mixed pairs (lines 147-150).

- The 23 strangers from 40 to 920 link among themselves first, into one company 880 m wide.
- Their 40 m pair with A then asks to join that company with A and A2's, and is refused, because the stranger at 920 is 920 m from A.
- So A and A2 are a group of two, and the strangers are a group of 23.
- B is refused by the strangers' group (961 m from the one at 40) and joins C, D and E at the 100 m pass.

The design says "A, A2 and the strangers up to 880 are a group". A builder held to that line would change the pair order to make it pass, which breaks cases 22(c) and 36. Correct the expected result. B's half of it, which is what the case is about, is right.

**(c) The step's "Never too wide among those staying" (line 514) fails in the design's own tests.** It reads: "each room's members who are not out for width are within the limit of each other". In "Walked out of reach" (line 505), at t0 + 30 the users at 0 and 24 are 2 km south and are not out for width; one pair is on an ordinary hold. Every walk-away in any step test breaks the assertion. **Fix:** "each room's members with no hold".

### 4. What the owner was told about a tie between two halves is true only on a straight line

Section 9 (line 692) says: "When nobody of the room stands between the two halves, and the halves have as many people each, neither half is farther: the distances come out equal. Something else must pick, and it is built to be the same draw nobody can choose that settles any even split." The owner's record (DECISIONS line 150) repeats this, as told to the owner.

- **The halves are equal only on a line.** Section 3.4's four friends at 0, 3, 1,050 and 1,054 tie because they stand in one line [reasoned; agrees with check 3]. Put the west pair side by side across the street instead: a at (0, 0), b 3 m north of a, c 1,050 m east of a, d 1,054 m east of a.
  - Totals: 2,107, 2,107.009, 2,104.004 and 2,112.004.
  - d goes first. Then a or b goes (equal to the metre, so the score picks), then the other of them by total (2,107 against c's 2,104).
  - The east pair keeps the room under every seed.
  - With the west pair standing one behind the other, it is a draw.
  - Real phones never stand on one line, so which half goes depends on how each half stands, to the metre, and the draw almost never applies.
- **It is not the same draw.** Rule C compares the scores of the two people still tied (line 227). An even split keeps the half holding the lowest score of all counted members (`packages/shared/src/even-split.ts:47-66`) [read]. Take the four friends on a line, with scores from lowest to highest a, c, d, b. The even split would keep the west pair, because a's score is lowest. Rule C compares b and c, puts b out, and keeps the east pair.
- **Cost.** To people, none new: neither outcome can be chosen by someone standing there, and the owner already accepted that a made-up position can steer which half goes (line 149). To the record: it says something untrue.
- **Fix.** Correct section 9's paragraph, and put one line on the owner's queue (the reviewer's wording): "On a straight line the two halves come out equal and a draw picks; anywhere else, how each half stands decides."

### 5. Sentence 4 and section 9 still say a newcomer never changes who is on their way out

- **Section 9 contradicts itself.** Line 667 opens with "Taking someone in never makes a room too wide and never changes who is already on their way out", then names way 4, which does exactly that (check 3, finding 2a). Sentence 4 (line 16) adds "for width"; section 9 does not.
- **"For width" is untrue too: a newcomer can clear someone held for width, through the exception** [reasoned].
  - Room R: p at 0, q at 10, and H, put out earlier and still held, now at 700. Room Z is a line from 745 to 1,590.
  - H is 45 m from Z's west end and 890 m from its east end, so H is linked into Z's group, which can take H.
  - Nothing is wider than the take width, so section 2.2 A applies. H, the only member of R in that gathering, is out for width and on the way to Z.
  - A newcomer reports at 1,605, 15 m past Z's east end and 905 m from H. Z's group can no longer take H.
  - So H is excepted and counted with p and q: H is within 1 km of both, then within 900 m of both, so H is kept and back.
  - H's hold is cleared, H joins p and q at the 800 m pass in the second run, and stays in R.
- **The design's own words** in section 2.2 (line 163), "it cannot change anyone already picked", are untrue.
- **Cost:** only to the text. H keeps a room whose members are all within 900 m. **Fix:** say "a newcomer never puts anyone out for width", and drop "already on their way out".

### 6. Smaller corrections

- **Section 2.4's bound** (line 216) says "one person too far, whose readings stay more than 900 m from someone of their room, is out within 65 s". Someone put out who then stands, in another gathering, within 900 m of a room-mate who is not held is back. Their hold is cleared, and an ordinary minute starts. Say "from someone of their room in the same gathering".
- **The hall test** (line 487). Twenty phones spread evenly from 5 to 40 m put one at 10.53 m, which is 0.53 m from the limit against L at −990. That breaks section 4's rule that every fixture stays 1 m from every threshold. Also, 17 of the phones are past the limit, not 16. Place them by hand.
- **Case 38** (line 472) "first asserts that the round ... has a refusal", but `GroupsResult` does not show a refusal. Say how to detect one: for example, a user left unplaced whom the free run, on the same users, placed. Case 38 also cannot catch the builder confusing a user's place in the sweep with their place in id order, because its ids are numbered in sweep order. Case 13 catches that, as long as case 13 stays.
- **`width.ts` and positions.** `width.ts` holds `farthestPair` and `partedPairs` (lines 303-306), which are handed users with positions. But line 335 says `width.ts` is "never handed a position, so they cannot measure", and line 266 says only `pair-distances.ts` measures. Move those two into a file of their own for the sandbox, or have them build a table with `pairDistances`.
- **The rank by `beganAtMs`** (section 2.1, line 99) is held by no test. Every step test makes its rooms in order, so counter order and age order agree. A step test can hand in a state whose rooms began out of counter order.

## The questions, in the order asked

### 1. Check 3's findings

| Check 3 | Fourth version | My reading |
|---|---|---|
| 1. A phone straddling 1 km keeps a room over it | Conflict at the take width for the held (line 124), and taking back at it (line 132). Sentence 2 (14), section 2.4 (212-220), section 9 (658, 663, 671). Tests 30d (463), the step's "either side" (503), W8 (530) | **Fixed for one person.** Walked by hand: the phone at a true 1,005 m reading 985 and 1,025 is out a minute after its first long reading, and each named test fails without its rule. **Not reached:** a group straddling the link distance (finding 1), and a straddler whose own room is claimed by the group they stand in, who is never held (older list). |
| 2. Promises about newcomers | Ways 4 and 5 (lines 29-30), section 9's three ways from today (667), the rows of section 3.1 (385-386) | **Fixed in substance.** Section 9 still opens with "never changes who is already on their way out" without "for width", and "for width" is itself untrue (finding 5). |
| 3. No draw | Written as the owner's (186, 421, 665); the three docs (347-357); whole metres and the score (226-227) | **Fixed as asked.** The doc lines are where the design says they are. The tie is fixed only on a line, and section 9 tells the owner it is a draw in general (finding 4). The closed-phone question went to the owner, who has chosen (DECISIONS line 150); the design still calls it open in six places. |
| 4. Tests | W4 at 40 m (526); 30e and "walked out of reach" (464, 505); 27a (454); 38 (472); 29b, 30c, 34 | **Fixed:** W4, 30e, the step's flag test, 27a and 29b were walked by hand and fail as named. 30c's expected groups are wrong (finding 3b). 38 holds the table but needs a way to see a refusal (finding 6). The one refused test is refused with a reason that holds. |
| 5. Cost | Conflict counts lowered, not recounted (131, 552); both columns of times (562-575); the warning (577, 337); the table's ceiling kept (578) | **Fixed.** The reason for keeping the ceiling holds. |
| 6. Nine left open | Line 615 | **Fixed**, each checked: item 1 (line 132), 2 (131), 3 (147), 4 (113, case 25c), 5 (66, 170, case 32), 6 (141), 7 (38, case 32), 8 (341), 9 (283). |
| 7. Four contradictions | Sections 2.1, 2.3, 2.4, 5 | **Fixed.** |
| 8. Smaller | Sections 1, 2.4, 9 | **Fixed.** The kept start in another gathering is stated, with a reason that holds. |

### 2. The new parts

- **Cleared only within 900 m.**
  - Walked by hand: the straddler at 985 and 1,025 m, who is out on time, and both halves of case 30d.
  - A held member's conflicts at 900 m never cost anyone else. Among those in conflict, the held go first and are taken back last, after everyone who is not held. So a held member who is kept is within 900 m of everyone staying.
  - Fails for a group put out together (finding 1).
- **The out-for-width list carrying nothing between calculations.**
  - Read: the four places a hold is written (`room-step.ts:619`, `:633`, `:645`, `:677`) [read].
  - The flag survives a change of destination, a walk out of reach (case 30e), and a new room beginning.
  - Fails: finding 1.
  - It also loses the flag, harmlessly, when the destination is the user's own room (case 30c; `room-step.ts:608-610`).
- **Totals rounded to the whole metre, with the draw score as the tie-break.** Rounding cannot reorder two totals that differ by 1 m or more. Two totals that are equal in exact arithmetic end up straddling a half metre only by rounding error, about once in 10^12. The only failure is the text told to the owner (finding 4).
- **The second pass.**
  - It never leaves a room wider than the limit: its loop ends with no conflict among those staying, and its taking back keeps both margins [reasoned].
  - It does not switch the room back and forth across calculations by itself. Once a side is held, it goes first in both passes at every later calculation, whatever apps open or close. It switches only through finding 1.
  - It does not agree with the owner's words when there are three or more sides (finding 2). With two sides it agrees in every layout of sections 3.3 and 3.4.
- **`formGroupsWith` and case 38.** Moving everyone to one spot makes any distance taken outside the table 0 m. Each of the four steps that decide by distance (linking, joining, rule C, companies) would then give a different result. The width check uses positions only to pick which pairs to ask first, so it cannot change the result. Case 38 holds, with the two gaps in finding 6.
- **Conflict counts lowered as each person goes.** Whether two people conflict does not depend on who else stays, and who is held is fixed for the calculation. So lowering a count by one per person put out gives the same counts as recounting. The second pass starts from the first counts. The "Counted once" test tells the two apart: about 60,000 table reads against 2 million. No failure found.
- **The slow-calculation warning.**
  - `Logger` has `warn` (`apps/server/src/log.ts:30`), and none of `durationMs`, `budgetMs` or `users` is a field name the logger drops (`packages/shared/src/protocol/privacy.ts:14-23`) [read].
  - It times `advanceRooms` only, not the view or the sends after it. That is what the budget is about.
  - The clock is `Date.now()` (`apps/server/src/clock.ts`), so a jump of the wall clock during a calculation can write one false warning; harmless.
  - As the design says, no test covers the call.

### 3. The promises, and the five ways

Section 1's five sentences:

1. Holds in every layout I tried, merges and excepted members included.
2. Its "in the same gathering" is untrue for excepted members chained into one part from different gatherings (older list). Its "back in a gathering with their room" lets a group put out together count as their own room (finding 1).
3. Untrue with three or more sides (finding 2), and in "stays picked" (finding 1).
4. Untrue in "never changes who is already on their way out for width" (finding 5).
5. Holds.

Section 9:

- The first bullet fails while a half wobbles at the link distance (finding 1).
- "the others are picked instead, so the room stays with most of the people reading it" fails with three or more sides (finding 2).
- "Nobody else arriving or moving shifts it onto another person", and the bullet on exact halves, fail (finding 1, and the sixth way in the older list).
- "never changes who is already on their way out" (finding 5).
- The tie paragraph (finding 4).

**The five ways a newcomer can cost a member their room:** each is real as described. I walked ways 4 and 5 through section 2.2 E again. One is missing from the list: the older sixth way below. Finding 5's newcomer clears a hold rather than costing anyone a room.

### 4. The tests

- Every new or changed test I walked by hand fails with the rule it names removed, except "The held are left out of it" (finding 3a).
- Wrong expected result: case 30c (3b). Wrong assertion: "Never too wide among those staying" (3c).
- Held by no test: finding 1's layout, three or more sides, the person left staying alone under the second pass (section 3.3's last row), and the rank built from `beganAtMs`.

### 5. What a builder would still have to decide

1. Whether the person left staying alone counts as kept for the second pass, and whether "put out" is counted after the taking back (finding 2).
2. How case 38 detects a refusal (finding 6).
3. Where `farthestPair` and `partedPairs` take their distances from (finding 6).
4. Where the hall test's phones stand (finding 6).
5. Case 30c, "The held are left out of it" and "Never too wide among those staying", as corrected (finding 3).

And, until the lead decides, the two rule changes of findings 1 and 2.

## Confirmed by reading the code

- `main` has changed only `docs/DECISIONS.md` since the design's `4fbbc68`; its line 150 records choice 1.
- `applyDestinations` writes no hold when the destination is the user's own room (`room-step.ts:608-610`). A hold keeps its start only for the same destination, and every "new room" counts as the same destination (`:265-270`, `:611-616`).
- An even split needs exactly two groups, each holding exactly half of the counted members and at least two of them (`room-step.ts:394-402`). The keeper is the counted member with the lowest score (`even-split.ts:47-66`).
- The free run never merges two step-1 groups: step 2 places only those left unplaced (`groups.ts:101-119`, `:257-289`).
- `claimFor` ranks rooms by `beganAtMs`, then by counter (`room-step.ts:449-453`).
- `recalculate` runs `advanceRooms` without yielding, and logs only counts, at debug level (`apps/server/src/handlers/rooms.ts:79-124`). `Logger.warn` exists, and the warning's field names are not dropped.
- The doc lines named in section 2.8 are where it says: `docs/TEAM-BRIEF.md:20`, `:21`, `:23`; spec 002 `:43` and `:164-172`; `docs/zones/rooms.md:150`.

## What reading alone cannot show

- Every walk above was worked by hand through the design's text, which is not built.
- How often the far half of a room the limit parts stands within one reading's swing of 50 m from the last person who chains it in. Only the first trial on phones will show it.
- The times; unchanged from check 3's list.

## Corrections, in order

1. Finding 1: in sections 2.2 A and C, count a held member as back only alongside a member of their room who is not held. Add the step test and W5 with the east pair 6 m farther. (For the lead.)
2. Finding 2: take the second pass's answer only if it keeps more than half of the counted members. Add the three-sides test. Say whether the person left staying alone counts as kept. (For the lead.)
3. Fix the three tests of finding 3.
4. Correct section 9's tie paragraph and put its line on the owner's queue (finding 4). Mark choice 1 as the owner's, 2026-11-15, everywhere the design says "owner's queue", and drop the bracket in the TEAM-BRIEF text.
5. Fix sentence 4, section 9 and section 2.2's last bullet as in finding 5.
6. The smaller corrections of finding 6.

## Older defects, noticed in passing

- **A sixth way a newcomer can cost a member their room** (the mirror of finding 1). A room parts by walking into two halves of two open apps each, in two gatherings. The draw gives it to the west half, and the east half is on an ordinary hold. Newcomers then stand between the halves, each within 50 m of the next, and make one gathering. Nobody is held for width, so rule C goes by totals. If the west half is the farther, it is put out and the east half keeps the room. Section 1 says its list of five is complete. Option for the lead: let rule C's first key be "held for any destination other than their own room", so whoever is already on their way out goes first.
- **A straddler who is never held.** A member put out of one part whose destination is still their own room, through another part (case 30c), gets no hold (`room-step.ts:608-610`). So at the next calculation they are judged at 1 km again, not 900 m. Where they decide which group holds the majority, each reading either side of 1 km moves the room between the groups. Rare: it needs the room split across two gatherings with that member between them.
- **Leaving those out for width out of the count can hand a room to a minority.** The room is kept by a group that holds a majority only of the members not put out. Example: three awake members on the far side of one gathering are put out, one awake member stands on the near side, and two awake members are in another gathering. The two claim the room as 2 of 3. The side put out held 3 of 6, and with no limit, nobody would have claimed the room.
- **Sentence 2's "in the same gathering".** Two excepted members can join one part from two different gatherings (line 113, "such pairs chain") while more than 1 km from each other, and then one of them is put out.

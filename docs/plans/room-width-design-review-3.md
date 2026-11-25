**Verdict: build it after small corrections, listed below. One of them needs the lead's choice before the builder starts (correction 1), and two things go on the owner's queue without blocking the build (corrections 2 and 3).** The frame holds: by my reading no group comes out wider than the limit, a room's kept members always join, a newcomer is taken only within 900 m of everyone staying, and the claim, the tag and the holds fit the code as section 2.3 and 2.4 say. What is wrong is mostly what the design promises, not what it computes.

# Third review of "A room no wider than 1 km: design" (third version)

Written by a review agent the lead started (Opus 5.5), 2026-11-15, on `docs/plans/room-width-design.md`, its third version dated 2026-11-14. Paths below are relative to `C:\Users\leofo\IdeaProjects\proximity-chat` unless they start with a drive. Nothing was run; of git only `log`, `diff`, `show` and `grep`. Each statement is marked **[read]** (a line of code or a doc says it) or **[reasoned]** (worked by hand through the design's section 2, which is not built).

**What this rests on.** Read whole: the design; `docs/DECISIONS.md`; `docs/specs/001-room-clustering.md`, `002-core-loop.md`; `docs/zones/rooms.md`, `shared.md`, `sandbox.md`; `packages/shared/src/groups.ts`, `room-step.ts`, `even-split.ts`, `eligibility.ts`, `position.ts`, `user-order.ts`; `apps/server/src/rooms/roomStore.ts`, `apps/server/src/handlers/rooms.ts`, `apps/server/src/clock.ts`, `scripts/room-step.probe.ts`. Read in part: `groups.test.ts` (every fixture), `room-step.test.ts` (its spots and rows), `apps/server/src/config.ts`, the scene tests' spots, `apps/sandbox/src/main.ts`, `parameter-form.ts`, `group-look.ts`, `docs/TEAM-BRIEF.md`. The two earlier reviews were read after I had formed my own view.

**`main` has moved since the design** (`727c91f` then, `45bdcd9` now). `git diff --stat 727c91f HEAD` over `packages/shared`, `apps/server/src`, `apps/sandbox`, the probe, specs 001 and 002, `docs/zones/shared.md`, `sandbox.md` and `docs/TEAM-BRIEF.md` is empty; `docs/zones/rooms.md` gained six lines about the phone's message log, which the design does not touch [read]. `docs/DECISIONS.md` gained the owner's no-draw decision of 2026-11-15 (line 149) [read].

## Findings, costliest first

### 1. A phone whose readings straddle 1 km keeps a room wider than 1 km for good (question 2)

**What the design says.** Section 2.4: "one pair that stays too far apart is ended within 65 s" and "The room as a whole is too wide for longer than that only while the people who are too far apart keep changing." Section 9, first bullet: "A room is never more than 1 km across. The one exception is the minute or so in which someone who has gone too far is on their way out." Section 4, "Must not happen": "One pair too far apart for longer than a hold and a tick."

**Why it fails.** A hold for width is cleared at the first calculation at which the person is within 1 km of everyone staying: they then have no conflict, stay with the kept members, their destination is their own room, and `applyDestinations` writes no hold for a user whose destination is the room they are in (`room-step.ts:608-610`) [read]. The margin works only on the way in. So one short reading clears the clock, and the next long one starts it again with no first key, since nobody is held any more.

**Layout** [reasoned]. Starting values. Room R: A at 0, m at 480, B at a true 1,005 m east, all apps open, nobody else near. B's phone reads 1,025 and 985 by turns, one report each 30 s.

- t = 0, B reads 1,025. The free run joins all three at the pass of 800 (A–m 480, m–B 545): one group 1,025 m wide, so the second run is made. Conflict A–B. Totals: A 1,505, B 1,570. B is put out and held for width from 0.
- t = 30, B reads 985. The group is 985 m wide: the second run is made, but there is no conflict. B is kept, the group claims R (B is left out of the count by the hold carried in; A and m are two of two), B's destination is R, and B's hold is gone.
- t = 60, B reads 1,025. B is not held, so the first key does not apply; the totals name B again; a new hold starts at 60.
- And so on. B never completes a hold. R is truly 1,005 m wide for as long as B stands there, and the server reads it over 1 km half the time.
- With random swings of ±25 m in place of strict turns, B is put out once two or three long readings come in a row: some minutes, not 65 s. A phone at a steady 1,005 m is out at 60 s, so the phone that wobbles more escapes the limit for longer.

This is review 1's finding 2, last paragraph (the hold starting again at a seam), arriving by another path: the third version keeps the start across a change of destination, but not across a short return.

**Cure: the lead's choice, and the text follows it.** Two that need no clock per room:

- (a) For someone already held for width, count a conflict at the take width: they are cleared only when within 900 m of everyone staying. It mirrors the margin on the way out and is one comparison. Its cost: one long reading starts a minute that only coming within 900 m stops, so a person truly at 995 m whose readings swing is put out. That is the cost the owner accepted ("a phone whose position jitters at the edge can be put out", `docs/DECISIONS.md` line 133).
- (b) Accept it, and correct section 2.4's two sentences, section 9's first bullet and the "Must not happen" line to say that a phone whose readings straddle 1 km can keep a room just over 1 km for minutes.

My recommendation (the reviewer's): (a), with sentence 2 of section 1 rewritten to match, and one step test in which the far member's readings take turns either side of the limit. Either way, sentence 2 and section 9 must say the same thing as the rule.

### 2. Section 9's promise about newcomers is untrue, and section 1 leaves out a new way a newcomer costs a member their room (question 3)

Section 9 tells the owner: "Taking someone in never makes a room too wide and never changes who is on their way out. Two things a newcomer can still do, exactly as today…". Sentence 4 of section 1 says the same of "who is already on their way out".

**(a) The design's own walk breaks it.** Section 3.1's last row: where two rooms meet through the widening search or a third person, "the newcomer is taken first and the merge is off: the younger room's holds are cleared". The younger room's people were on their way out (held for the older room) and are not any more. The row is marked "Holds".

**(b) A member who stood still loses their room to a newcomer, by a way that is new, not today's** [reasoned; the claim and the 2a step read]. Starting values.

- Room R, the older: A, app open, at −80 m on an east–west line; s, A's room-mate, app closed ten minutes ago, 2 km north. Room Q, the younger: 21 members, apps open, a line 40 m apart from 0 to 800.
- A walks up and stands at −80. The free run joins A to Q's group at the pass of 100 (80 m to Q's member at 0). That group is 880 m wide, inside the take width, so today's result is the answer. The group may claim R (A is one of one counted, `sharesOf`, `claimFor`) and Q; R is older, so it claims R. Q's 21 are held for R, tagged, and will merge in a minute.
- 20 s later n, with no room, arrives at 830, 30 m beyond Q's east end, 910 m from A.
- The free run is one group 910 m wide, so the second run is made. A is the only member of R in it and the group cannot take A (910 m from n), so section 2.2 B's exception is tried; but A's nearest room-mate, s, is 2 km away, beyond the limit, so its condition fails and A stays a part of one. Q's 21 are one kept company.
- Second run, step 1: n is in a mixed pair with Q's member at 800 and fits Q (830 m from its far end): n joins Q's company. Pass of 100: A asks to join and is refused, 910 m from n, and stays refused to the end.
- Result: Q and n are one group that claims Q; n is in Q at once; Q's holds for R are cleared. A has no destination: held, and out a minute later. R ends.
- **What each is told.** A: `left`, and the page for no room, 80 m from 22 people in a room that cannot take them while n stands there. Q's 21: `members`, n arrived, and no merge. n: `entered`.
- Today's code: one group of 23 claims R; Q merges into R; n joins R; A keeps R. Under the design without n: the same.

Section 2.2 accepts this case ("A newcomer linked in step 1 is asked before a member of another room who joins the same group at a later pass", design line 126). But section 1's list of what sentence 4 does not promise names only today's three ways, and section 9 says a newcomer can do only two things "exactly as today". Section 3.1's last row says "no member loses anything"; here one does, because the older room is held in the group by one member who joined through the widening search.

**(c) Section 9 lists two of today's three ways;** it leaves out section 1's second (a group of newcomers nearer to a lone member than their own room-mates takes that member).

**Cure.** Reword sentence 4 and section 9's bullet to what the rule gives. For example: *a newcomer is taken only within 900 m of everyone staying; taking them never makes anyone too far apart and never changes who is put out for width; but it can call off a merge in its minute, and a newcomer at the far edge of a crowd can cost a member who joined that crowd from up to a few hundred metres off their place, and with it their room.* Add (b) to section 1's list and to section 9's costs. Fix the 3.1 row. This is text only; the rule as built stays.

### 3. The no-draw choice: the design still asks it, and two of its costs were not told (question 4)

**Not yet written in as the owner chose it.** The owner chose on 2026-11-15 (`docs/DECISIONS.md` line 149) [read]. The design, dated 2026-11-14, still treats it as open in five places: section 2.3 ("it goes to the owner with both choices", line 146), section 3.4's column "With the draw instead", section 6 ("if no draw is made (section 9)"), section 7 item 3 ("For the owner: section 9"), and section 9's "One thing to decide". Each should say: no draw, the owner's, 2026-11-15. The mechanism in 2.3 already builds that choice and needs no change [reasoned].

**The docs a builder changes leave the draw standing for this case.** `docs/TEAM-BRIEF.md` line 23 ("When a room parts into two exact halves, one half, drawn at random, keeps it"), spec 002 rule 6c and its "Decided questions", and the even-split invariant in `docs/zones/rooms.md` (line 150) each need the exception, and none is in section 2.8's list for it (that list names only TEAM-BRIEF's "There is no maximum size" and "up to about 1 km") [read]. Spec 002's "Accepted for now" line "four friends who part two and two with one app open a side both lose the room" is no longer true when the limit parts them: the half that stays holds one of one counted member and keeps the room [reasoned]. That is better, and it is not said.

**Cost not told 1: with nobody of the room between the halves, the half that goes is set by rounding.** Rule C's totals count only the room's own members in the part (section 2.2 C). When two halves are held in one group by people who are not their room-mates (another room's people, a street of people with no room), there is no "rest" for "farther from the rest" to measure.

- Layout [reasoned]: R is four friends, apps open, at 0 and 3 and at 1,050 and 1,054 on a line, joined into one group by other people standing between them. Every cross pair is a conflict.
- Totals: 2,107, 2,101, 2,101, 2,109. The one at 1,054 goes, then the one at 0. The two left, at 3 and at 1,050, have totals that are equal by arithmetic on any line (each is 2D + b − a), and differ only in the last bits of two sums. Whichever is a hair larger goes; the taking back then brings back the partner of the one left staying, and the two who went first from the other side stay out. So which pair keeps the room is decided by floating-point rounding, or, if the sums are bitwise equal, by the lower user id.
- It is neither the owner's "the half farther from the rest is put out" nor the draw nobody can choose that it replaces. The design's claim that the third key "can never decide" (section 2.5) stands in its letter, but its reason, that equal totals "need a layout mirrored to the last bit", is not so: equal totals by arithmetic are common, and then the second key decides by rounding.
- Cure (the lead's choice): when the people about to be compared differ in total by less than some metres, break the tie by the even split's keeper (`evenSplitKeeper`, already handed the seed), not by rounding or the id. Tell the owner either way that their rule needs a "rest" to measure from.

**Cost not told 2: pocketed phones decide who is put out, against "people with the app closed do not count when a room divides".** That stand-in stays for the hackathon (`docs/DECISIONS.md` line 105) [read]. Rule C sums distances to every member, app open or closed.

- Layout [reasoned]: R is one awake member and ten pocketed phones within 30 m of each other at 0, and three awake members at 1,050, joined into one group by people between. Each easterner's total is about 11.5 km; each westerner's about 3.2 km. The three awake easterners are put out; the room stays with one open app and ten pockets.
- Had the two sides simply been apart (two groups), the claim counts open apps only: the east holds three of four and keeps the room.
- So where a chain of strangers links the two sides decides whether the majority of open apps keeps the room or the side with more phones in pockets does. The owner was told "farther, added up, from everyone else in the room" (section 9), which does not say this. Section 2.5 dropped "app closed first" for good reasons (review 2, finding 2); the cost belongs on the owner's queue in one sentence.

### 4. One server case passes without the rule it names, and three promises are held by no test (question 5)

I walked each case of section 4 with its named rule removed [reasoned]. All fail as the design says, except one:

- **W4 passes with the company taken out.** A and B at 0, C 95 m west, D 60 m east. C and D are both found at the pass of 100 (95 m and 60 m, both over the link distance of 50). The joining step takes "those in a room first" (section 2.2 E), so C joins before D whether or not C's company is tested, and D is refused either way. "D, whose user id sorts before C's" changes nothing under that order. **Cure:** put D 40 m east, within the link distance, so that D is asked in step 1, a pass before C, as case 20 does (C–D 135 m, over the take width of 105).

Held by no test:

- **The flag carried with a hold for width** ("put out now, or the hold carried on had it", section 2.4 point 2), and with it the second half of 2.3's leaving out of the count. In every step test the put-out member stays linked to the room, so "put out now" sets the flag at every calculation and the carried half is never needed. Review 2 listed exactly this ("a hold for width that carries on when the member is next left unplaced by the free run instead of put out"); the third version does not answer it. **Add:** the member is put out, then walks 2 km off (the free run leaves them unplaced) after their destination had been a new room; they leave one hold after first being put out, and while away are not counted.
- **The order of kept–kept pairs by room number** ("the oldest room is offered every neighbour before a younger room is offered any", 2.2 E). Cases 27 and W3 and the step's "two rooms and one person between" hold the order of mixed pairs only. **Add:** three rooms in a row, X older than Y older than Z, where X with Y fits and Y with Z fits but not all three; X and Y become one and Z stays; with the ages turned round, Y and Z.
- **"Measured at most once"** (section 5) is checked only by the probe, which is not in the gate. A rule C or a company test that bypassed the table would pass every test. A test that counts the measurements of one `formGroups` over a few hundred users would hold it; the design gives `measured` to `PairDistances` "for the probe and the tests" but not a way for a test to reach the table `formGroups` makes, which the builder has to add (a handed-in table, or a count in the result).

Smaller gaps, worth a line each: "in a room before in none" for pairs of two people who are not kept members (29a holds only the mixed pairs); a member put out of one part whose destination is their own room through another part (2.3); a member put out who crosses `merged` through another part of their room (2.3); and sentence 1 in the warm rounds of case 34, which asserts only the limit, not that everyone who is not a kept member is within the take width of their whole group.

### 5. Rule C's recount can be cubed; the cost table is plausible and unmeasured; above 3,000 there is a cliff (question 6)

- **Rule C as worded invites a cubic loop** [reasoned]. "More conflicts with those still staying, counted again after each person is put out" (line 102), done as written, recounts every pair after each removal: k² for each of up to k removals. For one part of 2,000 that puts out a few hundred people (a big room stretched by a parade, or one bad tick) that is hundreds of millions of reads, seconds. Section 5's "14 M is the most for any 2,000 in one part" holds only if each removal lowers the counts of the removed person's partners (k each). **Say so in 2.2 C and 2.8.**
- **Is the worst row the worst?** With incremental counts, I could not build a worse layout than "everyone alone" (about 26 M asks, 2 M measured) [reasoned]. Mixtures (half alone, half one stretched part) come out at the same order. The company tests are bounded by about n² reads in all, because each pair of people is tested in at most one accepted join and at most one refusal, given the memory carried to what each company grows into [reasoned]. So by the design's own numbers the worst is about 105 ms, inside its 250 ms.
- **The numbers under it are guesses.** 13 ns a measurement is read off `docs/zones/shared.md` line 18 ("a sixth of a second at 5,000 users"), which gives no figure per measurement and is itself unmeasured [read]; it fits one pass of 12.5 M pairs. `distanceM` makes two sines, two cosines, a square root and an arcsine (`position.ts:42-52`) [read], which on V8 I would expect nearer 30 to 50 ns than 13 [reasoned; not measured]. If so, today's own worst at 2,000 is about half a second, and the design's worst with the table about 150 to 200 ms: still inside, by less. Only the probe settles it.
- **Above 3,000 users** every ask measures again: about 58 M at 3,001, against about 4.5 M measured and 58 M table reads at 3,000. One more user roughly triples the time (about 0.23 s to 0.76 s at the design's 13 ns; 2 to 3 s at 40 ns). The server then does what it does today: `recalculate` runs to its end inside the tick's task without yielding (`apps/server/src/handlers/rooms.ts:79-124`, `apps/server/src/clock.ts:79-93`) [read], every report and message waits, and nothing sheds load. Above about 5,000 users at 40 ns a calculation outlasts the 5 s tick and the server is calculating nearly all the time. **Nothing would show it:** the tick logs counts only, at debug level (`rooms.ts:118-123`) [read]. Cures for the lead: log a calculation over the budget as a warning, and raise the ceiling or drop it (36 MB at 3,000, 100 MB at 5,000) rather than fall off it.

### 6. What a builder would have to decide that the design leaves open (question 7)

1. **The taking back** (2.2 C): is "everyone staying" checked including those already taken back in the same pass? If not, two people taken back can conflict with each other, and the kept members are no longer within the limit. Say "those staying, including anyone taken back before them".
2. **Rule C's recount** (finding 5): incremental.
3. **How a person who is not a kept member is ordered.** Section 2.2 B says a part of one "is treated from here on as a person with no room", and C says the same of those put out; 2.2 E orders "those in a room before those in none", and cases 23a and 29a need a part of one ordered as in a room. For those put out, and for the one left staying, the text does not say. Say: by `roomNumberOf`, whatever their part.
4. **"Their nearest room-mate"** (2.2 B): among which room-mates? A room-mate in another free-run group, unplaced, held or put out? And when that room-mate is a part of one without being excepted, what is "that room-mate's part"?
5. **Ids in `RoomsNow` that are not among `users`.** `state.holds` keeps holds of users that step 6a has just removed (`room-step.ts:716-720` removes them from rooms only) [read], so `heldForWidthIds` can name users who are not eligible. `formGroups` must ignore them, not throw: an impossible state in the step fails every tick from then on (`docs/zones/rooms.md`, "An impossible state in the step throws") [read].
6. **A company made by a link whose set is under `MIN_ROOM_SIZE`.** With the owner's 2 every linked pair is a group, so nothing changes. With 3 or more (the sandbox lets the owner set it), two people who link and do not make a group stay one company for the rest of the calculation, so each can join a group only if both fit it; today they are free of each other. Say whether such a company is undone.
7. **`ROOM_WIDTH_LIMIT` above `REACH_LIMIT`.** The second run re-links kept members only up to the last pass. With the reach below the limit, two kept members further apart than the reach and joined in the free run only through refused people end in two groups, and the room splits with nobody moving. Refuse the setting, or say it.
8. **The sandbox's room numbers** "in the order they first appeared": a group in a new result has no identity of its own. Say how it inherits a number (by its lowest founding member, as its colour does in `apps/sandbox/src/group-look.ts`, or by most members), or the cut the owner watches can jump when a dot is dragged.
9. **The pair table's index and sentinel.** The free run orders users by id and the second run by the sweep; the table needs one index for both, and a value meaning "not measured yet".

### 7. Where the design rests on something the code does not say (question 1)

None that changes the design's result. Four small ones:

- **"The one other place that writes a hold again"** (design line 164). `applyDestinations` writes a hold in four places: the hold (`room-step.ts:619`), the free user bound for a new room (`:633`), the kept tag (`:645`, a spread, which carries the flag), and the rewrite where a marked group's room begins (`:677`) [read]. The type checker will force the field at `:619`, `:633` and `:677`; the text should name all of them.
- **"Counter order is age order, ties included"** (2.1). `claimFor` ranks by `beganAtMs` first, then the counter (`room-step.ts:449-453`), and `beganAtMs` is the wall clock (`clock.ts:58-60`, `Date.now()`) [read]. They agree unless the clock steps back. Rank the pairs with the same comparison as `claimFor`, so the two cannot disagree.
- **`heldForWidthIds` read from `state.holds`** "after step 6a has removed the timed out" (2.3): rooms are cleaned by 6a, holds are not (finding 6, item 5) [read].
- **The 13 ns** (finding 5): the doc it cites gives no such figure [read].

### 8. Smaller corrections to the text

- **Sentence 3, "the one farther in total from everyone in the room"**: the totals are over the part, the room's members in one free-run group. With room-mates standing elsewhere (a split in progress) the two can differ: A at 0, m at 480, B at 1,005 in one group and six sleepers of the room 4 km east of A in their own group. By the part, B goes; by everyone in the room, A would. Say "from everyone of the room standing with them" [reasoned].
- **Sentence 2 and the kept start.** The flag keeps the start across any change of destination. B, put out at t0, walks back to within 1 km of everyone at t0 + 30 but stands among another room's people, who claim B's group; B moves at t0 + 60, after 30 s of that change, where the owner's hold, and today's code, take a minute. Rare; say it, or keep the start only while the person still has a conflict or is unplaced [reasoned].
- **Sentence 5, "every person of one is within 900 m of every person of the other"**: the test is over kept members; people on their way out are not checked. Say "everyone staying in each".
- **Section 9, "you are put in a room only if you are within 900 m of everyone in it"**: everyone staying in it; someone on their way out can be farther.
- **Section 9's first bullet** also misses a walker who goes far into another group: that is an ordinary hold, not one for width, so "leaving when free" does not apply, and the walker stays a member until their new company is free, up to a second minute (`applyDestinations`, the `freeIds` branch and the `ready` count, `room-step.ts:632-635`, `:654-657`) [read; the wait reasoned].

## The two earlier reviews: what the third version answers wrongly or not at all

| Finding | In the third version | My reading |
|---|---|---|
| Review 1, finding 2, last paragraph: the hold starts again at a seam, so the room stays too wide while noise lasts | The start is kept across a change of destination | **Answered in part.** A short return within 1 km still clears the hold (finding 1 here). |
| Review 1, finding 2: the room can go with the people dropped | The filter of 2.3 | Answered. But rounding decides when no member stands between the halves (finding 3). |
| Review 1, check 6: "People with the app closed … do not count in the claim" | Rule C now counts them in its totals | **Not carried to the owner:** the side with more pockets keeps the room against the majority of open apps (finding 3). |
| Review 2, break 3, its last sentence: say that a newcomer linked in step 1 against a member who joins at a later pass is accepted | Said in 2.2's "What it does not give" | **Answered wrongly in two places:** section 1's list and section 9 do not carry it, and section 9 promises the opposite (finding 2). |
| Review 2, finding 1: "Tell the owner the two ordinary ways still exist" | Section 1 lists three; section 9 two | **Section 9 drops one** (finding 2c). |
| Review 2, finding 3: the bound, "the room is too wide for more than a hold only while the people who are too far apart themselves keep changing" | Adopted as the design's own sentence (2.4) | **Wrong as written:** one pair suffices when one phone's readings straddle the limit (finding 1). Review 2 made the same claim. |
| Review 2, finding 4: "a hold for width that carries on when the member is next left unplaced by the free run instead of put out" has no test | Not added | **Not answered** (finding 4). |
| Review 2, finding 4: the step's third test cannot fail for its second reason | The two newcomers now walk off after the room begins | Answered. |
| Review 2, finding 6: no draw is a decision in disguise; give the owner the other choice | Section 9 gives both | Answered, and the owner has chosen. The design is not updated to the choice (finding 3). |
| Review 2, finding 7: "Rule C. The conflicts are counted again after each person is put out" | Taken word for word | **Answered in a way that invites a cubic loop** (finding 5). |
| Review 2, finding 5: cost over budget | The table, the check corrected | Answered by the design's own numbers; unmeasured, and a cliff above 3,000 (finding 5). |
| Everything else in both reviews | | Answered, as far as I could find by reading: the exception for any step with its condition on the limit, the first key, leaving when free, the order of rule C, the sweep by longitude, the fixture distances, case 37's far line, the margin's honest account, the pocketed phone that holds a room's edge. |

## Confirmed by reading the code

Each of these the design says, and the code says the same [read]:

- `formGroups` runs step 1, then for each pass joining before linking, joins only the nearest founding member, lowest id on a tie (`groups.ts:93-123`, `:257-289`).
- `destinationsOf` calls `formGroups` once, after 6a, with `rooms.roomIdOf` reflecting members still in their rooms (`room-step.ts:507-513`, `:715-723`).
- The four readers of counted members are `liveCounts`, `sharesOf`, `countedSizeOf` and `evenSplitKeepers` (`hasLiveMember`, `countedIds`), and `present` for the tag counts every member (`room-step.ts:331-422`, `:460-475`, `:547`).
- An even split needs two counted members a half and `2 × counted === countedSize` (`:398`), so a half that holds every counted member cannot reach it: the no-draw falls out of the filter with no change to `evenSplitKeepers` [read, then reasoned].
- A hold keeps its start only for the same destination today (`:611-616`); a free user bound for a new room keeps their hold until `MIN_ROOM_SIZE` of their group are free or roomless (`:632-635`, `:654-657`); a room that begins rewrites the group's other holds (`:673-683`).
- The literals of `GroupParameters` that stop compiling are the five the design names: `groups.test.ts:28` and `:469`, `apps/server/src/config.ts:266-286`, `apps/server/src/config.test.ts` around `:54` and `:97`, `apps/sandbox/src/parameter-form.ts:31-38`.
- The fixtures that move are the three the design names. Case 2's gathering is 1,160 m; case 8's pair is on the take width; case 13 is 2 km; case 1's crowd is 841 m across its diagonal, case 11 is 850 m, and every other case in `groups.test.ts` is under 900 m or out of reach. The step's tests use spots 2 and 6 km apart and rows 10 m apart; the server's scenes use spots 3, 5 and 100 km off. I found no other group between 900 m and 1 km.
- The probe's line of 200 at 40 m is 7,960 m, and its header's "so neither claims it" is untrue since the even split's keeper (`scripts/room-step.probe.ts:7-9`).
- The calculation runs without yielding, and the tick logs no duration (`rooms.ts:79-124`).

## What I could not check from reading alone

- Every walk and every expected result above, and in the design's section 4, was worked by hand.
- The time of one `distanceM` and of one table read; whether the worst case is inside 250 ms. Only the probe shows it.
- Whether the floating-point sums of finding 3's layout come out unequal, and which way: only a run.
- That a cold result handed back gives itself (case 35), and that the step settles on wobbling positions: argued, not proved.
- How often real phones' readings straddle a line by enough to matter (finding 1): the first trial on phones.
- Whether a builder's `positionAt` lines sort as the design says at 60° and near the poles: read from the formula, not run.

## The questions, in the order asked

1. **Assumptions the code contradicts:** none that changes the result; four small ones (finding 7).
2. **How it misses the owner's goal as written:** a phone straddling 1 km keeps a room 1,005 m wide for good under strict turns, for minutes under random swings (finding 1). Elsewhere the limit holds among people not under a hold.
3. **The two promises:** section 9's "never changes who is on their way out" is untrue in the design's own 3.1 walk and in a layout where a member who stood still loses their room to a newcomer, a way that is new; section 9's first bullet is untrue under finding 1. Sentence 3's "everyone in the room" and sentence 2's minute are untrue in smaller layouts (finding 8).
4. **No draw:** built as the owner chose, written as still open in five places, missing from the docs list in three; not told: rounding decides when nobody of the room stands between the halves, and pockets decide against open apps (finding 3).
5. **The tests:** all fail with their rule removed but W4; the carried flag, the kept–kept order by room number and "measured once" are held by nothing (finding 4).
6. **Cost:** the worst row is the worst I could build, inside 250 ms by unmeasured numbers, given an incremental rule C; above 3,000 users the server blocks for 0.8 to 3 s a tick, unseen (finding 5).
7. **Left open:** nine items (finding 6).

## Corrections, in the order to make them

1. Choose (a) or (b) of finding 1, and make sentence 2, section 2.4, section 9's first bullet and "Must not happen" say the same; add the straddling step test. (The lead.)
2. Reword sentence 4 and section 9's bullet; add the new way to section 1's list and section 9's costs; fix 3.1's last row; restore the third of today's ways to section 9 (finding 2). Put the new way on the owner's queue as a cost.
3. Write in the owner's no-draw as theirs, 2026-11-15, in the five places; add TEAM-BRIEF line 23, spec 002 rule 6c, its "Decided questions" and "Accepted for now", and `docs/zones/rooms.md` line 150 to 2.8; decide the tie in finding 3 (the lead), and put its two costs on the owner's queue.
4. Move W4's D to 40 m; add the three tests of finding 4.
5. Say in 2.2 C that conflict counts are lowered, not recounted; add the warning log and a decision on the table's ceiling (finding 5).
6. Settle the nine items of finding 6 in the text.
7. The smaller corrections of findings 7 and 8.

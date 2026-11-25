# Second review of "A room no wider than 1 km: design" (second version)

Written by a reviewer the lead started (Fable 5.2), 2026-11-14, on `docs/plans/room-width-design.md` as revised to the owner's answer ("a hard limit: the farthest out are put out") and to the first review, `docs/plans/room-width-design-review.md`. Paths below are relative to `C:\Users\leofo\IdeaProjects\proximity-chat` unless they start with a drive.

**What this rests on.** Read whole: the design, the first review, `CLAUDE.md`, `docs/DECISIONS.md`, `docs/specs/001-room-clustering.md`, `docs/specs/002-core-loop.md` (the merge change's version), `docs/zones/rooms.md`, and `packages/shared/src/groups.ts`, `room-step.ts`, `even-split.ts`, `eligibility.ts`, `position.ts` and `user-order.ts`. Read in part: `packages/shared/src/groups.test.ts` and `room-step.test.ts` (their fixtures), `apps/server/src/testing/roomScene.ts` (its origin), `scripts/room-step.probe.ts` (its header), `apps/mobile/src/wording.ts`, `docs/zones/shared.md`.

**The merge change landed while I read** (`71c9f8f`, "Land t3/preserve-conversations-on-merge"); `main` is at `aff105b`. `git diff d88ec64 main` shows nothing in `room-step.ts`, `even-split.ts` or `groups.ts`, and between the design's `e868c1e` and `d88ec64` the step gained a named constant for the 2 of an even half, two `readonly` types and one `Object.freeze`: no behaviour. So what the design says of the step holds for `main` as it is now [read]. Its header lines ("lands first", "`main` is at `45c2ca9`") are out of date and nothing else is.

Each statement is marked **[read]**, a line of code or a doc says it, or **[reasoned]**, worked by hand through section 2 of the design, which is not built. Nothing was run; of git only `log`, `diff`, `show` and `grep`.

## Verdict

**Revise first.** The frame is right and I would not rethink it: today's calculation run free, a room's people who are together kept as one company, every other coming-together tested against the whole company, then the same steps again. By hand it cures the first review's three layouts, no group comes out wider than the limit, a room's members who are not under a hold are never more than 1 km apart, and the claim, the tag and the holds of the merge change fit it as section 2.3 and 2.4 say. Five things to change before a builder starts:

1. **Sentence 4 does not hold as written.** Three layouts break it (below), and as a sentence told to a person it was never true: today's own rules let a newcomer take a member. Widen the exception of section 2.2 B, keep the person already named when someone else arrives, and say what the sentence really promises.
2. **Rule C puts out people who are not the farthest out.** "App closed first" and "too far from the most others" both rank above distance, so a sleeper in the crowd goes before the awake person 1 km away, and one person at a crowd's edge goes before two people 1 km off. The design's own test asserts the second. The owner's words are "the farthest out".
3. **Several tests pass without the feature, and one expected result is wrong,** because the sweep orders people by latitude first and every fixture line here runs east to west.
4. **"About a minute" is not a bound** in two more ways than the design says, and one small key in rule C bounds it without a clock per room.
5. **The cost is over the design's own budget** in its own table (26 million measurements, about 340 ms against 250), and the lead was told 6 to 14 million.

## What breaks sentence 4

"Someone who arrives never puts a member out and never ends a room." All [reasoned]; the code lines they lean on are [read].

### Break 1. A member standing within the link distance of a crowd that cannot take them

Section 2.2 B's exception covers "a member it joined, by the widening search". A member the free run **linked** in step 1 is not joined by the widening search (spec 001 keeps "join" for step 2a), so by the letter they stay a part of one, and the design's case 25 is the only test: its member stands 300 m from the other room.

- **Layout.** Room R is p at 0, q at 10 and m at 700, who is in it through the widening search. Room Z is a line 40 m apart from 745 to 1,625 (880 m wide). m is 45 m from Z's end.
- **Before anyone arrives.** The free run links m into Z's set, 925 m wide. Z's company refuses m (925 m from its far end). m is alone, tries Z at every pass, and at the pass of 800 is taken back by p and q (690 and 700 m). Nobody is told anything; this repeats at every calculation. (Today m would be moved into Z after a minute.)
- **n arrives at −250,** 250 m from p and 950 m from m. At the pass of 400 n is taken by p and q: m is not of their company, so nothing refuses n. At the pass of 800 m is refused by Z and now by R too (950 m from n).
- **Who ends where.** n is in R at once. m has no room. p and q stay.
- **What each is told.** n: `entered`. p and q: `members`, one arrived; a minute later `members`, one left. m: `left` after the hold, and the page for no room, 45 m from Z's people.
- **With m 300 m from Z** (case 25) the exception applies and n is refused. The difference is 255 m of standing place.

**Smallest cure.** In B.2, drop "by the widening search": a member the free run put, by any step, in a group that holds none of their room-mates and is wider than the take width goes with their nearest room-mate's part. Add one condition, or the cure makes a worse problem: only if they are within the limit of every member of that part; otherwise they stay a part of one. Without the condition a member who walked 1.5 km off into a too-wide crowd is counted back into their old room and starts conflicts there (and under "app closed first" those conflicts put the old room's sleepers out). Say also what happens when the nearest room-mate is themselves excepted (two members of a room of two, each beside a different wide crowd): the parts are merged. Add case 25 again with r at 955, 45 m from room 2's end.

### Break 2. A newcomer changes who is put out

A newcomer who is taken becomes a member at once (`applyDestinations`, the branch for a user with no room [read]) and from the next calculation counts in rule C's third key.

- **Layout.** R is A at 0, B at 1,005 and m at 480, all awake. One pair is too far, A and B. Totals: A 1,485, B 1,530. B is named and held.
- **30 s later n arrives at 529,** 49 m from m. n fits everyone staying (A and m; B is put out and not of the company) and is taken.
- **At the next calculation** the totals are A 2,014 and B 2,006. A is named. B's destination is their own room again, so B's hold is cleared (rule 6e [read]); A gets a minute of their own.
- **Who ends where.** A, who was staying and did not move, is out a minute later. B stays. Had n not come, B would have left 30 s later.
- **What each is told.** A: `left`. B: nothing at all. n: `entered`. m: `members` twice.

A made-up position can do this on purpose, and can do it again every 55 s from the other side so that neither A nor B ever completes a hold and the room stays too wide (finding 3).

**Smallest cure.** Hand the calculation one more set, the users whose hold has `isForWidth` (the step has `state.holds` when it calls `destinationsOf`), and make it rule C's first key: among members with a conflict, one already held for width goes first. Then whoever was named stays named for as long as they are still too far from someone, whatever arrives. It also bounds the time (finding 3).

### Break 3. The last of a room to cross in a merge loses their place to a newcomer

"People in rooms are settled before people without" (section 2.2, "What this gives") is true of kept members only. A member who is alone in their group is "treated as a person with no room", and between two such people the sweep decides.

- **Layout.** X, the older room, reaches from 0 to 860. Two of the younger room Y have crossed by a merge and stand at 870 and 880. The third, y3, follows at 899 with the tag kept on their hold. Everyone fits: 899 m.
- **n arrives at −5,** 885 m from the member at 880 and 904 m from y3, and comes before y3 in the sweep.
- **Who ends where.** Both are linked to X in step 1. n is asked first and taken; y3 is then refused (904 m from n). y3's destination turns to no room, the hold starts again without the tag, and a minute later y3 is out and Y has ended.
- **What each is told.** y3: `left`, and "You are not in a room…", 19 m from the two friends who carried the conversation across. n: `entered`.

It needs a crowd within some metres of the take width, so it is rare, and a person refused beside their friends by an honest newcomer is the same cost. **Smallest cure:** wherever people who are not kept members are ordered (the mixed pairs of a linking, and the joining step), take a person who is in a room before a person in none. It does not cover a newcomer linked in step 1 against a member who joins at a later pass; say that one is accepted.

### And the sentence itself

Today, and unchanged by this design, a newcomer costs a member their room in two ordinary ways [read in `linkIntoGroups` and `claimFor`, then reasoned]:

- **Standing within 50 m of a far-out member.** A member who is in a room through the widening search and has no room-mate within 50 m is linked to the newcomer in step 1, the two are a group of their own, and a minute later the member is in a new room with the newcomer: `entered`, an empty conversation, a new name. Two newcomers, one beside each of two members who share a room from far apart, end that room: each pair is a group holding half of one, and neither claims it.
- **Standing between two rooms 60 m apart.** The newcomer links them, they are one group, and the younger room ends by a merge. Its people keep their conversation and lose their room's age.

A third follows from the limit: where it cuts a crowd into rooms, a far-out member is handed to whichever group's founding member is nearest, as today, and that can be a group of newcomers.

**Smallest change.** Reword the sentence to what section 2.2 gives: *a newcomer the room cannot take changes nothing for its members; one it takes is within 900 m of everyone staying; and nobody is put out for width because someone arrived.* The last clause is true only with the cures of breaks 1 and 2. Tell the owner the two ordinary ways still exist, since "never" will be read as never.

## Findings, costliest first

Finding 1 is the section above.

### 2. Rule C puts out people who are not the farthest out

The owner's sentence is "the farthest out are put out". Rule C's order is app closed, then most conflicts, then farthest in total. The first two keys each overrule distance. All [reasoned] from section 2.2 C.

**"Too far from the most others" before "farthest".** The design's own test, "Most conflicts before farthest": two users at 0 and 2, twenty between 960 and 998, E at 1,005. E is too far from both in the west, so E has two conflicts and they have one each, and E is put out.

- **Who ends where.** E, who stands 7 m from twenty room-mates, has no room, and is taken back only within 900 m of the two in the west. The two people 1 km from everyone else stay.
- **What each is told.** E: `left`, "You are not in a room. A room forms when someone else with the app is near you." The twenty-two: `members`.
- **What a person standing there expects:** the two in the west to go. They are the farthest out by any reading, and they would land softly: they stand together, so they would be a room of two, where E lands in nothing.
- **With made-up positions:** two ids placed together 1,000.5 m from a crowd's edge member, and within 1 km of everyone else, put that member out, then the next one, a minute each. With distance first the two fakes are the ones put out.

**"App closed first".** One awake member far out, and sleepers who are too far from them:

- **Layout.** A hall: F awake at 0 and twenty pocketed phones 5 to 40 m east of F. L, awake, a member, stands 990 m west of F, in the group through the widening search. L is more than 1 km from the sixteen phones beyond 10 m.
- **Who ends where.** All sixteen are put out at one calculation (the loop runs until no conflict is left), each with a hold from that calculation, so they leave together a minute later, not "a minute each" as section 6 says. No awake member is too far from L, so nobody is taken back. The sixteen stand together, so they become a new room. L, F and four phones keep the old one.
- **What each is told.** The sixteen, when they next open the app: a new room, an empty conversation, a new name, with F and four others of their old room standing among them in another room. The two rooms cannot become one while L stays, or for 30 minutes after L closes the app there.
- **With distance first:** L's total is about 21 km and nobody else's is over 1.5 km; L is put out, and reads `left`. One person, the one who walked. And the old room lives: once L is put out, L is not counted, so F's group holds every counted member. Under today's rules the room ends when L walks out of reach (two counted members, L and F, each a half of one, and neither half claims [read: `evenSplitKeepers` and `claimFor`]). The owner said old rooms will be something of value.
- **The other side, stated fairly.** "App closed first" is in line with the owner's stand-in rule that closed apps do not count when a room divides, and it spares an awake person from losing what they are looking at. But rule C only ever sees people still tied to the room by the widening search or a chain; people who walk off together are a group of their own from 50 m on and the claim settles them long before 1 km. What is left for rule C is mostly one awake person far out against people who are with the room.

**Smallest change.** Order rule C: (1) already held for width (break 2's cure); (2) the larger total of distances; (3) more conflicts with those still staying; (4) the lower id. The taking back stays. `liveIds` then leaves `RoomsNow`. By hand this gives the same answer as the design in every walk of its section 3 and in "the limit decides, not the draw" (129 has the largest total, then 126), and the same in "five who walk off from three". It gives another answer in the two layouts above, and the test "Most conflicts before farthest" is rewritten to expect the two in the west. Two more of `whoStays`'s tests move with it: "App closed first" goes, and "Taken back" needs a layout that still reaches the taking back, for example ten users at 0, three at 1,005 and X at −700: X has the largest total and a conflict, so X goes first, then the three, and X is taken back. If the lead keeps closed apps going first, it goes below the total, and the owner is told it in these words: "a person whose app is closed is put out before an awake person who is farther out."

### 3. "About a minute" is not a bound in two more ways, and a small key bounds it

- **A put-out member waits for a new room that cannot begin.** A free user whose destination is "a new room" keeps their hold and stays a member until at least `MIN_ROOM_SIZE` of their marked group are free or have no room (`applyDestinations`, the branch that adds to `freeIds`, and the `ready` count below it [read]). So a member put out for width whose only company is someone still under their own hold (a walker from another room, a second member put out later) stays until that one is free: up to a second hold, and longer if that one's hold restarts. The design's "leaves at the first calculation at least `ROOM_HOLD` after it" is true only when their destination is no room or an existing room. **Cure:** a member put out for width who is free leaves at that calculation, and counts as having no room for the marked group from then on. Or write the bound as two holds.
- **The name changes with other people's reports.** Rule C's distance key is a sum over every member, so any member's new reading can flip a near tie between the two ends. In a room of three with the middle person within their phone's error of the midpoint, the name is drawn again at about every report (one each 30 s from three phones), and a hold needs the same name at about twelve calculations in a row. Likely only in small or nearly even rooms [reasoned]; certain with a made-up position, which can also aim it (break 2).
- **The designer's two statements are right** [reasoned]: it is unbounded while the named person keeps changing; and a clock per room would bound it at one hold, since rule C names at one calculation everyone who must go, at the price of putting someone out who was named 5 s ago.
- **In the first build: not the clock, but the key** from break 2 (already held for width goes first). With it a person once named stays named while they are still too far from anyone, so the room is too wide for more than a hold only while the people who are too far apart themselves keep changing, which is the wobble the hold exists for. It costs one set handed to the calculation and one comparison.

### 4. Tests that pass without the feature, and one wrong expected result

**The sweep runs by latitude first, and every fixture line here runs east to west.** `positionAt` follows a great circle [read: `packages/shared/src/position.ts`]. Due east or west from a point at latitude φ, the latitude falls away with the square of the distance (about 1e-10 degrees at 25 m and φ = 10°, which a double holds), on both sides. So "south to north" on such a line means: farthest from the line's starting point first. Only on the equator does it come out west to east, and there by the sign of `Math.cos(Math.PI / 2)`, which is 6.1e-17 and not 0. The fixtures' origins [read]: `groups.test.ts` (0, 0); `room-step.test.ts` (10, 20), rows built eastward; `roomScene.ts` (48.8566, 2.3522). What follows [reasoned]:

- **The step's first test passes with the rooms not handed in.** The row runs 0 to 100 eastward and the sixth is at −40. The sweep's order is 100, 75, 50, −40, 25, 0. Cold, the five are joined (100 m, inside the take width of 105) before the sixth's link to the user at 0 is asked, and the sixth is refused: the result the test expects. The design says the cold cut "holds the members at 75 and 100"; that needs the sweep to start in the west.
- **W1 passes with the rooms ignored,** the same way, at the scene's latitude.
- **Case 33's "at 60° the groups are case 13's" is wrong.** At 60° the line is swept from its east end: 2,000 to 1,120, 1,080 to 200, 160 to 0.
- **Cases 13, 27 and 29 are right in their cold halves only on the equator.**

**Cure:** order the sweep west to east by longitude, then south to north by latitude, then by id. On every east–west line `positionAt` makes, longitude is strictly ordered at any latitude, and on a line built due north it is exactly equal, so latitude decides. With that, every expected result in section 4 that names an end is right as written, case 33 included [reasoned]. Say in 2.2 E why the order is that one, and that a fixture whose result depends on the sweep is an east–west line or one built northward.

**Others** [reasoned unless marked]:

- **The step's and W cases' room sits on two thresholds.** "Five users 25 m apart from 0 to 100" with the link distance at 50 and the first pass at 100 [read: `STARTING_GROUP_PARAMETERS`]: users two apart are exactly on the link distance, and the ends exactly on the first pass. Section 4's own first sentence forbids it. 24 m apart works: the end member steps from 96 to 121, 49 m from their neighbour and 121 from the far end.
- **The step's third test cannot fail for its second reason.** After the two newcomers' room begins, the member's hold is rewritten for that room, and at the next calculation their destination is that same room, so the start is kept by the ordinary rule whether the flag was carried or not [read: the `isSame` line and the rewrite loop]. To fail on a dropped flag, the destination has to change once more after the room begins (the two walk off again). The other place the flag is carried, a free user whose marked group cannot begin, has no test at all.
- **The step's sixth test ("a newcomer ends no room") names no failure,** and both pairs fall in the pass of 100, so the sweep alone decides the cold result. Put A first in the sweep and say what it fails on.
- **Case 37 never makes the second run:** no fixture of cases 1 to 19 has a group wider than 900 m. So nothing holds that the second run gives today's result where nothing is refused, which is the design's main promise to every room nowhere near the limit. Run them again with case 26's far line added.
- **Cases 22(a) and 28's first half** have no free-run group wider than the take width, so "which the test asserts first" cannot be asserted for them. Harmless; say so.
- **The companies test grows one side only.** Ask again after both refused companies have grown, and after a third company was folded in.
- **Not held by any test:** break 1's layout; a newcomer taken while someone is being put out (break 2); the name changing between calculations; a room whose only awake members are put out, so that those left are counted though none is awake (the "or all members not put out" half of section 2.3); one member left staying in a part (rule C's "if two or more"); a put-out member whose destination is an existing older room, sent `entered` and not `merged`; a hold for width that carries on when the member is next left unplaced by the free run instead of put out.

### 5. The cost is over the design's own budget, and the check for width is not cheap

All [reasoned] from section 5 and `groups.ts`; the 13 ns is `docs/zones/shared.md`'s unmeasured estimate.

- **The worst case is the design's last row, 26 million, about 340 ms, against its budget of 250 ms.** The lead's summary says 6 to 14 million. I could not build a worse one: with u people alone and the rest in groups, each widening pass measures u × (2,000 − u/2) pairs, which is largest when everyone is alone (2.0 M a pass, 12 M a run, twice); rule C's 6 M needs everyone in one part, which leaves nobody alone. A dense clump is 4 M at most; a long line as one room 7 to 8 M.
- **The second run is made for everyone whenever one group anywhere is too wide.** Two lone people 950 m apart are enough. At any real scale that is every calculation, so the doubled row is the usual one, not the rare one.
- **The six pairs can only prove a group too wide.** A group that fits, which is every ordinary crowd, is not settled by them, and "only a group those do not settle is measured pair by pair" then measures all of it: 2.0 M for 2,000 people in one crowd, and 499,500 for the 1,000 in one spot that the linking had just got down to 1,000. The first row's "a few dozen" is wrong. **Cure:** first ask whether every member is within half the take width of one member (the lowest id): if so the group fits, by the triangle rule, at one measurement each. Then the six pairs, then pair by pair.
- **A lever the design does not name:** measure every pair once into a table for the calculation (2.0 M measurements and 16 MB at 2,000 users) and let both runs, rule C and the joins read it. Every row becomes about 2 M measurements plus look-ups. It grows with the square of the users, so it wants a ceiling above which the code measures as designed.

**Smallest change to the design:** correct the first row and the check; say that the last row is over the budget and which lever is taken or that it is accepted for the hackathon's numbers; and add to the probe "everyone alone and two people 950 m apart" and "one room of 2,000 in a crowd 850 m across".

### 6. What is told and not asked: one item is where two of the owner's rules meet, and one cost is missing

- **Lone people pair at 900 m.** A consequence of the margin, and the margin's reach is the lead's to set: `REACH_LIMIT` was the lead's starting guess (`docs/DECISIONS.md`, "The lead's defaults (2026-11-13)" [read]). Tell it. I agree with using the margin for every coming-together. What it changes for people with no room [reasoned]: two lone people between 900 m and 1 km apart get no room, where today they do; of three lone people in a line 600 m apart, two get a room and the third none, where today all three share one 1,200 m wide; a crowd with no rooms yet is cut at 900 m. Without it, a room cut cold is a full 1 km wide and loses its end person at the first long reading, and a pair at 990 m breaks and forms again as a new room each time.
- **No draw when the limit parts a room.** This is the meeting of two decisions of the owner's, both of 2026-11-14: the draw for an exact half and half, and the hard limit. `CLAUDE.md` gives a conflict between two rules to the owner. The designer's answer follows from "put out" meaning that they leave and the room stays, and I would keep it. It is the nearest of the three to a decision in disguise, so the line to the owner should carry the other choice in one sentence: the draw decides, and half the time those who stayed start fresh. It is narrow: only a room still in one group at 1 km, through a chain of people or pocketed phones between the halves. Halves that walk apart are two groups from 50 m on and are drawn as on `main`.
- **An old room no longer grows past 1 km by absorbing others.** A consequence. Tell it.
- **Missing: one member far out, or one pocketed phone, holds a room's edge.** Nobody more than 900 m from that member is taken, and no room that reaches farther can merge with theirs, for 30 minutes after the app is closed there. The first review asked for this to go to the owner with its finding 1; the costs recorded as accepted (`docs/DECISIONS.md`, the hard-limit entry [read]) are four others. Add it as a fourth thing to tell.
- **Missing: what sentence 4 does not promise** (the end of finding 1).

**The eight for the lead.**

| Item | I would |
|---|---|
| 1. One sentence on the page for no room | Keep, with two changes. The builder's files then include `apps/mobile/src/wording.ts` and its test, which section 2.8 rules out ("no change to the protocol or the app"). And "a room that is spread too far takes nobody new" is not true of a person who was put out: they were not new. The sentence has to cover both, for example that a room is never wider than 1 km, so it may take nobody and may let its farthest person go. Someone put out into another room reads nothing about why; they need the sentence about the old conversation that is decided and not built. |
| 2. The margin for people with no room | Keep. |
| 3. No draw when the limit parts a room | Keep, told as above. |
| 4. App closed first | Change: finding 2. |
| 5. People with no room settle among themselves first | Keep, and narrow the claim. It holds for people within the pass's distance of each other. In the joining step people are taken one at a time in id order, so of two friends 60 m apart who each join a crowd from 80 m away, one can be taken and the other left with nothing, and the lower id gets the last place. |
| 6. A member can keep two rooms from merging | Keep. A newcomer does it only in a corner: where the two rooms' own people are within 50 m of each other their pair is asked before any newcomer, so the merge goes on and the newcomer is refused; a newcomer is taken first only when the rooms meet through the widening search or through a third person. |
| 7. Spec 001's sentence | Keep. |
| 8. Settings of their own | Keep. |
| Not on the list | The order of rule C (finding 2), the sticky key (break 2, finding 3) and the sweep's order (finding 4) are choices the lead should see as choices. |

### 7. What a builder would get wrong from the text

[reasoned] from section 2, against the code [read].

- **B.2 by its letter** (break 1), and what "the part of their nearest room-mate" is when that room-mate is excepted too.
- **A pair of kept members of two different rooms** has no place in "ordered by room number". Say: by the lower of the two numbers, then the other, then the sweep.
- **The joining step.** A group is tried once, at its nearest founding member. The order of users is by id, not the sweep, and with companies that order now decides who gets the last place; today it decides nothing.
- **"Those staying, if two or more."** When one member is left staying, they are not in `putOutUserIds`, they are a person with no room for the calculation, and they are still counted for their room in the claim.
- **The filter of section 2.3 has two halves in each of its four readers.** The design names the right four. Inside them: `countedSizeOf` falls back to `room.memberIds.size`, which has to become the members not put out; the test inside `sharesOf` has to leave a put-out member out in both of its halves, live and "none is live"; `hasLiveMember` in `evenSplitKeepers` follows by itself once `liveCounts` is filtered. The filter must not reach `present`, the count for the merge tag, which counts every member of the room in the group.
- **A put-out member's destination can be their own room,** when they stand with another part of it that claims it. Then there is no hold and nothing is told, though they are in `putOutUserIds`.
- **`isForWidth` is written fresh at every hold:** true when the user is in `putOutUserIds` at this calculation. A hold that began for another reason and whose user is now put out with the same destination keeps its start by the ordinary rule and gains the flag.
- **The memory of a refusal.** "Each company named in it is pointed at the new root" needs the reverse entries changed too, or a look-up through the union-find each time. Either is fine; the text reads as neither.
- **Rule C.** The conflicts are counted again after each person is put out; the totals are not. Taking back runs in the reverse of the order people were put out, once.
- **The check of width** (finding 5), and that it uses `distanceM`'s own number for anything it decides (`docs/zones/shared.md` [read]).
- **The sweep on fixture lines** (finding 4).

### 8. Smaller corrections to the text

- **"They are never tagged for a merge"** (section 2.3). A member put out of one part who stands with another part of their room, when that part holds most of the room and merges into an older one, is tagged and crosses `merged`. That is right by the owner's rule; the sentence is too strong. [reasoned, from `destinationsOf` read]
- **"Tested with those who walked with them and nobody else"** (section 2.2 B). A walker is tested together with any room-mate the free run put in the same group, including one who stood still 300 m off and was joined to that crowd by the widening search. The walker is then refused by the crowd they stand in, because their room-mate does not fit it, and the two become a group of their own. Rare; say it. [reasoned]
- **"Put out only if readings are off by the whole of that"** (section 1). That takes the reading at which the person was taken as true. Someone standing 950 m from the far member is taken on one reading 50 m short and put out on a minute of readings 50 m long: 25 m each way from each of two phones. The margin gives 100 m of play in all, not 100 m each way. The loop the first review found is damped, not stopped: it is left wherever a person's true place is between 900 m and 1 km from someone and their readings swing by more than the distance to the nearer of the two lines. [reasoned]
- **Two lone people 950 m apart** form a room on one short reading; after a minute of long ones the lower id is put out, the other is alone and leaves a minute later, and the next short reading makes a new room with a new age and new names. Today that pair is steady. [reasoned]
- **"A minute each"** (section 6): all at once (finding 2).
- **The margin's reason** cites `Location.Accuracy.Balanced`. On Android with the network provider off the app asks for High (`docs/DECISIONS.md`, under "Found by reading the code against the inventory" [read]).

## The first review's findings, one by one

| Finding | Now | How I know |
|---|---|---|
| 1. A newcomer could put a member out or end a room (three layouts) | **Cured** for the three, by the company. Walked again below: in each only the newcomer is affected. **Not cured** for a member linked to a crowd that cannot take them (break 1), and a new way in appears (break 2). | [reasoned] |
| 2. Putting people out is the designer's rule; who goes; noise; the room going with those dropped; the hold restarting | **Decided by the owner.** The middle is gone. The room can no longer go with the people put out (the filter of 2.3). A hold for width no longer restarts on a change of destination. Noise is damped by the margin, not stopped. **Who goes is still wrong in two orders** (finding 2), and the time is still unbounded in a way a small key cures (finding 3). | [reasoned]; the claim and the hold [read] |
| 3. The account of the claim and the even split was out of date | **Cured.** Section 2.3 matches `main`: `claimFor`'s rank by `beganAtMs` then counter, the keepers, `mergingIds`, the seed, the two places a hold is written again. The step test under two seeds is there. One sentence too strong (finding 8). | [read] |
| 4. "A person among another room's people stays in their own" | **Cured.** A part of one is tested alone and moved, as today; case 26 pins it. One sentence too strong (finding 8). | [reasoned] |
| 5. The cost left out the links | **Cured differently:** nothing is listed or sorted, and a refusal follows a company. **New:** the check of width, and the last row over the budget (finding 5). | [reasoned] |
| 6. Tests that pass without the feature; what a builder would get wrong | **Partly.** The missing cases are added, "which room" is named, the end member stays linked, the three traps are in the text. **Not cured:** the step's first test and W1 still pass with the rooms ignored, now because of the sweep (finding 4). | [reasoned]; origins [read] |
| 7. What it gives away | **Restated** for 900 m in section 6. It adds, rightly, that being put out tells the room something. It undercounts what one made-up position does to sleepers (finding 2). | [reasoned] |

## The walks

All [reasoned] through section 2 as written, starting values, the letter of B.2. "Holds" means sentence 4 holds.

**Trying to break sentence 4**

| Layout | Who ends where | What each is told | Sentence 4 |
|---|---|---|---|
| A room of two, B and C 900 m apart; A arrives 300 m beyond B | A has no room. B and C pair again at the last pass. | A: no room. B, C: nothing. | Holds |
| The same; A arrives 10 m from B on C's side (890 m from C) | One group 900 m wide; the second run is not made. A is in the room. | A: `entered`. B, C: `members`. | Holds |
| A room of five together; newcomers anywhere | Taken within 900 m of all five, otherwise nothing. | As above. | Holds |
| A room 950 m wide (two ends); a newcomer at the middle, another within 50 m of an end | The one at the middle is taken (475 m from each). The one at the end is not. | `entered`; no room, beside a member. | Holds |
| Three newcomers linked to each other at a room's edge, one of whom does not fit | None is taken; they are a room of their own. | `entered`, a new room. The room: nothing. | Holds |
| A room with sleepers standing apart; a newcomer within 50 m of one who has no room-mate within 50 m | The sleeper and the newcomer are a group of their own; a minute later the sleeper is in a new room with them. Today's rule, unchanged. | The sleeper, on opening the app: a new room, an empty conversation. | **Fails as told** (finding 1, the end) |
| Two rooms side by side, too wide together; a made-up position in the gap | Taken by the older room if within 900 m of all of it, else the younger, else neither. | The members: `members`, one arrived, or nothing. | Holds |
| Two rooms that fit, in the minute of their merge's hold; a newcomer at the far edge of the older, over 900 m from someone of the younger | Where the rooms' own people are within 50 m of each other, their pair is asked first, the two are one company before the newcomer is asked, and the newcomer is refused. The merge goes on. Only where the rooms meet at a later step than the newcomer's own link (through the widening search, or through a third person later in the sweep) is the newcomer taken and the merge off, with the younger room's holds cleared. | The newcomer: no room. In the corner: `entered`, and nobody else anything. | Holds; in the corner a merge is lost and no member loses |
| The last of a room to cross in a merge; a newcomer at the far end, earlier in the sweep | Break 3. | y3: `left`. | **Fails** |
| A room parting two and two by walking, its draw being held; a newcomer stands with either half | With the keeper's half: taken at once, and that half then keeps by three of five. With the other half: waits, then shares their new room. | `entered`. | Holds |
| A member 45 m from a crowd that cannot take them; a newcomer on their room's far side | Break 1. | m: `left`. | **Fails** |
| A room putting B out; a newcomer taken beside the middle member | Break 2. | A: `left`. B: nothing. | **Fails** |

**Who is put out**

| Layout | By the design | What a person standing there expects |
|---|---|---|
| A crowd at one end, one person far out, too far from two or more | The far one. | The same. |
| The same, too far from exactly one, who stepped away at the crowded end | The far one, who stood still. | The owner accepted this. |
| A line of five stretched evenly to 1,004 m | The ends are the one pair; their totals differ in the last bits, so in practice the id decides. One end goes; four stay, 753 m wide. | Either end. |
| Two clumps of three drifting apart, one person between, not linked | Never the limit: they are two groups from 50 m on. The clump the middle person is nearer keeps the room by four of seven; the other three are sent `entered` with a new room. | The same. |
| The same, linked by other people standing between them, at 1 km | Each has three conflicts; the clump farther from the middle person has the larger totals and goes, all three at one calculation. The middle person stays. | The same. |
| The only too-far pair are both awake | The one farther in total from everyone. | The same. |
| The far person's app is closed | The far one. | The same. |
| The far person is awake; the one they are too far from is asleep at the crowd's edge | The sleeper, who finds no room among their friends on opening the app and is not taken back while the far one stays. | The far one. (Finding 2.) |
| A crowd of five from 0 to 20, one person at 1,000, E at 1,003 | E. The rest is exactly 1 km wide, which fits, and takes nobody. | The same. |
| Three people: 0, 1,000 and 1,003 | The one at 0 (total 2,003 against 1,006), who stood still; the two in the east stay, 3 m wide. | Arguable; accepted as above. |
| Two people at 0 and 2, twenty at 960 to 998, E at 1,005 | E. | The two. (Finding 2.) |
| A hall of sleepers and one awake member 990 m off | Sixteen sleepers. | The one. (Finding 2.) |

Does the room ever end: a room of two that is too wide and still one group (through other people between them) loses the lower id, and the other is then alone and leaves a minute later; nothing else ends a room. Does it go to the people put out: no, with the filter of 2.3. Does it lose more than the fewest: yes, in the hall, sixteen where one would do; and rule C is greedy, as the design says.

**The margin**

| Layout | What happens |
|---|---|
| A room 950 m wide; a person walking in at its edge | Not taken until 50 m or more inside both ends. Told no room, beside a member. |
| A member whose reading swings 100 m, at the end of a room 880 m wide | Never over 1 km: never put out. A newcomer there is taken at the first reading of 900 or less and then stays. |
| The same at the end of a room 990 m wide | A minute of readings 10 m long puts someone out: the one farther in total, which can be the other end. With a swing of a full 100 m it is the loop: out after a minute of long readings, back at the first reading 90 m short, with a new name, and again. With a swing under 90 m they are not taken back: a loss, not a loop. |
| Two lone people 950 m apart | Finding 8. |

## The checks, in the order asked

1. **The first review's findings:** the table above.
2. **Sentence 4:** three breaks and the sentence's own reach (finding 1).
3. **Who is put out:** finding 2 and the second table. What they read: `left` and the page for no room, or `entered` with nothing about why; one sentence is enough for a newcomer refused, not for a person put out (finding 6, item 1).
4. **The margin:** it damps the loop and does not stop it (finding 8). Used for every coming-together: agreed (finding 6).
5. **Time:** unbounded as the designer says, and in one more way; the clock is not needed, the key is (finding 3).
6. **Against the merge change** [read, then reasoned]: `destinationsOf` has the rooms and the live ids where the design wants them; the filter fits the code's counted members through five readers (finding 7); a put-out person crosses `merged` only in the corner of finding 8, rightly; a merge the limit forbids leaves nobody held, since both groups claim their own rooms and a hold whose destination has gone is cleared at that calculation; and nothing changes for a room nowhere near the limit except where a refusal reaches it, with one gap in the proof, case 37 (finding 4).
7. **Stability and purity** [reasoned]: the result does not depend on the order of the input, given the sorts the design names and the sum in id order. Nobody is passed between two rooms: a person at a seam is taken at 900 m and let go only past 1 km. No clock and no random source; the seed is handed in as on `main`. Near a pole or across the date line the sweep is only a fixed order and every join is still tested, so no group is too wide there; which way a crowd is cut differs and nothing depends on it.
8. **Cost:** finding 5.
9. **The tests:** finding 4. By my walks the expected results of cases 8, 8a, 13, 20 to 30 and 36, of `whoStays`'s four and of the step's and W cases are right as the rule is written, with these exceptions: case 33 at 60°; the step's first test and W1, which pass without the feature; and the step's third, which cannot fail for its second reason.
10. **Told, not asked:** finding 6.
11. **What a builder would get wrong:** finding 7.

## For the lead: the verdict and the five that matter most

**Revise first; do not rethink.**

1. **Sentence 4 breaks in three layouts** (finding 1). A member 45 m from a crowd that cannot take them loses their room to a newcomer on the far side, because B.2 covers only the widening search. A newcomer taken while someone is being put out can change who goes. The last of a room to cross in a merge can lose their place. Cures: B.2 for any step, with a width condition; "already held for width" as rule C's first key; a person in a room before a person in none. And the sentence is reworded: today's rules already let a newcomer take a far-out member.
2. **Rule C's order is not "the farthest out"** (finding 2). Sleepers in the crowd go before an awake person 1 km off, sixteen at once in a hall; one person at a crowd's edge goes before two people 1 km away, and the design's own test asserts it. Order it: held for width, larger total, more conflicts, id.
3. **The sweep by latitude makes the step's first test and W1 pass without the feature and case 33 wrong** (finding 4). Order it by longitude first. Case 37 never makes the second run.
4. **Time** (finding 3): a put-out member waits for a new room that cannot begin, and the name can change at every report. The key of item 1 bounds it; no clock per room.
5. **Cost** (finding 5): 26 million measurements, about 340 ms, against a budget of 250, in the design's own table; the check of width is all pairs for every crowd that fits. And one thing to tell the owner that the design leaves out (finding 6): one far-out member or pocketed phone holds a room's edge for 30 minutes.

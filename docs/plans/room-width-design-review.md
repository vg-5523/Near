# Review of "A room no wider than 1 km: design"

Written by a reviewer the lead started (Fable 5.2), 2026-11-14, on `docs/plans/room-width-design.md`. Paths below are relative to `C:\Users\leofo\IdeaProjects\proximity-chat` unless they start with a drive.

**What this rests on.** I read the design, `CLAUDE.md`, `docs/DECISIONS.md`, `docs/TEAM-BRIEF.md`, specs 001, 002 and 003, `docs/zones/rooms.md`, `shared.md` and `sandbox.md`, `docs/CONVENTIONS.md`, and whole: `packages/shared/src/groups.ts`, `room-step.ts`, `position.ts`, `reach.ts`, `eligibility.ts`, `user-order.ts`, `groups.test.ts`, `apps/server/src/handlers/rooms.ts`, `apps/server/src/config.ts`, `apps/server/src/rooms/roomView.ts`, `apps/sandbox/src/main.ts` and `parameter-form.ts`, `scripts/room-step.probe.ts`. `main` is at `979ef11`; nothing the design touches changed since its `d31467e` (only docs did). The merge change is on `t3/preserve-conversations-on-merge`, worktree `C:\Users\leofo\.t3\worktrees\proximity-chat\t3-0c36a7a0`, at `0c66c42` when I read its `packages/shared/src/room-step.ts` and `even-split.ts`.

Each statement is marked: **[read]** a line in the code or a doc says it; **[reasoned]** worked by hand from the design's text, which is not built; **[run]** one print of today's `formGroups` on two layouts, which wrote nothing. Nothing else was run.

## Verdict

**Revise first.** The core is sound where a room's people stand in one chain: a fit test at every join, room-mates before strangers, fixed squares for people with no room. Worked by hand, no group comes out wider than the limit, the result does not depend on the order of the input, and a cold result handed back as rooms gives itself again. Four things to change before a builder starts:

1. Test a stranger against the room, not against the set being built (finding 1). As written, a newcomer can put an existing member out, or end a room, in layouts three or four phones will produce.
2. Put the rule that a room puts its own people out to the owner (finding 2). The owner's sentence is about taking people. Putting people out is the designer's, and it is the part that costs conversations to people who stood still.
3. Correct the account of the step for the merge branch, and the statement about a person standing among another room's people, which the design's own rule does not give (findings 3 and 4).
4. Count the links in the cost, and fix the tests that pass without the feature (findings 5 and 6).

## Findings, costliest first

### 1. The limit is tested against the set being built, not against the room, so a newcomer can put a member out

**What happens.** Room-mates come first only among people linked at one distance in one pass. The passes run from short distances to long (`packages/shared/src/groups.ts:111-119` [read]), and step 1 runs before all of them. So whoever is found at a shorter distance takes a place, and a member found at a longer one is then tested against them and refused. Three layouts, all [reasoned] from section 2 of the design; today's half of the first two is [run]:

- **A newcomer displaces a far-out member.** A and B stand together; C, 700 m west, is in their room through the widening search. D arrives 420 m east. Today D joins and nothing else changes [run: one group, `C@800`, `D@400`]. Under the design D joins in the pass at 400, tested against A and B only; C comes up in the pass at 800, is 1,120 m from D, and is refused. C is held a minute and sent `left`. The design's order in step 2a ("those who share a room … first") works only inside one pass; its case 23 puts both people in the pass at 800, so it cannot catch this.
- **A newcomer ends a room.** B and C, 900 m apart, are a room the widening search made. A arrives 300 m beyond B. Today A joins their room [run: `A`, `B` formed at 400, `C@1000`, and the group holds all of the room]. Under the design, step 2b at 400 links A and B, that set fits and is "left exactly as today"; C is refused at 1,000 (1,200 m from A). The group of A and B holds one of the room's two counted members, which is not more than half (`room-step.ts:340` on `main`, `:438` on the branch [read]), so it is marked for a new room. A minute later B is sent `entered` with a new room, C is sent `left`, and the room ends. Neither B nor C moved.
- **A crowd that grows on one side puts out the member on the other.** A gathering has one member far out to the west (joined by the widening search, app open or closed). People arrive on the east side and stand with the crowd. They link in step 1, the linked set fits by itself, and the far member is then refused against it. A member 49 m from the next one is protected by "room-mates first"; one 51 m away is the first to go.

Each breaks the design's own "must not happen": a person in a room that still fits losing it because someone else arrived. Each is also the opposite of the owner's sentence, in which the room stops taking people.

**The smallest cure.** Section 1 defines the width over the room; enforce it over the room. When a link or a pass would put two people who do not share a room into one set, count with each side the room-mates who would be grouped with it if there were no limit (today's calculation gives exactly that), and refuse the join when the larger set does not fit. Room-mates are still joined to each other on section 2's test alone. By hand [reasoned] this cures all three, leaves the step's test with a room-mate 6 km away passing (`packages/shared/src/room-step.test.ts:499`), and keeps "where nothing is refused, every result is today's". Add the three layouts as cases beside 23.

**What the cure costs, and whose it is.** With it, one member far out on one side keeps newcomers out on the other, whether their app is open or closed, and a made-up position can do the same on purpose. That is the owner's sentence taken at its word; it belongs in question 1, which today tells the owner this already happens (it does only for a member linked into the crowd).

### 2. Putting people out of a room is the designer's rule, and it takes conversations from people who stood still

**What happens.** `docs/DECISIONS.md:107` [read] records: "A room stops taking people once it would be wider than that; they form a second room or wait." The design adds: "If the people of a room drift too far apart, the ones farthest from its middle leave it." Question 2 asks only whether the minute's hold may stand. Nobody has asked the owner whether a room ever puts anyone out. Three ways a person who did not move loses their conversation and name [reasoned]:

- **The one dropped is the one farthest from the middle, not the one who moved.** The middle is a mean over all members. In a room crowded at its west end with a thin line to the east, a person who steps out at the west end makes the room too wide, and the east end's last person is dropped. Case 26 already allows for "one other member".
- **Position noise at the limit.** A member is put out after the room has not fitted for `ROOM_HOLD`, and a person with no room is taken at the first calculation where they fit (`room-step.ts:436-441` [read]). Reports come every 30 s and the app asks the phone for a position good to about 100 m (`docs/DECISIONS.md:225` [read]). So the end member of a room near 1 km is put out after two or three readings in a row on the wrong side, taken back at the next good one with a new name and nothing on screen, and so on. Today only a person at 1,000 m from a founding member has this; with the limit both ends of every wide room do. Section 4 names it and builds nothing.
- **The room can go with the people who were dropped.** The claim counts open apps only; the middle counts everyone. If the dropped people hold exactly half of the open apps, two on each side, the merge branch's keeper decides, by a hash, and it can be the outer half (finding 3). If they hold more than half, the room goes with them; if the open apps part into halves of one, nobody claims and the room ends for all.

Also in this rule: a member who does not fit can stay well over a minute, because the hold starts again whenever their destination changes (`room-step.ts:446-451`; branch `:605-610` [read]). At a seam between two rooms, where noise flips the destination between "that room" and "none", the room stays too wide for as long as that lasts. Spec 002 already accepts "up to twice"; this is more than twice.

**The smallest change to the design.** Add the question, with its other choice: nobody is put out for width; a room that got wider through its own people's walking takes nobody until it is back under 1 km. That choice needs no middle, no hold over the limit, no question 2, and nobody is renamed by noise; it loses the hard cap while a room's own people spread (a chain that stretches; a far-out member, bounded as today by the reach). If the owner keeps the cap, add a margin as the lead's default: take people up to a little under the limit, let go only over it. The design's objection, that pairs at 900 and 950 m would differ, does not apply if the margin is used only for joining a room that already exists.

### 3. The account of the claim and the even split is out of date, and one conclusion built on it is wrong

**What the branch holds** ([read], `C:\Users\leofo\.t3\worktrees\proximity-chat\t3-0c36a7a0\packages\shared\src\room-step.ts`):

- **The even split is built.** `evenSplitKeepers` (`:380-416`) and `even-split.ts`. The design says it "is not built yet and is not part of this change", and that the part which keeps a room is "the part with more than half of the counted members, which here is the middle of the room". After the branch, when the limit drops exactly half of a room's counted members and each half has two, the half with the keeper claims (`:438-441`), and the keeper is a hash of the seed, the room id and the user id. The outer half can keep the room; the middle, sleepers included, then starts fresh.
- **Section 3's last row changes:** "No group may claim it … the room ends" now holds only for three parts, halves of one, or a half whose other half is scattered.
- **"Counted" is not "the room".** The design's row says "the part that fits is not more than half of it". The test is half of the counted members, the live ones (`sharesOf`, `:331-345`; `countedSizeOf`, `:367-373`). A part that is nine tenths of the room by heads and holds half the open apps cannot claim.
- **`claimFor`** now takes a group's index, its shares and the keepers, returns the room claimed and the set it may claim, and ranks by `beganAtMs` then counter only (`:427-452`). On `main` a room with a live member still ranks first (`room-step.ts:344-354`); the design's sentence "the oldest when it may claim several" leaves that out and so matches the branch, not the `main` it says it read.
- **`destinationsOf`** takes the whole input, not the settings, calls `formGroups(eligible, input.settings.groupParameters)` at `:507`, and returns `mergingIds` too. The one-line change still fits: add `rooms.roomIdOf`.
- **Holds** carry `isMergeKept` (`:87-98`); the restart rule is unchanged (`:605-610`). People the limit puts out are never tagged (a minority cannot claim its own room), so they are `entered` or `left`, except through the keeper as above.
- **The step's input needs `evenSplitSeed`** (`:117-125`, refused at `:698`), so every new step test and the probe pass one.

**Meeting points the design does not list:** `apps/server/src/config.ts` and `config.test.ts` (both add a setting beside the same lines), `scripts/room-step.probe.ts` (the branch adds the seed; the width change replaces the line of users; its third timing, "each half shares exactly half … so neither claims it", is already untrue on the branch), `packages/shared/src/room-step.test.ts` (573 lines changed on the branch), and `docs/TEAM-BRIEF.md` "How rooms work" (both rewrite its last bullet). The branch's own cases keep rooms metres apart or 5 km apart (`apps/server/src/handlers/rooms.merging.test.ts` [read]); none is near the limit.

**Smallest change:** rewrite section 3's last row and the paragraph under the table from the branch, and add one step test: a room the limit parts into two exact halves, under two seeds.

### 4. "A person standing among the other room's people stays in their own" is not what section 2 gives

**What happens** [reasoned]. Section 2 joins first "links between two users who are in the same room now", and a link is a pair within the distance. A member with no room-mate within 50 m has no such link. They stay alone through that phase, are then joined to the set of the people around them (it fits; they are standing in it), are held, and are moved after a minute: `entered`, as today for anyone who walks into another room alone. Two friends who walk over together are moved together the same way.

So section 3's row "A person of either room standing among the other's people stays in their own", section 4's first cost ("keeps their own room for as long as it still fits … Over an hour two rooms side by side come to overlap") and question 3 hold only while that person is still within the link distance of someone from their own room. What the rule does is what the owner decided on 2026-11-14 ("A person who walks away to a different room is still moved as before"), and it is the better behaviour.

**Smallest change:** correct the three places and take question 3 off the list. No listed test pins either behaviour; add one.

### 5. The cost counts measurements and leaves out the links

**What happens** [reasoned]. Section 7 counts pairs measured. The rebuild also lists, orders and tries every link of a set that does not fit. A set just over the limit that holds one dense clump has links in the square of the clump: 1,000 people within 50 m of each other are 499,500 links, each an object, sorted on four keys and looked up, every 5 s. A street 1.2 km by 20 m with 2,000 people has about 170,000. Sorting that many with a comparator is tens to hundreds of milliseconds by itself, on top of the 100 to 200 ms the design gives.

"Remembered so that it is never repeated" holds only if the memory of a refused pair of sets is carried to whatever each set grows into. If it is kept per pair of sets as they stood, every one of the thousands of links across one cut repeats a test of up to the product of the two sets' sizes, and where only the two outermost people are too far apart, that test runs to its end each time. That is the worst case, and it is seconds, not milliseconds.

The rest of the estimate is believable from the shape: with the memory carried, each pair of members is measured a bounded number of times, so the work stays in the order of the pairs. The widening passes are not the worst case: people still unplaced at a pass are spread out, so their links are few.

**Smallest change:** say in sections 7 and 10 that the memory of a refusal follows a set through its joins; join a square part that fits in one step, without its links, when no room's set reaches into it; and add to the probe the layout with the most links: 1,000 users in one spot with a tail to 1.2 km.

### 6. Tests that pass without the feature, and tests that are missing

[reasoned] from section 8.

- **The step's second test and W2 do not reach "from the middle outward".** Five users 45 m apart; the end one "steps 30 m outward" and is then 75 m from their neighbour, outside the link distance. They are refused in step 2a, not by the order of room-mates. Only pure case 30 holds that order, and nothing on the real server does. Choose the limit so that the step keeps the member linked.
- **Case 29, the step's first test and W1 can pass with the rooms ignored.** With nobody in a room, the fixed order runs south to north and west to east, so a newcomer past the east or north end is the one left out anyway. The newcomer has to stand at the end the cold order reaches first, or carry the lowest id inside one square. The design says this for case 30 only.
- **Case 26's second half passes on nothing.** In a field cut along squares no room is near its limit, so moving a rim user 5 m changes nobody, and "at most two users change group" holds at zero. Assert first that the moved user's room no longer fits.
- **"The walker is in one of them"** (the step's third test, W3) accepts either room. Name which.
- **Missing:** the three layouts of finding 1; a member among another room's people (finding 4); a cold result handed back as rooms giving the same result, over case 34's generated layouts; the step run on those layouts until no hold is left, then unchanged for two holds; two people with no room standing together at a seam (below).

**What a builder would get wrong from the text:**

- **Two users with no room are not room-mates.** `roomIdOf.get(a) === roomIdOf.get(b)` is true for two `undefined`s, and the cold order then disappears. The design does not warn.
- **"Longitudes taken relative to one member":** which one, and in what order the mean is summed. Both change the last bit of a distance that orders links. Say the lowest id, summed in id order.
- **Order (c) is three keys of one sort:** a small part first, then the count of links, then the squares, then ids. The text can be read as three separate rounds.
- **Order (b) is by user id alone.** Two newcomers standing 5 m apart at the seam of two full rooms can each be joined to a different room before their own link is tried, and then they stay apart. Take links between two people with no room before links into a room.
- **`linkIntoSets` is exported** and its result depends on the order of `users` unless it sorts or says they arrive sorted by id.
- **The squares' side comes from `ROOM_WIDTH_LIMIT` and `LINK_DISTANCE` at every pass,** though in a pass a link is up to 1 km long. "A person linked to a part of one square always fits with it" is true of step 1 only. No group can be too wide, since every join is tested, but "small parts first" and "most links first" were worked by hand at the link distance only.
- **The sandbox's dashed "cut" pairs and the width line are measured by the page.** `docs/zones/sandbox.md` says the page "never measures a distance itself" and "shows what the calculation computed and nothing else". Put both in a function of `packages/shared` and reword the invariant.
- **`GroupParameters` gains a field:** the literals at `packages/shared/src/groups.test.ts:28` and `:469` break with those the design names (`apps/server/src/config.ts:205`, `config.test.ts:46` and `:84`, `apps/sandbox/src/parameter-form.ts:31`).
- **Small errors in the text:** section 3's sixth row sends the reader to "question 3" for what a refused person is told; it is the note for the lead. "The page says the old conversation is gone" is decided and not built (no such wording in `apps/mobile/src/wording.ts`). "About nine rooms" for the field is nine to sixteen, by where the lines fall. Section 1 restates the size as the distance to "the centre of the farthest member's square"; it is the largest distance to any member's square centre (`packages/shared/src/reach.ts:152-158`), which `docs/zones/shared.md` says is not the same thing.

### 7. It gives away more than one circle, and it gives a made-up position a lever

[reasoned]

- **Not one circle but one for each member who is outermost in some direction.** A prober is taken when within 1 km of every member, so the area where they are taken is where all the members' 1 km circles overlap, and its edge is made of arcs of several members' circles. Tracing the edge places each of those members to metres. In a room of two to five people that is usually everyone; in a crowd it is its outline. Members joined by the widening search and members with the app closed are included, as the design says of one of them.
- **It is quick.** A refusal costs one tick, not a hold, since a person with no room is placed at the next calculation; and a new user id is free. Walking a made-up position inward until it is taken finds a point on the edge in a minute or two.
- **A second room is shown.** A prober the nearest room refuses is placed in the next one (question 4), and so learns of a room they would never have seen today.
- **A made-up position can put a real member out.** A member who steps out at the crowded end of their own room gets the far end's last person dropped (finding 2). In the design as written, a newcomer placed on the far side from a far-out member gets that member dropped, and one placed 300 m beyond one of a pair ends their room (finding 1). After finding 1's cure the lever is the other one: a made-up position at a room's edge stops it growing on the far side.

What the design says about the fixed lines, and about a person beside a full room, I agree with. The cure is the one already on the list before real users; this change makes that list more pressing and adds to it "the limit can be used to put a member out".

## The seven walks

All [reasoned] through section 2 as written, starting values.

| Layout | Who ends where | What each is told | Ever wider than the limit | Loses a conversation without moving |
|---|---|---|---|---|
| A line 30 m apart, 1.5 km, standing still, nobody in a room yet | Two rooms, or three, by where the fixed lines fall: two when the first line is under 364 m or over 500 m from the west end, three between. The same at every later calculation. | Everyone `entered`. | No. | Nobody. |
| The same line, people arriving one by one from one end | The first 34 (0 to 990 m) are one room. The 35th has none until the 36th arrives; those two begin a second room, which the rest join. | The 35th: "no room", 30 m from a member, until someone else comes. | No. | Nobody. |
| Two rooms 600 m wide, edges within the link distance | End to end (over 1 km together): two rooms, for good; a person with no room between them joins one. Side by side (1 km or less together): they merge into the older after the hold, as today. | End to end: nobody is told anything. | No. | Nobody. One member standing among the other room's people, 50 m from all their own, is moved after a minute, as today (finding 4). |
| A room of 5; one walks away slowly | The walker stays, through the widening search, until more than 1 km from the farthest of the four: sooner than today by the width of the four. Then held about a minute, then out. | Walker: "1 km or more" from about 900 m, then `left`. The four: `members`. | Yes, for the hold: by what the walker covers in that minute and a report, about 100 to 150 m. | Not as walked. If a newcomer arrives on the other side meanwhile, the walker is out early (finding 1). |
| An unbroken crowd of 500 over 2 km | Nobody in a room yet: cut along the fixed squares, three or four rooms on a street, nine to sixteen on a field. Built up over time: rooms in order of arrival, each up to 1 km. | `entered`; later arrivals at a full room, "no room" until two stand together. | Only through members under a hold. | Yes, a few: the end member of any room that sits at its limit, by position noise, and the member at the thin end when someone at the crowded end steps out (finding 2). |
| A room exactly 1 km wide, a newcomer at its edge | At the end member's own spot, or inside: taken. Five metres to the side of the end member: 1,000.01 m from the far end, not taken. | The newcomer: "no room", 5 m from a member. | No. | The end members, by noise, within minutes; taken back at the first good reading with a new name. |
| A lone person 900 m from a room 900 m wide | Beyond its end: 1.8 km from the far side, not taken (today: joins). Level with its middle, 900 m off: 1,006 m from each end, not taken, by 6 m. Then a farther room that takes them, a pair with another lone person, or nothing. | "No room", and nothing about why. | No. | Nobody. |

## The checks, where not already a finding

### 1. Claims about today's code

All [read].

| The design says | Verdict | Where |
|---|---|---|
| Step 1 links every pair within the distance; a connected set of the minimum size is a group, all founding | True | `packages/shared/src/groups.ts:212`, `:233-238` |
| Each pass joins first, then links the rest | True | `groups.ts:115-118` |
| Joining measures to founding members only, the nearest, lowest id on a tie, within the pass's distance | True | `groups.ts:267-275`, `:279` |
| A lone person looks to 1,000 m in passes 100, 200, 400, 800, 1,000 | True | `groups.ts:41-46`, `:173-182` |
| A member with the app closed stands where they last reported | True | `packages/shared/src/eligibility.ts:48-61` |
| The size told counts them | True | `apps/server/src/rooms/roomView.ts:132-135` |
| The size is rounded up to 50 m and capped at 1,000; the app says "1 km or more"; a room from about 880 m can read 1,000 | True | `packages/shared/src/reach.ts:132`, `:152-159`; `packages/shared/src/protocol/reach.ts:19`; `apps/mobile/src/wording.ts:32-33` |
| The sandbox runs `formGroups` only | True | `apps/sandbox/src/main.ts:115` |
| Spec 001 says the calculations read no earlier result | True | `docs/specs/001-room-clustering.md:99` |
| A group claims a room it holds more than half the counted members of, "the oldest when it may claim several" | Half true on `main`: a room with a live member ranks before the oldest. True on the branch | `room-step.ts:340`, `:344-354`; branch `:438-449` |
| A member whose destination is elsewhere is held; the hold starts again when the destination changes | True | `room-step.ts:446-455` |
| `rooms.roomIdOf` is read after the timed out are removed, and a held member is still in their room in it | True | `room-step.ts:519-527`, `:263-275` |
| An exact half-and-half "is not built yet" | False now | branch `room-step.ts:380-416`, `even-split.ts` |
| "No branch or worktree on this machine held" the merge change | False now | `git worktree list` |
| Case 2's line is 1,160 m; the probe's line is 8 km | True | `groups.test.ts:145`; `scripts/room-step.probe.ts:74-76` |
| The scene takes the room settings | True; it takes a whole `RoomConfig`, not a part | `apps/server/src/testing/roomScene.ts:87` |
| The zone doc's estimate, a sixth of a second at 5,000 | True, and not measured | `docs/zones/shared.md:18` |

**The design's "Unsure" about fixtures is settled by reading.** Besides case 2's line and case 13, no fixture forms one group wider than 1 km. The room of 200 in `apps/server/src/rooms/roomView.test.ts:48-58` spreads to as much as 1.2 km, but its room state is built by hand (`oneRoom`, `:38-45`) and never passes through `formGroups`. The server's scenes use spots 300 m and 3,000 m apart and rows of metres; the step's tests use spots 2 and 6 km apart and rows 10 m apart.

### 3. Stability

- **Order of the input:** the same result, once finding 6's three traps are closed (the reference member, the order of the sum, people with no room). [reasoned]
- **From one calculation to the next, nobody moving:** a cold result handed back as rooms gives the same groups. Each set is held together by its own links, which are taken first next time, and every link between two final sets was refused against smaller sets, so it is refused again. The order of step 2a changes when rooms are handed in; walked by hand it changes nobody's group. Through holds it is not proved; the two tests in finding 6 would hold it. [reasoned]
- **Two calculations in a row, same positions, different rooms:** only as holds run out. I found no cycle.
- **Passed back and forth:** between a room and no room, yes, at the limit, by noise (finding 2). Between two rooms, only at a seam where both are at their limit, at most once a minute.
- **A room that ends, and would have lasted:** the second layout of finding 1; and any room where the people the limit drops hold half or more of its open apps, outside the even split of two and two.

### 4. Purity and cost

- **No clock, no I/O:** kept. The calculation stays a function of what it is handed, which now includes who shares a room. [reasoned]
- **The grid** is `cellCentre`'s (`reach.ts:104-118` [read]): rows from the south pole, columns from longitude -180, so no square crosses the date line, and longitude 180 falls in column 0 (`:115`). A crowd across the date line is cut there whenever it is cut, and rejoined across it like any other line. Near a pole squares are up to twice as wide (the header of `cellCentre`), so a square part may not fit; every join is tested, so no group is too wide there, and nothing more is promised. The side, 636.396 m, is not whole: `cellCentre` takes any number; only `checkReachSettings` asks for whole metres.
- **The same on every machine:** as much as today. A square's column comes through `Math.cos` (`reach.ts:112`), which `docs/zones/shared.md:25` already flags; `distanceM` itself uses sine, cosine and arcsine, so a threshold could already differ in the last bit between engines. The server alone decides rooms; the sandbox in a browser could differ from it by that bit.
- **The mean of latitudes and longitudes** is not a centre near a pole. Only the order of room-mates uses it.
- **Cost:** finding 5.

### 6. Where it meets what is decided

| Decided | What the limit changes | Does the design say so |
|---|---|---|
| The older room survives a merge | Only when both rooms fit together; otherwise both go on side by side. Three lines of spec 002's "Accepted for now" now stop at 1 km: size does not count; a room brought to a group by one member in reach (that member must be within 1 km of every member of the group); the bounce. | The first, yes. The three lines, no. |
| A merge joins conversations | Unchanged when they fit. A merged room near the limit starts putting out its outermost people a minute later, and they lose the joined conversation as "moved". A room whose people are not in one chain can merge in part. | No. |
| An even split keeps the room with one half | A new way into it: the limit drops half the open apps. The keeper's half can be the dropped half. | It says the opposite (finding 3). |
| People with the app closed count for 30 minutes | They count toward the width and pull the middle, and do not count in the claim, so the part that stays can be most of the room and unable to claim it. One the widening search had joined is put out by growth on the far side, and finds out on reopening (finding 1). | The first part only. |
| A lone person looks up to about 1 km | They join only within 1 km of every member; a nearer room that cannot take them is passed over. More people have no room with a member in reach, which the owner's decision said stays. | Yes. |
| The size is told rounded up to 50 m, capped at "1 km or more" | No code changes. "Or more" is true only under a hold. | Yes. |
| A person with no room is told of others by squares of about 3 km | The rule is untouched. A new everyday case: many people counted nearby and still no room, beside a full room. | No; whoever writes that spec needs the sentence. |

### 7. The four questions

1. **Closed apps and the width.** Not open: it follows from "a user counts for 30 minutes" at the last position reported (the owner, 2026-11-13 and 2026-11-14) and from the size told counting every member, away or not (accepted by the owner, 2026-11-14). A limit that left them out could tell a phone "1 km or more" in a room the rule calls legal. The recommendation is right. Tell it, with finding 1's question in its place.
2. **Wider for the minute of the hold.** It follows from the hold (the owner, 2026-11-13, kept on 2026-11-14). The recommendation is right. Tell it truthfully: it can be longer than a minute. The owner's real question is under it: finding 2.
3. **The unbroken crowd.** Asked on a premise the rule does not give (finding 4). What is left follows from "a room follows its people". Take it off.
4. **A farther room.** It follows from the owner's order, active first and near second (2026-11-13), and from spec 001's "an existing group comes before a new one". The lead's default; the recommendation is right.

**Missing:** whether a room ever puts its own people out for width, or only stops taking people (finding 2); who gives way when a far-out member and a newcomer standing with the crowd cannot both be in (finding 1; my recommendation is the member, as the owner's sentence says, with its cost told); and, to tell and not to ask, that rooms which meet no longer always merge, so an old room cannot grow past 1 km by absorbing, which matters to a leaderboard of the oldest rooms.

### 8. A simpler rule

**"A room never takes someone who would make it wider than 1 km. Nobody is ever put out of a room for that."** It is the sentence in `docs/DECISIONS.md` as written. Room-mates are joined to each other with no test; a stranger is tested against the room (finding 1's cure); people with no room are still divided in a fixed order. It drops the middle, the order from the middle outward, the hold over the limit and question 2, and with them every way in finding 2 that a person who stood still loses a conversation. It loses the hard cap while a room's own people spread: a chain that stretches, or a far-out member, can make a room wider than 1 km until they come back or leave by today's rules, and it takes nobody meanwhile.

A second, smaller saving, with either rule: order the links between people who share no room by one sweep, south to north then west to east, in place of the squares, the square parts and the count of links. It drops `grid.ts`, the fixtures' distance from square edges and the sandbox's squares. It loses cold cuts that hold still (visible only at a restart, or in the sandbox with its memory off) and the preference for cutting a thin line of walkers before a dense crowd.

I would not redesign further than that.

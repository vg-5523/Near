# A room no wider than 1 km: design

Fifth version, 2026-11-15, by a design agent the lead started (Opus 5.5). It replaces the fourth version in place and keeps its frame, which the third and fourth checks found sound. The owner decided that **the width is a hard limit, and when a room's own people spread too far, the farthest out are put out** (`docs/DECISIONS.md`, 2026-11-14); that **when the limit parts a room into two exact halves there is no draw: the half farther from the rest is put out** (2026-11-15); and that **when the limit parts a room, the side with more than half the open apps keeps it** (2026-11-15, the fourth version's recommendation). The first version was checked in `docs/plans/room-width-design-review.md` ("check 1"), the second in `docs/plans/room-width-design-review-2.md` ("check 2"), the third in `docs/plans/room-width-design-review-3.md` ("check 3"), and the fourth in `docs/plans/room-width-design-review-4.md` ("check 4"), whose verdict was: build it after small corrections. Every finding of check 4 is answered here, taken or refused with the reason; section 7 lists where each went, and the older defects it noticed in passing. The lead gave its word on the two that change the rule (2026-11-15), both as check 4 proposed.

Nothing here is built and nothing was run: every claim about the code rests on reading the file named beside it. Paths are relative to `C:\Users\leofo\IdeaProjects\proximity-chat`, on `main` at `395443e`. **The step is unchanged since the `727c91f` the third version read:** `git diff 727c91f 4fbbc68` over `packages/shared/src` shows a new `shown-text.ts`, its export in `index.ts`, and the nickname rule and the poll texts moved onto it in two protocol files; nothing in `groups.ts`, `room-step.ts`, `even-split.ts`, `eligibility.ts`, `position.ts` or `user-order.ts`, and nothing in `apps/server/src/rooms/`, `apps/server/src/handlers/rooms.ts`, `apps/server/src/config.ts`, `apps/sandbox/src`, the probe, specs 001 and 002 or `docs/TEAM-BRIEF.md`. `git diff --stat 4fbbc68 395443e` over all of those, and over `docs/zones/rooms.md` and `docs/zones/shared.md`, is empty; `docs/DECISIONS.md` gained the owner's choice of 2026-11-15 at line 150. Spec 008, rough positions, landed on the phone's side: a reading the phone says is rougher than 500 m is not used (section 1 leans on it). The lines relied on were read again on `main`: `formGroups`, `linkIntoGroups` and `joinNearestGroup` (`groups.ts:93-289`); `sharesOf`, `countedSizeOf`, `evenSplitKeepers`, `claimFor`, `liveCounts`, `destinationsOf`, `applyDestinations` and the calls in `advanceRooms` (`room-step.ts:331-726`); `evenSplitScore` and `evenSplitKeeper` (`even-split.ts`); `distanceM` (`position.ts:42-52`); `recalculate` (`apps/server/src/handlers/rooms.ts:79-124`).

**Whose each choice is.** "(owner, date)" is the owner's. "(finding N, check M)" is taken from that check; check 2's three ways of breaking its sentence 4 are "(break N, check 2)", and check 4's defects noticed in passing are "(older list, check 4)". "(lead's choice, 2026-11-15)" is the lead's word on check 3 or check 4, which the text names; "(lead's choice, 2026-11-14)" and "(lead's default)" are the lead's from before. "(designer)" is this design's own, open to the lead. "(owner's record)" marks a sentence for the lead to put to the owner because what the owner was told needs correcting; it decides nothing and holds up nothing.

## 1. The rule

**As a person could be told it.** Each sentence was tried against every layout in section 3 and every layout the four checks found, today's rules included. "Gathering" is what spec 001 calls a group: people chained within 50 m, and those the widening search joins to them.

1. Nobody is brought into a room unless they are within 900 m of everyone in it who is not on their way out.
2. Nobody is put out of a room for its width unless, a minute before, they were more than 1 km from someone of their room in the same gathering, and at no calculation since have they been back in a gathering with a member of their room who has not been put out, within 900 m of every one of their room there who stays.
3. When people of one room in one gathering are too far apart, whoever of them is already on their way out of the room goes first. Then the one farther in total from everyone of the room in that gathering goes, then the next, until the rest fit. Between two equally far to the metre, the one too far from more people goes, and between two still equal, a score from the server's secret draw picks. If those picked would take more than half of the room's open apps with them, the others are picked instead, provided that leaves more than half of the open apps with those who stay. When the room parts into two sides, that gives the room to the side with more than half of the open apps; when it parts into three or more, which needs a gathering over 2 km long, it can fail to (section 7, known and not cured). Someone once picked stays picked until they are back in a gathering with a member of their room who has not been put out, within 900 m of every one of their room there who stays.
4. Someone who arrives is taken only where they fit, within 900 m of everyone staying, so taking them never makes anyone too far apart. A newcomer can still cost a member their room in the five ways listed next. Two rarer things a newcomer can do cost nobody their room: let someone already put out stay with their room, and, at the one calculation where a room's people first stand too far apart, change which of them is picked (section 2.2).
5. Two rooms that meet become one only if everyone staying in one is within 900 m of everyone staying in the other; otherwise they stay two rooms and nobody is told anything.

The open-app clause of sentence 3 is the owner's (2026-11-15). Its proviso, that the others are picked only if that leaves more than half of the open apps with those who stay, is the lead's choice (2026-11-15, from finding 2, check 4): without it, a room parted three ways went to one of its far ends. "Already on their way out goes first" is the designer's, from check 4's older list (section 2.2 C).

**The five ways a newcomer can cost a member their room** (finding 1, check 2; finding 2, check 3). Three are today's, which this change leaves alone:

1. **Standing within 50 m of a member who stands alone.** A member with no room-mate within 50 m is linked to the newcomer, the two are a gathering of their own, and a minute later the member is in a new room with the newcomer: an empty conversation, a new name. Two newcomers, one beside each of two members who share a room from far apart, end that room.
2. **Standing with others, nearer to a lone member than that member's own room-mates.** The widening search hands the member to the nearest gathering, as today, and that can be a gathering of newcomers.
3. **Standing between two rooms that fit together.** The newcomer links them, and the younger room ends by a merge: its people keep their conversation and lose their room's age.

Two come with the limit:

4. **Calling off a merge in its minute.** Two rooms whose people meet only through the widening search or through a third person are merging into the older. A newcomer who links in at once at the older room's far edge, more than 900 m from someone of the younger room, is taken first, and the merge is off: the younger room's people were on their way into the older room and are not any more. Both rooms go on side by side.
5. **Taking the place of a member who joins a gathering from more than 50 m off.** That member is asked after a newcomer who links into the gathering at once. If the two cannot both fit, the newcomer is taken and the member is refused, and a member who held their room in that gathering by being its only open app loses it. Check 3's layout: room R's one awake member, A, stands 80 m from the end of a younger room Q of 21 people 800 m long, so Q is merging into R through A; R's other member has the app closed and is 2 km away. A newcomer 30 m beyond Q's far end, 910 m from A, is taken by Q; A is refused, has no room a minute later, and R ends. A did not move.

A sixth way, which check 4 found in its older list, is cured here and is not a way any more: a room parted by walking, whose two halves are then chained into one gathering again by newcomers between them, could swap the halves, giving the room to the half the even split's draw had sent away. Rule C now puts first whoever is already on their way out (section 2.2 C).

And a person who is taken is a member like any other from then on: they count when the room is next measured, and someone on their way out must come back within 900 m of them too.

**The two numbers.**

| Setting | Starting value | Meaning | Valid | Whose |
|---|---|---|---|---|
| `ROOM_WIDTH_LIMIT` | 1,000 m | The farthest apart two members of one room may be: past it, someone is put out | finite, at least `LINK_DISTANCE`, at most `REACH_LIMIT` | The owner's 1 km (2026-11-14); a setting of its own, and the bound by the reach (finding 6.7, check 3), the designer's |
| `ROOM_WIDTH_MARGIN` | 100 m | How far under the limit a room stops taking people, and how far under it someone put out must come back to be cleared. The limit less the margin is the **take width**, 900 m | finite, 0 or more, and the take width at least `LINK_DISTANCE` | That there is a margin: the lead's default. That it works on the way out too: the lead's choice, 2026-11-15. Its size: the designer's |

- **Width** is the largest distance between two members, true positions, by `distanceM`. Equal counts as within, as everywhere in spec 001.
- **Every member counts in where the room is, app open or closed** (kept; every check confirmed it): a member with the app closed stands where they last reported for 30 minutes (`packages/shared/src/eligibility.ts`), and the size a phone is told already counts them. Open apps decide only who keeps the room when the limit parts it (sentence 3, section 9). Its cost is in section 9: one phone in a pocket holds a room's edge.
- **What the margin gives** (lead's choice, 2026-11-15, from finding 1, check 3). 100 m on the way in and 100 m on the way out. A person is taken within 900 m; once in, they are put out only past 1 km; once put out, they are cleared only within 900 m again. So every change of side needs readings that cross the whole 100 m. A phone at a true 1,005 m whose readings swing between 985 and 1,025 m is out a minute after its first long reading, where the third version let each short reading start the minute over and kept the room 1,005 m wide for good.
- **What it still leaves.** A person whose readings swing by more than 100 m, past 1 km and within 900 m in turn, starts a new minute after each return within 900 m, so the room can be over 1 km wide for longer than a minute. Spec 008 drops readings the phone itself says are rougher than 500 m, so readings stated to be good to 100 to 500 m are used, and those can swing that far. The first trial on phones shows how often.
- **What it costs on the way out.** One long reading of a person truly between 900 m and 1 km from someone starts a minute that only a reading within 900 m stops: a person truly at 950 m whose reading once goes past 1 km is put out a minute later, unless one of their readings in that minute comes within 900 m. That is the cost the owner accepted with the hard limit ("a phone whose position jitters at the edge can be put out", `docs/DECISIONS.md`, 2026-11-14).
- **Why 100 m.** The app asks the phone for a position good to about 100 m, and on Android with the network provider off it asks for a sharper one (`accuracyFor`, `apps/mobile/src/lib/deviceReading.ts`; `docs/DECISIONS.md`). A margin of 100 m takes the whole of one phone's stated error, both phones erring the same way, to carry a person across. It is one server setting. The first trial on phones, under both settings, is what shows whether it is right (owner, 2026-11-14).
- **The margin is used for every coming-together** (designer; check 2 agrees). What that changes for people with no room: two lone people between 900 m and 1 km apart get no room, where today they do; of three lone people in a line 600 m apart, two get a room and the third none, where today all three share one 1,200 m wide; a crowd with no rooms yet is cut at 900 m. `REACH_LIMIT` stays 1,000 m. Without the margin, a room cut from a crowd is a full 1 km wide and loses its end person at the first long reading.
- **The size a member is told is untouched.** `reachM` is the largest distance from the reader to the centre of any other member's privacy square, rounded up to 50 m and capped at 1,000 m, where the app says "1 km or more" (`packages/shared/src/reach.ts`). A square's centre can be 71 m farther than the member in it, so a room from about 880 m wide can read 1,000.

## 2. Where it lives, and what changes

**In the calculation of groups (`packages/shared/src/groups.ts`), with changes to the claim and the hold in the step (`packages/shared/src/room-step.ts`).** The sandbox runs `formGroups` only, so a rule the owner is to watch has to be there. The calculation is handed who is in which room, who is held for width, who has the app open and each member's draw score; it stays pure.

### 2.1 What the calculation is handed, and gives back

```ts
// packages/shared/src/groups.ts
export interface GroupParameters {
  // …today's four, and:
  /** `ROOM_WIDTH_LIMIT`: the farthest apart two members of one room may be. Valid: finite, at least `linkDistanceM`, at most `reachLimitM`. */
  readonly roomWidthLimitM: number;
  /** `ROOM_WIDTH_MARGIN`: how far under the limit a room stops taking people, and how far under it someone held for width must come to be cleared. Valid: finite, 0 or more, leaving a take width of at least `linkDistanceM`. */
  readonly roomWidthMarginM: number;
}

/** What calculation 2 is told about the rooms that exist now. An id that is not among the users, or is in no room, is ignored wherever it appears. */
export interface RoomsNow {
  /** Each user who is in a room, with that room's rank: 0 for the room `claimFor` ranks first (earliest `beganAtMs`, then lowest counter), 1 for the next, and so on. Two users of one rank share a room. A user who is absent is in no room. */
  readonly roomRankOf: ReadonlyMap<string, number>;
  /** The users whose hold, carried from the last calculation, is for width. */
  readonly heldForWidthIds: ReadonlySet<string>;
  /** The users with any hold carried from the last calculation, for width or not: those already on their way out of the room they are in. Holds every id of `heldForWidthIds`. */
  readonly heldIds: ReadonlySet<string>;
  /** The users with the app open (live). */
  readonly liveIds: ReadonlySet<string>;
  /** Each room member's draw score in their room, `evenSplitScore(seed, roomId, userId)`. When absent, as in the sandbox, the lower id stands in for it. */
  readonly drawScoreOf?: ReadonlyMap<string, number>;
}

export interface GroupsResult {
  // …today's two, and:
  /** The users the width limit holds out of the room they are in at this calculation: each one rule C puts out now, and each one handed in as held for width who is not back (section 2.2 C). Listed by id. Empty when no rooms are handed in. */
  readonly outForWidthUserIds: readonly string[];
}

export function formGroups(
  users: readonly EligibleUser[],
  parameters: GroupParameters,
  rooms?: RoomsNow,
): GroupsResult;

/** `formGroups` with every distance taken from `measure`, each pair at most once below the table's ceiling. For the probe and the tests; `formGroups` is this with `distanceM`. */
export function formGroupsWith(
  users: readonly EligibleUser[],
  parameters: GroupParameters,
  rooms: RoomsNow | undefined,
  measure: (a: EligibleUser, b: EligibleUser) => number,
): GroupsResult;
```

- **A rank, not the counter** (finding 7, check 3; designer). The third version handed in each room's counter and called counter order age order. `claimFor` ranks by `beganAtMs` first and the counter second (`room-step.ts:449-453`), and `beganAtMs` is the wall clock, so the two disagree if the clock steps back. The step now ranks the rooms with `claimFor`'s own comparison and hands in the rank.
- **`liveIds` is back** for the owner's rule that the side with more than half the open apps keeps the room (2026-11-15; section 2.2 C, the second pass).
- **`heldIds`** is new (designer, from check 4's older list): rule C's second key puts first whoever is already on their way out for any reason (section 2.2 C).
- **`drawScoreOf`** breaks a tie in rule C by the even split's own score (finding 3, check 3; section 2.5).
- **`outForWidthUserIds` replaces `putOutUserIds`.** It carries the flag of section 2.4, so the step reads one list for the count, the hold's start, its flag and leaving when free, and carries nothing of its own from one calculation to the next.

### 2.2 The calculation, precisely

`W` is the limit, `T` the take width, `L` the link distance. A member is **held** when they are in `heldForWidthIds` and in a room; **on their way out** when they are in `heldIds` and in a room, held for width or not. "Not held" always means not held for width.

**A. The free run.** Run today's calculation exactly as it is, with no limit. If no group of its result is wider than `T`, that result is the answer; nobody is put out, and the users out for width are the held members whose free-run group holds no member of their room who is not held (lead's choice, 2026-11-15, from finding 1, check 4). So every result is today's wherever nothing has to be refused. How "wider than `T`" is found is in section 5.

**B. Parts.** Otherwise each room's members are divided into **parts**:

1. The members the free run put in one group are a part: the room-mates who would be together if there were no limit (finding 1, check 1).
2. **One exception** (break 1, check 2, with one change; its terms settled by the designer, finding 6.4, check 3). A member who is the only one of their room in their free-run group, by any step, and is more than `T` from some member of that group, so that it cannot take them, is **excepted**. Their **nearest room-mate** is the nearest other member of their room whom the free run placed in some group, by the table's distance, the lower id on a tie; room-mates the free run left unplaced are passed over. If that room-mate is in a part of two or more as point 1 made it, the excepted member goes with that part, provided they are within `W` of every member of it as point 1 made it. If that room-mate is excepted too, the two are one part, provided they are within `W` of each other, and such pairs chain; a member who comes in through a chain is checked against the part too, as section 7 now says. In every other case, a room-mate alone of the room in a group that can take them, a condition that fails, or no room-mate placed, the member stays a part of one.

A part of one is treated from here on as a person with no room; a member the free run left unplaced is one.

- *Why the exception.* A member beside a crowd that cannot take them falls back on their own room. Without it a newcomer on their room's far side is taken first and the member is then refused by both (cases 25 and 25a).
- *Why "cannot take them" and not "the group is wider than `T`".* A member who stands in the middle of another room that is itself 950 m wide is within `T` of everyone there. By the wider wording they would be counted back into their old room, tested together with it, refused, and never moved: what finding 4 of check 1 set right would be wrong again for every room between 900 m and 1 km wide. Case 26a holds it.
- *Why the condition on `W`.* Without it a member who walked 1.5 km off into a crowd is counted back into their old room and starts conflicts there (case 25b). For a held member the condition stays at `W` (designer): one counted back is then judged at `T` in rule C, so they are put out again unless within 900 m of everyone there.
- *What it still does* (finding 8, check 2): a walker is tested together with any room-mate the free run put in the same group, one who stood still 300 m off and was joined to that crowd by the widening search included. If that room-mate does not fit the crowd, the walker is refused by the crowd they stand in and the two become a group of their own. Rare; accepted.

**C. Who stays** (owner, 2026-11-14: the farthest out are put out; the order is the lead's choice, 2026-11-14, from finding 2, check 2, with the changes marked). For each part of two or more:

- **A conflict** is a pair of its members more than `W` apart, or more than `T` apart when either of the two is held (lead's choice, 2026-11-15, from finding 1, check 3).
- **While a conflict is left among those staying, one member who has a conflict with someone staying is put out,** the first in this order:
  1. held;
  2. on their way out for another reason, in `heldIds` (designer, from the older list, check 4: the sixth way, below);
  3. the larger total of distances to every member of the part, summed in id order once, before anyone is put out, and rounded to the whole metre (designer, from finding 3, check 3);
  4. more conflicts with those still staying;
  5. the higher draw score, `drawScoreOf` (designer, from finding 3, check 3);
  6. the lower id.

  *Why the second key.* A room parted by walking into two halves of two open apps each goes to one half by the even split's draw, and the other half is on an ordinary hold for a new room. If newcomers then stand between the halves, each within 50 m of the next, the halves are one gathering again and a conflict. Without this key the totals decided, and when the half that kept the room was the farther, it was put out and the half the draw had sent away took the room back: a sixth way a newcomer could cost a member their room (older list, check 4). With it, the half already on its way out goes first, keeps the start of its hold (its destination, a new room, is unchanged), and leaves on time. Its cost: someone walking off to another room who is still tied to the gathering is put out first when anyone of their room is too far from them, which only names a person who was leaving anyway. Conflicts stay at `W` for people on an ordinary hold; only the held for width are judged at `T`.
- **Counting** (lead's choice, 2026-11-15, from finding 5, check 3). One pass over the part's pairs makes every total and every member's first count of conflicts. When someone is put out, each member still staying who had a conflict with them has their count lowered by one. Nothing is counted again from scratch. "Has a conflict with someone staying" is a count above 0.
- **The taking back.** Then, once, taking the people put out in the reverse of the order they went, each is taken back if within `W` of everyone staying, or within `T` if they are held, those taken back before them included (designer, finding 6.1, check 3). So everyone put out is more than `W` from someone who stays, or more than `T` if held, and those who stay have no conflict among them.
- **One left staying.** Those staying, if two or more, are the part's **kept members**. If one is left staying, they are a person with no room for this calculation, are not put out, and are still counted for their room.
- **When those put out would take more than half of the open apps** (owner, 2026-11-15: "The side with more than half the open apps keeps the room"). A room's **counted members** here are its members who are not held and have the app open, or, if none of them has, all its members who are not held: the claim's count (`sharesOf`, `countedSizeOf`) with the held left out.
  - *The trigger.* If more than half of the room's counted members are among the people the first pass puts out of a part, counted after its taking back, the part is worked again from the start of this rule with one more key after the first two: those the first pass did not put out (its kept members, or the one it left staying alone) go before those it put out (designer, finding 2 and question 5.1, check 4).
  - *The proviso* (lead's choice, 2026-11-15, from finding 2, check 4). The second pass's answer is taken only if those it does not put out, its kept members or the one it leaves staying alone, hold more than half of the room's counted members. Otherwise the first pass's answer stands. There is no third pass.
  - *Why the proviso.* With three or more sides the trigger adds up people put out on different sides. Without it, a room in three clusters along a 2 km street, one open app each, went to one far end and was taken from the middle, whom no rule of the owner's puts out; and in two dimensions a centre with two open apps lost the room to one outer member with one (finding 2, check 4). With two sides the proviso never bites: when the side put out holds more than half, the second pass keeps that side.
  - Because the held are left out of both numbers, a side put out at an earlier calculation stays put out, whatever opens or closes since, and whoever walks over to it is put out with it (designer; check 4 asked that the lead see it as a choice: section 7, item 8).
- **Back, and out for width** (lead's choice, 2026-11-15, from finding 1, check 4). A held member is **back** when they end as a kept member of a part of their own room whose kept members include a member of their room who is not held. A part made only of held members is not their room: people put out together who step out of the gathering stay put out. The users **out for width**, listed in `outForWidthUserIds`, are everyone rule C puts out, in any part, and every held member who is not back: for example one the free run left unplaced, one alone of their room in their gathering and not counted back by the exception, one put out again, one left staying alone, and those standing only with others put out. Everyone else in `heldForWidthIds` is cleared.
  - *Why.* The fourth version counted a part of held members as their room. Two people put out together who stepped more than 50 m from the last person chaining them in made a step-1 group of their own, which the free run never merges back; they were back, counted again, and in an exact half-and-half they took the room by the even split's draw, then lost it at the next reading that chained them in again. The owner's no-draw held only while the far half stayed chained in for a whole minute, and the room could switch halves for as long as one half wobbled across 50 m (finding 1, check 4).
  - *Its cost.* If every member of the room who is not held leaves or times out within that minute, the held leave too and begin a new room rather than keep the old one.

Those out for width are treated from here on as people with no room.

**D. Companies.** Each part's kept members start as one **company**; everyone else starts as a company of one. A **join** of two people in different companies is accepted only if every person of one company is within `T` of every person of the other, and the two companies then become one. A refusal is remembered for those two companies and whatever either grows into, to the end of the calculation. Two people in one company always join. Every company is at most `W` wide: its kept members are within `W` of each other and everyone else in it was taken at `T`.

- *A link whose set is too small to be a group* (finding 6.6, check 3; designer). With the owner's `MIN_ROOM_SIZE` of 2 every linked pair is a group, so nothing turns on it. With 3 or more, which the sandbox lets the owner set, two people who link and make no group stay one company for the rest of the calculation: each then joins a group only where the other fits too. It is not undone: people who stand together are taken together, as sentence 4 says of arrivals.

**E. The second run.** Today's steps are run again from the start, with every join asked of the companies.

- *Linking* (step 1 at `L`, step 2b at the pass's `d`): a pair within the distance is put in one set only if its join is accepted. Sets of at least `MIN_ROOM_SIZE` are groups, all founding members, as today.
- *Joining* (step 2a): each unplaced user tries the groups that have a founding member within `d`, each group once, at its nearest founding member, nearest first (lowest id on a tie), and joins the first whose company accepts theirs. Today they try only the nearest (kept from the first version: a lone person the nearest room cannot take may join a farther one). Users are taken those in a room first, then those in none, each by id.
- *The order pairs are tried in*, in each linking. People are put in two orders first. Kept members: by room rank, then the sweep. Everyone else: those in `roomRankOf`, whatever B and C made of them (a part of one, put out, held, the one left staying), before those in none (break 3, check 2; finding 6.3, check 3), then the sweep. Then:
  1. pairs of two kept members: for each kept member in order, their pairs with every later one. So a pair of two rooms comes by the older of the two, then the other, and the oldest room is offered every neighbour before a younger room is offered any;
  2. pairs of two people who are not kept members: for each in order, their pairs with every later one;
  3. pairs of one of each: for each person who is not a kept member, in order, their pairs with the kept members in order.

  The **sweep** orders people west to east by longitude, then south to north by latitude, then by id (finding 4, check 2). Longitude comes first because of how fixtures are made: on a line `positionAt` builds due east or west, longitude is strictly ordered at any latitude, while latitude falls away on both sides of the starting point. Each of the three is a double loop over people already in order: no list of links is built or sorted.

Roles and distances (founding member, formation distance, join distance) come out of the second run's own steps, as today.

**What this gives.** No group is wider than `W`. A join between a room's kept members is never refused, and nobody is accepted beside any of them without being within `T` of all of them. A person in a room is asked before a person in none wherever the two compete in one step, so the last of a room to cross in a merge does not lose their place to a newcomer who arrives the same way. People with no room settle among themselves before they try a room. The result does not depend on the order of the input.

**What it does not give**, each accepted:

- A newcomer linked in step 1 is asked before a member of another room who joins the same group at a later pass (break 3, check 2). This is ways 4 and 5 of section 1. A cure is offered to the lead in section 7, item 9, and not taken.
- People who are within the pass's distance of each other settle together; people farther apart do not. Of two friends 60 m apart who each join a crowd from 80 m away, one can be taken and the other left with nothing (finding 6, check 2).
- A member already in a room can keep two rooms from merging that would otherwise fit.
- **A newcomer can reach rule C through the exception** (finding 5, check 4). By standing where a member's gathering can no longer take that member, a newcomer makes the member excepted, and the member is counted with their room's part. Two things follow, both rare, neither costing anyone their room:
  - *A member already put out can be cleared.* Room R: p at 0, q at 10, and H, put out earlier and still held, now at 700. Room Z is a line from 745 to 1,590, so H is linked into Z's group, which can take H; nothing is too wide, and H, alone of R there, stays out for width on the way to Z. A newcomer reports at 1,605, 905 m from H. Z's group can no longer take H, so H is excepted, counted with p and q, within 900 m of both, kept, and back. H's hold is cleared and H stays in R, whose members are all within 900 m of each other.
  - *Who is picked can change,* at the one calculation where the newcomer arrives and a room's conflict first appears: the excepted member's distances count in the totals. It cannot add a conflict, since the member is within `W` of that part.

  So sentence 4 promises only that taking a newcomer never makes anyone too far apart; the fourth version's "never changes who is already on their way out for width" was untrue.

### 2.3 The step: the claim

`advanceRooms` hands `destinationsOf` the holds it already has (`state.holds`) and the seed, and `destinationsOf` calls `formGroups(eligible, input.settings.groupParameters, rooms)`, with `rooms` read after step 6a has removed the timed out (finding 7, check 3; designer):

- `roomRankOf`: the rooms of `rooms.byId`, sorted by `beganAtMs` then counter, numbered from 0, each member given their room's number;
- `heldForWidthIds`: the users whose hold in `state.holds` has `isForWidth` and who are still in a room. Step 6a removes the timed out from rooms but not from `state.holds` (`room-step.ts:716-720`), so the step leaves those out, and `formGroups` ignores any it is handed (finding 6.5, check 3). An impossible state in the step would fail every tick from then on (`docs/zones/rooms.md`), so nothing here throws on an id it does not know;
- `heldIds`: the users with any hold in `state.holds` who are still in a room, the same way;
- `liveIds`: the step's own;
- `drawScoreOf`: `evenSplitScore(input.evenSplitSeed, roomId, userId)` for each member of each room, one hash each.

A held member is still in their room at this point, which is what is wanted.

**People out for width are not counted for the room they are in** (designer; check 2 keeps it). The claim's readers of a room's counted members leave out everyone in `outForWidthUserIds`. A held member who is back counts again. The counted members are the live members not left out, or all members not left out if none of those is live. Inside the readers (finding 7, check 2):

- `liveCounts` counts the live members not left out, and `hasLiveMember` in `evenSplitKeepers` follows from it;
- the test inside `sharesOf` leaves such a member out in both of its halves, live and "none is live";
- `countedSizeOf` falls back today to `room.memberIds.size`, which becomes the members not left out;
- `countedIds` in `evenSplitKeepers` leaves them out;
- `present`, the count for the merge tag, is not touched: it counts every member of the room in the group.

So:

- **No draw is made when the limit parts a room** (owner, 2026-11-15: "No draw: the half farther from the rest is put out"). The half the limit holds out holds no counted member, and the half that stays holds all of them, which is more than half: it claims the room, and `evenSplitKeepers` never sees a pair of halves. Check 3 read `room-step.ts:398` and agreed that this needs no change to `evenSplitKeepers`. The half held out stays held out when it walks on and steps out of the gathering, because a part made only of held members is not back (2.2 C); in the fourth version it was not, and the draw then decided after all (finding 1, check 4).
- **Four friends who part two and two with one app open a side** both lose the room today when they walk apart (spec 002, "Accepted for now"). When it is the limit that parts them, the half that stays holds one of one counted member and keeps the room. Spec 002's line says so (section 2.8).
- The people out for width can never claim the room, however many open apps are among them; by the owner's rule (2026-11-15), a side that would take more than half of the open apps is not the side put out when the other side can keep more than half (2.2 C). They are sent `entered` or `left`. One corner is right and stays (finding 8, check 2): a member put out of one part who stands with another part of their own room, when that part holds most of the room and merges into an older one, is tagged with it and crosses `merged`.
- A member put out of one part can have their own room as destination, when they stand with another part of it that claims it. Then there is no hold and nothing is told (case 30c).
- **A room goes where its one awake member goes, by either path** (follows from the owner's rule of 2026-11-15). If the only person with the app open walks past 1 km while still tied to the room by the widening search, they would take all of the room's open apps with them, so the second pass keeps them and puts out the pocketed phones too far from them; they hold 1 of 1, so the proviso takes that answer. If they jump out of reach in one report, they have no gathering and no room, and the room ends as today ("One live member can decide a room", spec 002).

Nothing else in the claim changes: `claimFor`'s signature and its ranking by `beganAtMs` then counter, the keepers, the tag and `evenSplitSeed` are as on `main`.

### 2.4 The step: the hold, and the real bound

A member out for width is held like anyone whose destination is elsewhere, and stays a member, receiving messages, until the hold ends. Three things change (finding 3, check 2).

```ts
export interface Hold {
  // …as on main, and:
  /** Whether the user is out for width at this calculation (`outForWidthUserIds`). Such a hold keeps its start for as long as it lasts, whatever the destination, and its user leaves when free. */
  readonly isForWidth: boolean;
}
```

1. **A hold for width keeps its start.** In `applyDestinations` a hold keeps its `startedAtMs` when the destination is the same as before, as today, or when the hold carried on from the last calculation was for width and the user is out for width now. Today it starts again whenever the destination changes, and a person put out at a seam between two rooms could flip between "that room" and "no room" for as long as positions wobble. `isMergeKept` carries on only when the destination is the same.
2. **The flag is this calculation's list.** `applyDestinations` writes a hold in four places (finding 7, check 3): the hold itself (`room-step.ts:619`), a free user bound for a new room (`:633`), the kept tag (`:645`, a spread of the hold, which carries the flag), and the rewrite where a marked group's room begins and its other users' holds are rewritten for that room (`:677`). The first, second and fourth set `isForWidth` from `outForWidthUserIds`; the type checker forces all three. Because the list holds every held member who is not back (2.2 C), a person put out who then walks out of reach, or into another gathering, alone or together with others put out, is still held for width, with the start they had.
3. **A person out for width who is free leaves at that calculation.** Today a free user whose destination is "a new room" keeps their hold and stays a member until `MIN_ROOM_SIZE` of their marked group are free or have no room (the `freeIds` branch and the `ready` count, `room-step.ts:632-635`, `:654-657`). A person put out whose only company is someone still under their own hold would wait for that one. So a user out for width whose hold has run its time leaves their room whatever the destination, and counts as having no room for their marked group from then on (`leaveRoom`, and `roomlessIds` in place of `freeIds`). If the group's room begins at that calculation they are sent `entered`; if not, `left` now and `entered` when it begins. A destination that is an existing room is moved to, as today.

**Kept start in another gathering** (finding 8, check 3; designer). The start is kept for as long as the person is not back, wherever they stand. Someone put out at t0 who walks among another room's people at t0 + 30, and is taken by them, moves into that room at t0 + 60: 30 s after that destination first appeared, where the owner's hold, and today's code, wait a minute for a new destination. It is kept so: the change the person is in the middle of is leaving their own room, and it has lasted a minute. Check 3's other cure, keeping the start only while the person still has a conflict or is unplaced, would let each wobble between a gathering and none start the minute again, which is the seam the first point closes.

**The bound** (finding 1, check 3; lead's choice, 2026-11-15; no clock per room, as check 2 said).

- A person once put out stays put out for as long as they are not back, in a gathering with a member of their room who is not held and within 900 m of every one of their room there who stays, whoever arrives and whoever else reports. They leave at the first calculation at least `ROOM_HOLD` after the one that first put them out: 60 to 65 s at the starting values.
- Two things end it sooner: they come back so, and their hold is cleared; or the person they were too far from is put out or leaves, and they are within 900 m of everyone staying, and are taken back. A newcomer can bring about the first through the exception (2.2, finding 5, check 4).
- So **one person too far, whose readings stay more than 900 m from someone of their room in the same gathering, is out within 65 s of the calculation that first put them out,** however their readings swing between 900 m and past 1 km (finding 6, check 4: someone put out who then stands in another gathering within 900 m of a room-mate who is not held is back, and an ordinary minute starts if they are bound elsewhere). The same holds for several put out together, whether they stay in the gathering or step out of it together (finding 1, check 4). From the person's own walking, add up to one report and one tick: about 100 s.
- **The room as a whole is too wide for longer than that** in three cases: while the people who are too far apart keep changing, since each person newly put out gets a minute of their own, which is the wobble the owner's hold exists for; while one person's readings swing by more than the whole 100 m margin, each return within 900 m clearing them and the next reading past 1 km starting a new minute; and while someone who walked off as an ordinary walker waits for their new company (below).
- By how much: what a member covers in that minute and a report, about 100 to 150 m on foot, and any distance with a made-up position.
- **A walker is not held for width** (finding 8, check 3). Someone who walks out of their room's gathering altogether, into another gathering or out of reach, is not put out by rule C: they are not in their room's part. Their move is an ordinary one, as today: a minute, and up to a second minute when their destination is a new room and the person they will share it with is still under their own hold (`room-step.ts:632-635`, `:654-657`). For that time they are a member more than 1 km from the room. Widening "leaving when free" to them would change today's rule for walking away, which is the owner's; it is not done.
- **What a person can be told:** "about a minute after you are first more than 1 km from someone in your room, unless you come back within 900 m of everyone in it first". It is never sooner than a minute after the server first saw it, and for someone who stays more than 900 m off it is not later than 65 s after that.

### 2.5 Who is put out: the order, open apps, and what the owner's words do not cover

**The order of rule C** is the lead's choice (2026-11-14), from check 2: held, the larger total, more conflicts, the id. Three keys are added by the designer: "on their way out for another reason" second, from check 4's older list (2.2 C says why), and these two from finding 3 of check 3:

- **The total is rounded to the whole metre.** Check 3 found that the totals of two people are equal by arithmetic wherever no member of the part stands between them and as many of the part stand on each side: on a line, a person's total changes by the number on their left less the number on their right for each metre they move. Then rounding in the last bits of two sums decided, which is neither the owner's "farther from the rest" nor a draw. Whole metres make those equal, and below a metre nobody's position is known anyway.
- **The draw score decides between people still equal.** It is `evenSplitScore`, the score the even split already gives each member from the server's secret seed, the room's id and the member's id (`even-split.ts`); the higher score goes first, as the lower score keeps a room in an even split. Check 3 proposed the room's keeper; the keeper is one person per room, and rule C needs to order any two members, so the score each member has is used instead. The lower id stays as the last key, for the sandbox, which has no seed, and for two equal scores.

**When two halves come out equal** (finding 4, check 4). The fourth version told the owner that when nobody of the room stands between two equal halves, neither is farther and the even split's draw picks. Both halves of that are true only in part:

- *Halves tie only in special layouts.* Two halves come out equally far, to the metre, only when the room's people in that gathering stand in one straight line, each half spread along the line between the halves, or when the two halves mirror each other. Anywhere else how each half stands decides which is farther, even by a metre. With section 3.4's four friends, a at 0, b at 3, c at 1,050 and d at 1,054 on one line, the inner two tie and the score picks. Put b 3 m north of a instead, side by side across the street: the totals are 2,107, 2,107.009, 2,104.004 and 2,112.004; d goes, then a and b, d is taken back, and the east pair keeps the room under every seed (check 4's walk). Real phones almost never report people in one exact line, so the score almost never decides between halves.
- *It is not the even split's draw.* When people do tie, rule C compares the draw scores of the people still tied at that step and puts out the one with the higher score. The even split keeps the half holding the lowest score of all the room's counted members. Both come from the server's secret seed, so nobody standing there can choose either, but they can pick different halves: with the four friends on a line and scores from lowest to highest a, c, d, b, the even split would keep the west pair; rule C puts out d, then a, then b against c by the score, takes d back, and keeps the east pair.

What the owner was told is corrected by one sentence in section 9 (owner's record). Nothing in the rule changes: a tie broken by the score of the person tied is the right tie-break for a rule that picks one person at a time, and it cannot be chosen by anyone standing there.

So **the third key can now be reached**: two totals equal to the metre can have different counts of conflicts. As far as I can find it still hardly ever changes who ends up put out, because the taking back puts back whoever went first without need; the one test that holds it watches the order people go in (section 4). The designer's recommendation stands to drop it (section 7, item 3); it is built as the lead chose until the lead says.

**Open apps** (decided: owner, 2026-11-15, "The side with more than half the open apps keeps the room", the last way below). Check 3 showed that rule C's totals count pocketed phones, so a side with more of them can stay while a side with more open apps is put out: one awake member and ten pocketed phones at one end, three awake members 1,050 m away at the other, held in one gathering by strangers between. The owner's stand-in rule is that people with the app closed do not count when a room divides (`docs/DECISIONS.md`, 2026-11-14). Four ways were weighed, each walked through that layout, the hall (one awake member, F, at 0; twenty pocketed phones east of F, five at 5, 6, 7, 8 and 9 m and fifteen every 2 m from 12 to 40 m; one awake member, L, 990 m west: placed by hand so that every phone is at least 1 m from 1 km from L, finding 6, check 4), and the street the owner decided on (two awake at each end, pocketed phones between):

| Way | The three and the one | The hall | The street the owner decided | Cost |
|---|---|---|---|---|
| **Everyone counts, the farthest go** (the third version) | The three go; the one keeps the room with ten phones nobody reads | L goes | The east pair goes, no draw | The side with more pockets keeps the room against most of the people reading it |
| **Only open apps count in the totals** (the lead's example) | The one and the ten go | The fifteen pocketed phones past 1 km from L go; F, L and five phones keep the room | Equal: the scores decide after all | A crowd of pockets counts for nothing in where the room is: the fifteen, on opening the app, find F, who stands among them, in another room. And the case the owner decided becomes a draw |
| **A pocket counts a fraction of an open app** | Depends on the fraction | Depends on the fraction | Depends on the fraction | Every fraction fails some layout, and none can be explained in a sentence |
| **Everyone counts, but the side with more than half the open apps stays** (the owner's, 2026-11-15) | The one and the ten go; the three keep the room | L goes | The east pair goes, no draw | People who stood still with the room can be the ones moved, when the people who drifted off hold most of the open apps |

The owner chose the last, the designer's recommendation. Of the owner's three rules here, the farthest out are put out, closed apps do not count when a room divides, and no draw on exact halves, it keeps all three wherever they agree; where the first two disagree it follows the rule for dividing, which spec 002 already applies when people simply walk apart ("One live member can decide a room"). It is built as the second pass of rule C, with the lead's proviso (2.2 C). It costs about 25 lines in `width.ts`, `liveIds` in `RoomsNow`, and at most a second pass over one part (section 5).

**What the owner's words do not settle: three or more sides** (finding 2, check 4). "The side with more than half the open apps keeps it" says nothing when no side has more than half, as with a room in three clusters along a 2 km street. Then the proviso keeps the first pass's answer, which is "the farthest out are put out", and the claim gives the room to whichever group holds more than half of the counted members left; with the far sides left out of the count, that can be a side with fewer open apps than a side put out (section 7, known and not cured).

**Walked through section 3, the order gives what a person standing there would expect, with these exceptions:**

- **The person picked first goes even if someone else has since moved farther out.** This is the first key, and the owner's words, "the farthest out", do not cover it. It is kept (lead's choice, 2026-11-14): it is what stops a newcomer, or anyone's next report, from changing who goes, and what bounds the time.
- **When exactly one pair is too far apart**, the one farther in total from everyone goes, and that can be the person who stood still at the thin end while someone at the crowded end took a few steps. The owner accepted this cost.
- **Three people at 0, 1,000 and 1,003 m:** the one at 0 goes, who is the farthest from the others and stood still, and the two in the east stay, 3 m apart. Covered by the owner's words; said here because it reads oddly.
- **When the far side holds more than half of the open apps**, the near side goes (owner, 2026-11-15).
- **Someone already on their way out goes before anyone farther out** (the second key): they were leaving anyway.
- **It is greedy.** It puts out the person with the largest total first, which can be one more person than the least possible; the taking back cures the plain cases.

**Why not "the one who moved".** The step cannot tell: it keeps no positions between calculations. A "stood here since" time kept by the server would tell it for moves larger than a phone's error. Not built.

### 2.6 People with no room are ordered by one sweep

Kept from the second version (the second saving of check 1): one sweep in place of the first version's fixed squares. The sweep only ever decides between people who are not kept members of a room at the same calculation, which is a server restart, a few arrivals inside one tick, and the sandbox with its memory off. What it loses, both only there: the cut can move when people shuffle, and a thin line of walkers that the sweep reaches before a dense crowd can use the width up, so that the crowd's far corner starts a room of its own.

### 2.7 What a person is told

Nothing in the protocol changes. Someone put out is sent `left`, and reads the page for no room; or `entered` with another room, an empty conversation and a new name; or, when their only company is still held, `left` and then `entered` some seconds later. By the owner's rule on open apps (2026-11-15) the near side of a room the limit parts can be the side moved, and its people read the same. The room is sent `members` with who left. Someone refused is answered "no room" in their reply. Rooms that do not merge are sent nothing, and a merge called off by a newcomer is sent nothing either: the younger room's people were never told it was coming. A person whose readings swing is told nothing until they leave; what they read when they leave is the same. The app's sentence for no room reads as false to a person standing beside a room; the wording is a question for the lead (section 7, item 1), and if the lead takes it the app's wording file joins this change.

### 2.8 Files

One builder, one branch, no hub file, no change to the protocol. About 900 lines of code and 2,100 of tests.

`packages/shared/src`:

- **`pair-distances.ts`** (new; finding 5, check 2): every distance of one calculation, measured at most once, and the only file of the calculation that measures.
  ```ts
  /** The most users whose distances are kept in a table: above it every asking measures again. */
  export const PAIR_TABLE_MAX_USERS = 3_000;
  export interface PairDistances {
    /** The distance between the two users, by their indices in id order. */
    between(indexA: number, indexB: number): number;
    /** How many distances were measured, and how many were asked for, for the probe and the tests. */
    readonly measured: number;
    readonly asked: number;
  }
  export function pairDistances(
    users: readonly EligibleUser[],
    measure: (a: EligibleUser, b: EligibleUser) => number,
    maxUsers?: number,
  ): PairDistances;
  ```
  The index of a user is their place in id order, the free run's order, and the second run's sweep is an array of those indices, so both runs read one table. The table is a `Float64Array` of n(n−1)/2 entries; the pair `i < j` is at `i × (2n − i − 1) / 2 + (j − i − 1)`; −1 means not measured yet, since a distance is never negative (finding 6.9, check 3; designer). Everything it answers is the measure's own number (`docs/zones/shared.md`).
- **`width.ts`** (new): rule C.
  ```ts
  /** Who of one part of a room stays and who is put out, by section 2.2 C. Handed indices, ids and the table, never a position. */
  export function whoStays(
    part: {
      /** The part's members, as indices in id order. */
      readonly memberIndices: readonly number[];
      /** Held for width. */
      readonly heldIndices: ReadonlySet<number>;
      /** On their way out for another reason (in `heldIds`, not held for width). */
      readonly onWayOutIndices: ReadonlySet<number>;
      readonly liveIndices: ReadonlySet<number>;
      /** Each member's draw score, or null to let the id stand in. */
      readonly drawScores: ReadonlyMap<number, number> | null;
      /** Their room's counted members and whether it has a live one, the held left out both times, for the second pass. */
      readonly roomCounted: number;
      readonly roomHasLive: boolean;
    },
    ids: readonly string[],
    limits: { readonly limitM: number; readonly takeWidthM: number },
    distances: PairDistances,
  ): { readonly kept: readonly number[]; readonly leftAlone: number | null; readonly putOut: readonly number[] };
  ```
  `putOut` lists people in the order they went, so a test can see the order; `leftAlone` is the one left staying alone, if any; `outForWidthUserIds` is listed by id.
- **`group-views.ts`** (new; finding 6 and question 5.3, check 4; designer): what the sandbox draws and what tests read off a result. It is not part of the calculation: `formGroups` never calls it, and it measures with `distanceM` itself, so the rule that only `pair-distances.ts` measures is about the calculation's files (`groups.ts`, `group-steps.ts` if made, `width.ts`, `companies.ts`), which case 38 holds.
  ```ts
  /** The two users of a group farthest apart, and how far. Returns `null` for fewer than two. */
  export function farthestPair(users: readonly EligibleUser[]): { readonly userIdA: string; readonly userIdB: string; readonly widthM: number } | null;
  /** The pairs of users within `linkDistanceM` of each other whom `result` puts in no common group. */
  export function partedPairs(users: readonly EligibleUser[], result: GroupsResult, linkDistanceM: number): readonly (readonly [string, string])[];
  ```
- **`companies.ts`** (new): section 2.2 D, as a union-find over the users' indices, handed the table and never a position.
  ```ts
  export interface Companies {
    /** Joins the two users' companies if every person of one is within the take width of every person of the other, or they are one already. Returns whether they are one now. */
    join(indexA: number, indexB: number): boolean;
  }
  export function createCompanies(userCount: number, keptParts: readonly (readonly number[])[], takeWidthM: number, distances: PairDistances): Companies;
  ```
  The memory of a refusal is, at each company's root, the set of roots it is refused with. When two companies become one, the smaller set is folded into the larger, and in the set of every company named in it the old root is replaced by the new one: both directions, or a refusal is forgotten from the other side (finding 7, check 2).
- **`groups.ts`**: the two parameters, checked in `checkGroupParameters` and added to `STARTING_GROUP_PARAMETERS`; `formGroups` and `formGroupsWith` as section 2.1. `linkIntoGroups` and `joinNearestGroup` are written once, work on indices and the table, and take the test to ask, so the free run hands them one that accepts everything. It no longer imports `distanceM`: only `pair-distances.ts` measures, through the measure it is handed. If the file would pass 500 lines, those two steps move to a new `group-steps.ts`. In the linking loop a pair is asked "already in one set?" before it is measured, not after.
- **`room-step.ts`**: sections 2.3 and 2.4. `destinationsOf` takes the holds and builds `RoomsNow`; `Placed` gains `outForWidthIds`; `Hold` gains `isForWidth`.
- **`index.ts`**: the new exports, `formGroupsWith` among them. Tests beside each file.

What a builder would get wrong from a shorter text (finding 6, check 1; finding 7, check 2; findings 6 and 7, check 3):

- Two users with no room are not room-mates: a user absent from `roomRankOf` is in no room, and two absent values are never compared as equal. An id in `heldForWidthIds`, `heldIds`, `roomRankOf`, `liveIds` or `drawScoreOf` that is not among the users is ignored, never thrown on.
- Rule C: held for width first, then anyone else on their way out. The total is summed in id order over the whole part, once, then rounded with `Math.round`. The counts of conflicts are made once and lowered as each person goes, never counted again. A pair is a conflict past `T` when either of the two is held for width, past `W` otherwise, an ordinary hold included. The taking back runs once, in reverse, and those taken back count as staying for the next; a held person is taken back only within `T`.
- The second pass (designer, question 5.1, check 4): it runs at most once. Its trigger counts those the first pass puts out after its taking back. Its extra key puts first those the first pass did not put out, its kept members and the one it left staying alone alike. Its answer is taken only if those it does not put out, kept or left alone, hold more than half of the room's counted members; the held for width are left out of every number of it.
- "Back" is a kept member of a part of their own room whose kept members include someone of that room not held for width; every held member who is not back is out for width, the unplaced ones and those standing only with others held included.
- The exception of 2.2 B is for a member the free run put in that group by any step, linking included; "their nearest room-mate" is among the room-mates the free run placed; "the part of their nearest room-mate" is that part as point 1 made it.
- In the joining step a group is tried once, at its nearest founding member, and the order of users (in a room first, then by id) now decides who gets a last place. Today it decides nothing.
- The check of width decides nothing by a cheaper measure: section 5.
- A fixture whose result depends on the sweep is a line built due east or west with `positionAt`, its users at least 1 m apart along it. A line built northward from a point that is itself a user is not safe: the point keeps its longitude to the last bit and the users built from it need not.
- A literal of `GroupParameters` stops compiling wherever one is written: `SPEC_PARAMETERS` and the second literal in `packages/shared/src/groups.test.ts` (`:28`, `:469`), `parseRoomConfig` in `apps/server/src/config.ts`, two in `apps/server/src/config.test.ts`, and `readParameters` in `apps/sandbox/src/parameter-form.ts`.
- **Every whole-result `toStrictEqual` in `packages/shared/src/groups.test.ts` gains `outForWidthUserIds: []`** (about a dozen, from `:186` to `:302`); the ones that compare only `groups` or `unplacedUserIds` do not.
- Three existing fixtures move: spec 001 case 2's line of 30 is 1,160 m long and is redrawn 20 m apart; case 8's pair stands exactly on the take width and moves to 880 m; case 13 is rewritten. A search of the test files for a user placed between 850 and 1,100 m finds only case 8's pair and case 11's user at 850 m, who still fits. A case that raises the limit raises the reach with it.
- Every new step test and the probe pass `evenSplitSeed`. A test that builds or compares a whole hold gains `isForWidth: false`.
- `width.ts` and `companies.ts` are handed indices, ids and the table, never a position, so they cannot measure; `groups.ts` reads positions only for the sweep and the check of width's four extremes. Case 38 holds it. `group-views.ts` measures for itself and is never called by the calculation.
- A user's place in the sweep is not their index in the table: the sweep is an array of id-order indices. Case 13, whose ids sort against the sweep, catches a builder who mixes them; case 38 cannot, since its ids sort with the sweep.

`apps/server/src`: `config.ts` (`ROOM_WIDTH_LIMIT_M` and `ROOM_WIDTH_MARGIN_M`, named in the header, read in `parseRoomConfig`, checked through `checkRoomSettings`), `config.test.ts`, the new case file `handlers/rooms.width.test.ts`, and the warning of section 5 in `handlers/rooms.ts`: `recalculate` reads `start.clock.now()` before and after `advanceRooms`, and a small exported function, `slowCalculation(durationMs, userCount)`, returns the fields of the line or nothing, tested beside it with 250 and 251 ms.

`apps/mobile/src`: nothing, unless the lead takes the sentences of section 7, item 1; then `wording.ts` and its test.

`apps/sandbox`: two inputs beside the four. A tick box, "Remember who is together, as the server does", on at the start, and a button, "Forget who is together": with it on, the page hands `formGroups` the groups of the last result as the rooms, every dot as live, and nobody as held (a small tested module, `src/room-memory.ts`). **A group of the new result takes the number of the room it holds more than half of, the older if two; any other group is a new room with the next number** (finding 6.8, check 3; designer), so the cut the owner watches does not jump when one dot is dragged and moves only when most of a room does. Each group's label gains its room's number and its width, a thin line joins its two farthest dots, a dashed line joins two dots within the link distance that share no group, and a dot out for width gets a ring. All of it comes from `packages/shared` (`farthestPair` and `partedPairs` in `group-views.ts`, and `outForWidthUserIds`): the page measures nothing itself, and `docs/zones/sandbox.md`'s sentence becomes "every distance the page shows comes from `packages/shared`". The page has no hold and no closed apps, so what takes a minute on a phone happens at once there, and the first key and the open-app pass never apply; one sentence on the panel says so.

`scripts/room-step.probe.ts`: its line of 200 users is 8 km long and would now be nine rooms, so it becomes a lattice 600 m across; its header's "each half shares exactly half … so neither claims it" has been untrue since the merge change and goes; it gains section 5's layouts and calls `formGroupsWith` with a measure that counts.

Docs, by the builder on the same branch:

- **The three that carry the draw, and must not after this change** (lead's choice, 2026-11-15, from finding 3, check 3). Each in these words, or as near as the file's voice needs:
  - `docs/TEAM-BRIEF.md`, "How rooms work", line 23, after "When a room parts into two exact halves, one half, drawn at random, keeps it.":
    > A room is never wider than 1 km. When its people spread past that, it parts there, and the side with more than half of the people who have the app open keeps it; when the two sides are exact halves there is no draw, and the half farther from the rest of the room is put out (the owner, 2026-11-14 and 2026-11-15).
  - `docs/specs/002-core-loop.md`, rule 6c, after "Three equal parts, a half whose other half is scattered, and halves of one counted member claim nothing.":
    > A user the width limit holds out of their room (spec 001, calculation 2, `outForWidthUserIds`) is not a counted member of it. So when the limit parts a room into two exact halves there is no draw: the half it holds out holds no counted member, and the half that stays claims the room as more than half.

    and in the parenthesis of whose each part is: "That a room the 1 km limit parts is not drawn is the owner's, 2026-11-15 ('No draw: the half farther from the rest is put out')." Its "Decided questions" entry on the even split gains: "except when the 1 km limit parts the room: then there is no draw, and the half farther from the rest is put out (the owner, 2026-11-15)".
  - `docs/zones/rooms.md`, the even-split invariant at line 150, a new sentence after its first:
    > Users out for width (`outForWidthUserIds`) are left out of the counted members before halves are looked for, in `liveCounts`, `sharesOf`, `countedSizeOf` and `countedIds`, so a room the width limit parts is never drawn: the half that stays holds every counted member (the owner, 2026-11-15). `present`, the tag's count, still counts everyone. Proof: the step's "the limit decides, not the draw" under both seeds, seen to fail with the leaving out removed; spec 002 case W5.
- `docs/specs/001-room-clustering.md`: Priorities (the sentence that the reach limit does not bound a group); Parameters, with the limit's bound by the reach; calculation 2, with what it is handed and section 2.2; the sentence that the calculations read no earlier result; cases 2, 8 and 13 and the new ones; under "Accepted trade-offs", "A group can be wider than the reach limit" goes and section 9's costs come in; "Not in this spec" loses "or width"; Sandbox.
- `docs/specs/002-core-loop.md`, besides rule 6c: rule 6e (the hold for width, its start, its flag, being cleared only within 900 m, and leaving when free), the W cases, and "Accepted for now". Its line "An even split is drawn only when each half has two counted members, so four friends who part two and two with one app open a side both lose the room" gains "when they walk apart; when the 1 km limit parts them, the half that stays keeps it". Three of its lines now stop at the limit and say so: "Size does not count" (two people carry an old room into a crowd only if each of them is within 900 m of everyone in it), "A room can be brought to a group that never walked to it" (that member must be within 900 m of every member of the group), and "People can bounce once" (only among people who fit together). "One live member can decide a room" gains section 2.3's last point. A new line names ways 4 and 5 of section 1, and another says that a room the limit parts three or more ways, none holding more than half of the open apps, can go to a side with fewer open apps than a side put out (section 7).
- **Old rooms.** In these words, into spec 002's "Accepted for now", "How rooms work" in `docs/TEAM-BRIEF.md`, and "Where it meets the decisions" in the board's spec, `docs/plans/specs-intake/owner-01/04-oldest-rooms-board.md`:

  > An old room can no longer grow past 1 km by absorbing others. Rooms that meet become one only when everyone of one is within 900 m of everyone of the other; otherwise they go on side by side, each with its own age. So at a gathering wider than that the oldest room is not the gathering's one room, a younger room beside it never takes its age, and the oldest room can be the small one in the corner.

- `docs/TEAM-BRIEF.md`, "How rooms work", besides line 23: "There is no maximum size" becomes "There is no maximum number of people, but a room is never wider than 1 km", and "up to about 1 km" becomes "up to about 1 km, and joins only a room whose people are all within 900 m of them".
- `docs/zones/shared.md`, `docs/zones/rooms.md`, `docs/zones/sandbox.md`: the invariants of sections 2.2 to 2.4; the pair table, and that only it measures, in place of "every pair is measured in step 1, and the unplaced are measured again on every pass"; in `rooms.md`, the warning line, and that the handler calling `slowCalculation` is held by no test.
- One sentence for whoever specifies what a person with no room is told: a person can be counted among many people close by and still have no room, beside a room that cannot take them.

## 3. The walks

All worked by hand through section 2, starting values (limit 1,000 m, take width 900 m, link 50 m), with the owner's rule on open apps (2026-11-15). Nothing was run. A place on a line is in metres east of its start, negative for west. "Told" is what a phone is sent; a refused person's reply says no room.

### 3.1 Sentence 4, against every layout found

| Layout | Who ends where | What each is told | The sentence |
|---|---|---|---|
| A and B together; C at −700 in their room through the widening search. D arrives at 420. (Check 1.) | The free run puts all four together, 1,120 m wide. A, B and C are one part and one company. D is refused: 1,120 m from C. Had D come at 150, D would be taken and nothing else would change. | D: no room. Others: nothing. | Holds |
| B and C, 900 m apart, are a room. A arrives 300 m beyond B. (Check 1.) | A's pair with B is refused, 1,200 m from C. B and C pair at the last pass as before. | A: no room. B, C: nothing. | Holds |
| A crowd with one member far out to the west; people arrive on the east side. (Check 1.) | Each arrival is taken only within 900 m of everyone, the far member included. The others form a room of their own once two stand together. Arrivals who stand together at one calculation are taken together or not at all. | `entered` and `members`; or no room, then `entered` with a new room. The far member: nothing. | Holds |
| Room R is p at 0, q at 10, m at 700. Room Z is a line from 745 to 1,625, and m is 45 m from its end. n arrives at −250. (Break 1, check 2.) | The free run links m into Z's group; m is 925 m from Z's far end, so Z cannot take them; their nearest placed room-mate, q, is in a part of two, and m is within 1 km of p and q: m goes with that part. n is refused, 950 m from m. m is refused by Z and joins p and q at the pass of 800, as at every calculation before n came. | n: no room. Everyone else: nothing. | Holds |
| R is A at 0, B at 1,005, m at 480. B is being put out. 30 s later n arrives at 529 and is taken. (Break 2, check 2.) | With n a member the totals would name A. B is held and still too far from A, so B goes first, and then nobody is too far. A is never held. B leaves at the end of the minute B was given. | n: `entered`. B: `left`. A, m: `members`. | Holds |
| The same, but B walks back to 995 while n has been taken at −100. | B is held, and 995 m from A is more than 900: B stays put out, whoever arrived. Had B come back to 890 from A and within 900 m of n, B would be back. | B: `left`. | Holds |
| X, the older room, from 0 to 860 with two of the younger room Y, already merged in, at 870 and 880. The last of Y, y3, follows at 899 with the merge's tag kept. n arrives at −5, earlier in the sweep, 904 m from y3. (Break 3, check 2.) | Both are linked to X. y3 is in a room and is asked first: 899 m, taken. n is then refused. y3 crosses by the merge. | n: no room. y3: `merged`. | Holds |
| A like layout in which y3 fits X but stands 60 m from its nearest member, and so would join X at a later pass. | n is linked in step 1 and is taken first. y3 is refused, has no destination, loses the tag and is out a minute later. | y3: `left`, near the friends who carried the conversation across. | Outside it: way 5 of section 1 |
| A newcomer stands within 50 m of a member who has no room-mate within 50 m. | Today's rule, unchanged: the two are a group of their own, and a minute later the member is in a new room with the newcomer. | The member: `entered`, an empty conversation, a new name. | Outside it: way 1 |
| Two newcomers stand together, nearer to a lone member than that member's room-mates, and fit with the member's room. | Today's rule: the widening search hands the member to them. | The member: `entered`, a minute later. | Outside it: way 2 |
| A newcomer stands between two rooms 60 m apart that fit together. | Today's rule: one group, and the younger room merges into the older. | The younger room: `merged`. | Outside it: way 3 |
| Two rooms in the minute of their merge; a newcomer at the older room's far edge, over 900 m from someone of the younger. (Finding 2a, check 3.) | Where the rooms' own people are within 50 m of each other, their pair is asked first and the newcomer is refused. Where the rooms meet only through the widening search or a third person, the newcomer is taken first and the merge is off: the younger room's holds are cleared. | No room; or `entered`, and nobody else anything. | Outside it where the merge is off: way 4. Nobody loses their room |
| R, the older: A awake at −80, s asleep 2 km north. Q, the younger: 21 awake, 40 m apart from 0 to 800. A has stood at −80 a while, so Q is held for R and tagged. n arrives at 830, 910 m from A. (Finding 2b, check 3.) | The free run is one group 910 m wide. A is alone of R in it and cannot be taken; s, the only room-mate, is unplaced, so A stays a part of one. Q's 21 are one company; n links to Q's end in step 1 and is taken; A asks at the pass of 100 and is refused. Q and n claim Q; Q's holds for R are cleared. A has no destination and is out a minute later; s too; R ends. | A: `left`. Q's 21: `members`, n arrived, no merge. n: `entered`. | Outside it: way 5. A did not move |
| R: p at 0, q at 10, and H, put out earlier and still held, at 700. Room Z is a line from 745 to 1,590, so H is linked into Z's group, which can take H. A newcomer reports at 1,605, 905 m from H. (Finding 5, check 4.) | Z's group can no longer take H, so H is excepted, counted with p and q, within 900 m of both, kept, and back. H joins p and q at the pass of 800. The newcomer is taken by Z. | H: nothing (H's hold is cleared and H stays in R). The newcomer: `entered`. | Holds as reworded: taking the newcomer made nobody too far apart; it let H stay. Nobody loses their room |
| A room parted by walking into two halves of two open apps, the west keeping it by the even split's draw and the east pair on an ordinary hold for a new room. Newcomers then stand between the halves, each within 50 m of the next. (Older list, check 4: the sixth way.) | One gathering again, and every west–east pair a conflict. The east pair is on its way out, so it goes first; its hold for a new room keeps its start. The west half keeps the room. | Nothing new: the east pair leaves when its minute ends, as the draw had it. | Holds, by rule C's second key. Without it, when the west half was the farther, the west half was put out and the east took the room back |

### 3.2 Check 1's seven

| Layout | Who ends where | What each is told | Ever wider than 1 km | Loses a conversation without moving |
|---|---|---|---|---|
| A line 30 m apart, 1.5 km, standing still, nobody in a room yet | The sweep runs from the line's western end (its southern, if it lies exactly north to south). Two rooms: the first 900 m, then the rest, 570 m. The same at every later calculation. | Everyone `entered`. | No. | Nobody. |
| The same line, people arriving one by one from one end | The first 31 (0 to 900 m) are one room. The 32nd has none until the 33rd arrives; those two begin a second room. | The 32nd: no room, 30 m from a member. | No. | Nobody. |
| Two rooms 600 m wide, edges within the link distance | End to end: two rooms for good. A person with no room in the gap is taken by the older if within 900 m of everyone in it, else by the younger, else by neither. Side by side with every cross pair within 900 m: they merge into the older, as on `main`. | End to end: nobody anything. | No. | Nobody. A member of one who stands among the other's people, within 900 m of all of them, is tested alone and moved after a minute, as today. |
| A room of 5; one walks away slowly | The walker stays, through the widening search, until more than 1 km from the farthest of the four; then the walker has the largest total and is put out. Held a minute, then out. Back within 900 m of all four inside the minute: their hold is cleared; between 900 m and 1 km, they still go. Once out, taken back only within 900 m of all four. | Walker: "1 km or more" from about 880 m, then `left`. The four: `members`. | Yes, for the hold: about 100 to 150 m. | Nobody. |
| An unbroken crowd of 500 over 2 km | Nobody in a room yet: rooms of up to 900 m, three on a street, more on a field. Built up over time: rooms in order of arrival, each taking people up to 900 m. | `entered`; later arrivals beside a room that cannot take them have no room until two stand together. | Only through members under a hold. | A few: the person farther in total from everyone, when a room that took people at 900 m has stretched past 1 km or reads so once. |
| A room exactly 1 km wide, a newcomer at its edge | Not taken anywhere within 100 m of either end; taken from 100 m inside both. Nobody is put out: 1 km exactly fits. | The newcomer: no room, beside a member. | No. | Nobody, until a pair reads more than 1 km once and then not within 900 m for a minute. |
| A lone person 900 m from a room 900 m wide | Beyond its end: not taken (today: joins). Level with its middle, 900 m off: 1,006 m from each end, not taken. Then a farther room that takes them, a pair with another lone person within 900 m, or nothing. | No room, and nothing about why. | No. | Nobody. |

### 3.3 Who is put out

| Layout | Who goes | Is it "the farthest out" |
|---|---|---|
| A crowd at one end and one person far out, too far from one or more of the crowd, the crowd holding at least half of the open apps | The far one. | Yes. |
| The same, where the far one stood still and someone at the crowded end stepped away | The far one. | Yes by the words; the owner accepted that it is not the one who moved. |
| Two people at 0 and 2, twenty between 960 and 998, E at 1,005, apps open | The two in the west, one after the other, at one calculation: 2 of 23 open apps. They stand together and become a room of two. | Yes. |
| A hall: F awake at 0, twenty pocketed phones east of F (five at 5 to 9 m, fifteen every 2 m from 12 to 40 m), L awake 990 m west | L, whose total is about 21 km against 1.5 km at most. L would take 1 of 2 open apps, not more than half. The room lives on with F and the phones. | Yes. |
| A sleeper far out, an awake crowd | The sleeper, who finds out on opening the app. | Yes. |
| One awake member, A, at 0 and ten pocketed phones within 30 m; three awake members 1,050 m east; strangers between. (Finding 3, check 3.) | First pass: the three (totals about 11.5 km against 3.2 km). They would take 3 of 4 open apps, so the second pass puts out A and the ten instead, who stand together and get a new room a minute later. The three keep the room: 3 of 4, so the proviso takes the second answer. | **No**: the side with more than half of the open apps keeps the room (owner, 2026-11-15). |
| One awake member walks past 1 km from twenty pocketed phones, still tied by the widening search | First pass: the awake one. They would take 1 of 1 open app, so the second pass puts out the phones more than 1 km from them; the awake one holds 1 of 1, so the proviso takes it. | **No**, as above; it is today's "one live member can decide a room". |
| Three sides along a street over 2 km long, chained by people with no room 40 m apart: X awake at 0; Y1 awake at 1,050 and Y2 asleep at 1,053; Z awake at 2,100 (finding 2, check 4) | First pass: X (total 4,203), then Z (4,197); Y1 and Y2 kept. X and Z are 2 of the 3 counted, so the second pass runs: Y1 and Y2 go first, then X; Z is left alone with 1 of 3, not more than half, so the proviso keeps the first answer. X and Z are put out; Y1 and Y2 keep the room. | Yes. Without the proviso the room went to Z, at the far east end. |
| Two awake members at a centre, and one awake member 1,050 m from it in each of four directions (finding 2, check 4) | First pass: the four outer members; the centre keeps 2 of 6. The second pass would leave one outer member with 1 of 6; the proviso keeps the first answer. | Yes. No side holds more than half; the owner's rule is silent and the farthest out go. |
| Three people at 0, 1,000 and 1,003 | The one at 0, who stood still. | Yes: the farthest from the others. |
| A line of five stretched evenly to 1,004 m | One end, by the two ends' draw scores: their totals are equal to the metre, as are their conflicts. | Either end is. |
| Four friends at 0, 3, 1,050 and 1,054, all apps open, held in one gathering by strangers between (finding 3, check 3) | Totals 2,107, 2,101, 2,101 and 2,109: the one at 1,054 goes, then the one at 0. Those at 3 and 1,050 are then equal to the metre and in conflicts; the one with the higher draw score goes, and the taking back brings back the other's partner. So one pair keeps the room, by the two tied people's scores, which can pick a different pair from the one the even split's draw would keep. 2 of 4 open apps: no second pass. | The halves are equally far; nobody of the room stands between them to be "the rest". Only because they stand in one line (section 2.5). |
| The same four, the west pair side by side across the street, b 3 m north of a (finding 4, check 4) | Totals 2,107, 2,107.009, 2,104.004 and 2,112.004: d goes, then a and b; d is taken back. The east pair keeps the room under every seed. | Yes: the west pair, spread across the line, is the farther. |
| Two clumps of three, 1 km apart, joined by other people between them, one room-mate in the middle | The clump farther from the middle person, all three at one calculation; they become a room of three. | Yes. |
| B is being put out; A then walks farther out than B, still too far only from B | B, who was picked first. A stays. | **No.** The words do not cover it. Kept (section 2.5). |
| A at 0, m at 480, B at a true 1,005 whose phone reads 985 and 1,025 by turns (finding 1, check 3) | B, at the first reading of 1,025. At 985 B is held and more than 900 m from A, so stays put out; B leaves a minute after the first long reading. | Yes. |
| A room of two, still one group through people between them, 1,010 m apart | The higher draw score: equal totals and conflicts (the lower id in the sandbox). If only one has the app open and the score picks them, the second pass puts out the other, who holds no open app, and the one with the app open is left alone with 1 of 1, so the proviso takes it. The one left staying is not put out, is still counted, and keeps the room if they stand with others who fit. | The two are equally far out. |

### 3.4 The limit parts a room into two exact halves

The owner decided this case (2026-11-15): no draw, the half farther from the rest is put out. Each half holds exactly half of the open apps, so the second pass never runs.

| Layout | Who ends where | What each is told |
|---|---|---|
| A street room: two awake people at each end, pocketed phones between them linking it into one gathering. The ends drift to 1,050 m apart, the east pair the farther from the phones in between. | Each awake person is too far from the two at the other end. The east pair has the larger totals: one goes, then the other. They would take 2 of 4 open apps, not more than half. The west pair and every phone stay as one company and hold every counted member, so they keep the room. No draw is made. | East pair: held a minute, then `entered` with a new room, new names, an empty conversation. West pair: `members`, two left. |
| The same, and the east pair walks on, more than 50 m from the last phone chaining it in (finding 1, check 4) | The east pair is a step-1 group of its own, which the free run never merges back. It holds no member of the room who is not held, so it is not back: still out for width, still not counted. The west pair keeps the room under every seed, and the east pair leaves one hold after it was first put out, whether it wobbles across the 50 m or not. | As above. In the fourth version the east pair was counted again, the even split's draw decided, and under one seed the room switched halves at every reading across 50 m. |
| Four friends, two at each end, apps open, with strangers between and none of the room (3.3) | In one exact line, neither half is farther: the tied people's draw scores pick. Side by side, the half spread across the line goes. | As above, for whichever pair goes. |

## 4. What a test must show

Every fixture stays 1 m from every threshold it is compared with: the link distance, each pass, the take width and the limit. Each case with the limit runs at two values of it and two of the margin, the reach never below the limit. "Cold" means no rooms are handed in. Every fixture line is built due east or west of its start (section 2.8). "Live" is everyone unless a case says who is asleep.

**Each case names what is taken out,** and must be seen to fail with that one rule removed and everything else in place. A case about the second run has a free-run group wider than the take width, which the test asserts first. Two cases cannot: 22(a) and the first half of 28 hold the usual case, where nothing is too wide and today's result is the answer (finding 4, check 2). A case marked **(open apps)** holds the owner's rule of 2026-11-15.

### Pure: spec 001 (`packages/shared/src/groups.width.test.ts`, new)

| Case | Layout and expected result | Taken out, and what happens then |
|---|---|---|
| **8. The last pass** | Two users 880 m apart: one group, formed at 1000. | Nothing: it is spec 001's case moved off the take width. |
| **8a. Between the take width and the limit** | Two users 950 m apart: both unplaced. With the margin at 0: one group, formed at 1000. | The take width for people with no room: they pair. |
| **13. Chain** | 51 users 40 m apart from 0 to 2,000, cold, ids sorting against the sweep. Three groups, all founding, formed at 50: 0 to 880, 920 to 1,800, 1,840 to 2,000. Margin 300: the first is 0 to 680. Limit and reach 2,500: one group. | The sweep (pairs in id order): the first group is 1,120 to 2,000. |
| **20. A newcomer does not displace a far-out member** | A at 0 and B at 10 share a room with C at −700. D, in no room, at 390, found a pass before C; D's id sorts first. One group: A, B founding, C joined at 800; D unplaced; nobody out. Limit and reach 1,300: D joins at 400 too. | The company (the test made against the group's members so far): D is taken and C refused. |
| **21. A newcomer does not end a room** | B and C, 950 m apart, share a room; A is 300 m beyond B. One group of B and C, formed at 1000; A unplaced. The same three cold: A and B a group at 400, C unplaced. | The rooms handed in: the cold result. |
| **22. A crowd that grows on one side** | A room of 8 users 40 m apart from 0 to 280, and its member F at −600. (a) N0 arrives at 295: in the room's group. (b) With N0 a member, N1 at 325 and N2 at 360 arrive: a second group of those two; F still joined at 800. (c) All three new at once: a second group of three. | (b) The company: the two link into the crowd and F is refused. (c) People with no room settling first: N0 is taken alone. |
| **23. Two who cannot both join** | Founding members at 0 and −40; P at 700 and Q at −500, both found at 800, P's id lower. Cold: P joins, Q unplaced. With Q a member of the founding members' room: Q joins, P unplaced. | The rooms handed in: P joins. |
| **23a. In a room before in none, in the joining step** | A room's founding members at 0 and 10. y, the last member of another room, at 500; n, in no room, at −450, with the lower id. Both found at 800, 950 m apart. y joins; n unplaced. | "In a room first" among the users of the joining step: n joins and y is refused. |
| **24. The next group** | A lone user whose nearest founding member, 300 m away, belongs to a line of 21 users stretching 800 m away from them, and whose next nearest, 350 m the other way, belongs to a pair. They join the pair at 400. | Trying the next group: unplaced. |
| **25. A member the widening search sent elsewhere** | Room 1 is p at 0, q at 10, r at 700. Room 2 is a line from 1,000 to 1,880. n, in no room, at −250. r is in room 1's group, joined at 800; n unplaced; nobody out. | The exception of 2.2 B: n is taken at 400 and r is left with nothing. |
| **25a. A member linked to a crowd that cannot take them** | As 25, with r at 955, 45 m from room 2's end. r is in room 1's group, joined at 1000; n unplaced. | The exception for a member the free run linked: as above. |
| **25b. Not counted back from too far** | p at 0 and q at 10; r, of their room, at 1,045, linked to room 2, a line from 1,090 to 1,970. Nobody out; r is unplaced; p and q are a group. | The exception's condition on the limit: r is counted back, has conflicts with p and q, and is listed as out. |
| **25c. The nearest placed room-mate** (finding 6.4, check 3) | Room 2 is a line from 1,000 to 1,880. r, of room 1, at 210, joins it at 800 in the free run and cannot be taken. Room 1's others: u at −290, 500 m from r and unplaced (1,073 m and more from every founding member), and p and q, a pair 950 and 960 m due north of r. r's nearest room-mate is u, who is passed over, so r goes with p and q's part: r is in their group, joined at 1000; u unplaced; nobody out. | Passing over unplaced room-mates: r stays a part of one, is refused by room 2, and r and u are a group at 800. |
| **26. A member among another room's people is moved** | Room X is three users within 20 m at 0. Room Y is five users 40 m apart from 840 to 1,000. x4, of X, at 980. Five kilometres north, a cold line 1,200 m long, which comes out as two groups. x4 is a founding member of Y's group. Then with x5, of X, at 940: both are. | Parts by the free run (a member's company is their whole room): x4 is refused by Y and rejoins X at 1000. |
| **26a. The same inside a room wider than the take width** | X is three users at 1,000, 1,010 and 1,020. Y is a room 40 m apart from 1,500 to 2,460. x4, of X, at 1,990: within 900 m of everyone in Y and within 1 km of X. x4 is a founding member of Y's group. | "Cannot take them" in the exception (applied whenever the group is wider than the take width): x4 is refused by Y and rejoins X at 1000. |
| **27. Rooms too wide together stay two, and the person between is named** | Room 1 is 15 users 40 m apart from 0 to 560; room 2 is 15 from 600 to 1,160; V, in no room, at 580. Room 1 with V, and room 2. With the two ranks exchanged: room 2 with V, and room 1. | The rooms handed in: the cold cut at 880. In the second half, the room's rank in the order of pairs: V stays with room 1. |
| **27a. Three rooms meet: the oldest first** (finding 4, check 3) | X, Y and Z, eight users each 40 m apart: X from 0 to 280, Y from 320 to 600, Z from 640 to 920, one chain, so one free-run group 920 m wide. X with Y fits (600 m), Y with Z fits (600 m), all three do not. X older than Y older than Z: X and Y one group, Z another. Ranks turned round, Z oldest: Y and Z one group, X another. | Kept members ordered by rank: by the sweep alone, X and Y are one group in both halves. |
| **28. Rooms that fit become one** | Six users from 0 to 200 in one room and six from 240 to 440 in another: one group. Margin 600: two groups. | The margin: one group. |
| **29. A room past the take width takes nobody** | A room of 23 users 40 m apart from 0 to 880. A newcomer at −40: unplaced; the 23 are one group. A second at −80: those two are a group. | The rooms handed in: a group from −40 to 840, and the user at 880 cut off. |
| **29a. The last to cross is asked before a newcomer** | A room: users 40 m apart from 0 to 840, and at 870 and 880. y3, the last member of another room, at 899. n, in no room, at −5, 904 m from y3. y3 is in the room's group; n unplaced. | "In a room first" among the mixed pairs: n is taken, y3 refused. |
| **29b. In a room before in none, between two who are not kept** (finding 4, check 3) | x, in no room, at 0; r, the only member of their room here (its other member s alone 5 km north), at 700; n, in no room, at −700. The free run is one group at 800, 1,400 m wide. r and x are a group, formed at 800; n unplaced. | "In a room first" among pairs of two people who are not kept members: n and x are a group and r is unplaced. |
| **30. The farthest out leaves, though still linked** | A room of 50 users 20 m apart from 0 to 980, its east end member E at 1,005, with the higher id. `outForWidthUserIds` is E; E unplaced; the 49 one group. | Rule C: E is linked and stays, 1,005 m wide. The total (the draw and the id decide): the user at 0 goes. |
| **30a. One left staying** | a at 0 and b at 1,005 share a room, joined into one free-run group by 24 people with no room 40 m apart from 40 to 960; scores handed in with a's the higher. `outForWidthUserIds` is a alone. | "One left staying is not put out": b is listed too. |
| **30b. Picked first stays picked** | One room: A at 0, B at 1,005, m at 480, n at 529. With B held for width: B is out. With nobody held: A. | The first key: A in both. |
| **30c. Put out, then taken by another part of their room** (finding 4, check 3) | Room R: A at 0 and A2 at 5; 23 people with no room 40 m apart from 40 to 920; B, of R, at 1,001, joined to their end at the pass of 100; C, D and E, of R, in a row 10 m apart going north from a point 95 m north of B. B is out for width and ends in the group of C, D and E, joined at 100. A and A2 are a group of two, and the 23 strangers a group of their own: in the second run the strangers' own pairs are tried before their pair with A, so they are one company 880 m wide first, and that company's join with A and A2 is refused, 920 m from A (finding 3b, check 4). | People out for width treated as people with no room in the second run: B is unplaced. |
| **30d. Held: cleared only within the take width** (finding 1, check 3) | One room: A at 0, m at 480, B at 985, B held. B is out; A and m a group. B at 899, held: nobody out, one group. | The conflict at the take width for the held: B kept at 985. The taking back at the take width for the held: B taken back at 985. Each fails alone. |
| **30e. Walked out of reach, still out** (finding 4, check 3) | A at 0, m at 480; B, of their room, held, 3 km north and unplaced. `outForWidthUserIds` is B. B unheld: nobody. | Out for width for the held who are not back: B is not listed. |
| **30f. Put out together, stepped out together** (finding 1, check 4) | Room R: four awake members within 10 m of 0, and e1 and e2, both held, 3 m apart and 2 km east, each other's only company. Nothing is wider than the take width. `outForWidthUserIds` is e1 and e2. Again with 26's far line added under ids that sort last, so that the second run is made: the same. | "Back" only beside a member who is not held, in 2.2 A for the first half and in 2.2 C for the second: e1 and e2 are each other's part and are listed by neither. |
| **31. Same input, same output** | The users of 13, 20, 22, 25a, 27, 27a, 29a, 29b and 30c, as given, reversed and in one fixed shuffle, with and without their rooms: identical results, `outForWidthUserIds` included. | Any sort the design names. |
| **32. Refused, and ignored** | The limit below the link distance, above the reach, not a number or not finite; the margin negative, not a number, or leaving a take width below the link distance: each throws, on an empty input too. A held, on-their-way-out, ranked, live or scored id that is not among the users: ignored, nothing throws, and the result is the same as without it. | The check; the ignoring (a held id not among the users throws or changes the result). |
| **33. Other places** | Case 13 at latitude 60°: the groups are case 13's. Across longitude 180° and at latitude 89.99°: nothing throws and no group is wider than the take width. | Longitude first in the sweep: at 60° the first group is 1,120 to 2,000. |
| **34. Never too wide** | 400 users from a generator written in the test, in a square 3 km across, at 1,000 and 100, and at 300 and 50, a tenth asleep. Cold, then five rounds in which the last result is handed back as the rooms and a tenth of the users move up to 60 m. The test measures every group's farthest pair itself: never over the limit, never over the take width in the cold round. In every round, a member of a group who shares no handed-in room with another member of it is within the take width of every member of it (finding 4, check 3). | The company's test in any one step. |
| **35. A cold result handed back gives itself** | Over 34's cold results, nobody moving: the same groups, roles and distances; nobody out. | No single rule: I found none that only this catches. It is the check that a cut does not move by itself. |
| **36. Two newcomers at a seam stay together** | Room 1 from −320 to 560 and room 2 from 600 to 1,480. N1 at 575 fits room 1 only, N2 at 585 room 2 only. A third group of the two. | People with no room settling before they try a room: each is taken by a different room. |
| **37. Today's result where nothing is refused** | Spec 001's group and parameter cases (1 to 12, 14 to 17), each with 26's far line added under ids that sort last, so that the second run is made: the test asserts the line's two groups, and the case's own users exactly as the case expects. Then again with each expected group handed in as a room. | Roles from the second run's own steps (a room's kept members made founding members at once): case 4's and case 11's joiners come out as founding members. |
| **38. Every distance measured once, and only by the table** (finding 4, check 3) | 34's layout at 300 users and one of its warm rounds, run twice: by `formGroups` at their real places, and by `formGroupsWith` with every user moved to one spot and a measure that gives each pair its real distance by id and records each pair it is asked. Ids sort west to east, so the sweep is the same both ways. The test first asserts that the round reaches the code it is about: `outForWidthUserIds` is not empty, and `partedPairs` (`group-views.ts`) is not empty, which is a refusal: two users within the link distance whom no group holds together (designer, finding 6 and question 5.2, check 4). The two results are equal, and no pair is recorded twice. | Any measuring that bypasses the table (a file of the calculation that calls `distanceM` itself): it reads 0 m between everyone and the results differ. The table's keeping: a pair recorded twice. Not caught here: a user's place in the sweep mistaken for their index, since the ids sort with the sweep; case 13 catches it. |

`packages/shared/src/width.test.ts`, on `whoStays` alone:

| Case | Layout and expected result | Taken out, and what happens then |
|---|---|---|
| **Farthest before most conflicts** | Two users at 0 and 2; twenty between 960 and 998; E at 1,005. Put out: the two in the west. | The total ranked above the conflicts: E. |
| **The farther of one pair** | Five users 4 m apart from 0 to 16, a chain 40 m apart to 960, E at 1,002. Put out: E. Mirrored, the five around E and one user alone at the far end: that user. Ids and scores chosen against it. | The total (the draw or the id decides): the other, each time. |
| **Picked first stays picked** | 30b's layout. | The first key. |
| **Taken back** | Ten users within 3 m of 0, three within 1 m of 1,005, X at −700. X goes first (the largest total), then the three; X is then within the limit of everyone staying and is taken back. Put out: the three. | The taking back: X is out too. That those taken back count for the next (2.2 C) matters only when two people put out are more than the limit apart and each fits everyone else; I could not make that small, and it is held by case 34's measured widths if its generator ever makes it matter. |
| **One left staying** | Two members 1,010 m apart: the higher score is put out; the other is neither kept nor put out. | 30a's rule. |
| **Held: cleared only within the take width** | 30d's layout. | As 30d. |
| **Whole metres, then the draw** (finding 3, check 3) | A at 0 and B at 0.4; C and D at 1,050. Totals 2,100.4, 2,099.6, 2,099.6, 2,099.6: all 2,100 to the metre, two conflicts each. Under scores that rank C highest, the east pair goes; under scores that rank A highest, the west pair goes. | The rounding: A goes first under both, and the west pair goes under both. The draw (the id instead): the same pair under both. |
| **Conflicts before the draw** | X at 0 and Y at 2,000; A and B at 1,001, C at 998. X and Y total 5,000 each; X has three conflicts and Y two. `putOut` lists X first. Scores and ids chosen so that the draw and the id would each pick Y. | The third key: Y goes first. (It is the one test that can hold it; section 2.5.) |
| **On their way out goes first** (older list, check 4) | Limit 120, margin 15. w0 and w3 awake; e126 and e129 awake and s132 asleep, all three on their way out (an ordinary hold). Put out: the three in the east. | The second key: the totals put out w0 and w3, who are the farther from the five. |
| **Open apps keep the room** **(open apps)** | A awake and ten asleep within 30 m of 0; three awake at 1,050 to 1,054; the room's counted members are the four awake. Put out: A and the ten. | The second pass: the three are put out. |
| **Not when it is half or fewer** **(open apps)** | The hall, placed by hand: F awake at 0; twenty asleep east of F, five at 5, 6, 7, 8 and 9 m and fifteen every 2 m from 12 to 40 m, so every one is at least 1 m from 1 km from L; L awake at −990. Put out: L. | The trigger "more than half" made "half or more": the second pass puts out the fifteen asleep past 1 km from L. |
| **The held are left out of it** **(open apps)** (finding 3a, check 4) | The first layout with the three held, and a fourth awake member, E4, at 1,052, not held. With the held left out, E4 is 1 of 2 counted, the second pass does not run, and the three and E4 are put out; A and the ten keep the room. | Leaving the held out of the trigger and the proviso: 4 of 5 are put out, the second pass runs, the three go first, then A and the ten, E4 is left alone, the three are taken back within 900 m of E4, and the east side keeps the room. (The fourth version's layout, without E4, could not fail: the three go first in both passes.) |
| **Three sides: the proviso** **(open apps)** (finding 2, check 4) | X awake at 0; Y1 awake at 1,050 and Y2 asleep at 1,053; Z awake at 2,100; the room's counted members are X, Y1 and Z. Put out: X and Z. | The proviso: Y1, Y2 and X are put out, and Z, at the far east end, keeps the room. |
| **Counted once** | A part of 200 in two clumps of 100, 1,050 m apart, the clumps' totals unequal: 100 put out. The table is asked at most 3 × 200² times. | The counts lowered as people go (counted again after each): about 2 million asks. |

`packages/shared/src/companies.test.ts`: **a refusal is remembered through joins.** After two companies are refused, both grow, a third company is folded into one of them, and the pair is asked again through members who were not there at the refusal: the count of distances asked for does not rise. *Taken out:* the memory carried to what a company grows into, from either side.

`packages/shared/src/pair-distances.test.ts`: a pair asked twice is measured once; a distance of 0 m is kept, not taken for "not measured"; above the ceiling, set low for the test, every asking measures and the numbers are the same. *Taken out:* the keeping; the sentinel taken as 0.

### The step (`packages/shared/src/room-step.test.ts`)

Limit 120, margin 15 (take width 105), the reach as on `main`. The room is five users 24 m apart from 0 to 96 (check 2: 25 m put pairs on the link distance and the ends on the first pass). Every step is given a seed.

| Case | Layout and expected result | Taken out, and what happens then |
|---|---|---|
| **A newcomer at the end the sweep starts from** | A sixth at −40, 136 m from the far end, for two holds: no room at every calculation, no hold ever, the room unchanged. | The rooms handed to the calculation: the cold cut is −40 to 48 and 72 to 96, and the members at 72 and 96 are held. |
| **Going too far, still linked** | The member at 96, with the higher id, steps to 121: 49 m from their neighbour, 121 m from the user at 0. Held for width, a member until the hold ends, out at the first calculation after; the four are told one left. Back at 96 within the hold: nothing. At 110 within the hold (more than 105 from the user at 0): still out at the same calculation. | Rule C: the member is linked, and nothing else refuses them. The take width for the held: at 110 they are cleared. |
| **A phone either side of the limit** (finding 1, check 3) | A at 0, m at 58, B at 121; B's later reports are 117 and 123 by turns, 30 s apart. B is out at the first calculation one hold after its report of 121. Then again with B's second report at 104: B's hold is cleared, B stays a member, and B's next report, at 121, starts a new hold. | The conflict at the take width for the held: B's hold is cleared at 117 and starts again at 123, and B is never out. |
| **The hold for width keeps its start** | As "going too far". 30 s in, two people with no room appear 20 m beyond the member: their destination turns to a new room, which begins at once with those two. One calculation later the two are 5 km away: the destination turns to no room. The member is out at the first calculation one hold after they were first put out. | The start kept for a hold for width; or the flag carried where a marked group's room begins. Either way they are out 35 s later. |
| **Walked out of reach, still for width** (finding 4, check 3) | The room of five, all awake. t0: the member at 96 steps to 121 and is put out. t0 + 10: a person with no room reports at 141, and the member's destination turns to a new room. t0 + 20: the member reports 2 km north and is unplaced. They leave the room at the first calculation one hold after t0. t0 + 30: the users at 0 and 24 report 2 km south together; the users at 48 and 72 stay. With the member not counted, the room's four counted members part two and two: under the seed, exactly one pair is held, the other has no hold. | Out for width for the held who are not back (the flag as "put out now" only): the hold starts again at t0 + 20 and the member leaves 20 s late; at t0 + 30 the member counts, neither pair holds half, and both pairs are held. |
| **Free, and their company is not** | As "going too far". 10 s in, a member of another room arrives 20 m beyond the member, alone of their room. One hold after being put out, the member is out of the room and has none; 10 s later both are in a new room. | Leaving when free: the member is still in the old room for those 10 s. |
| **Picked first stays picked** | A room of A at 0, m at 58, B at 121. B is put out. 30 s in, n arrives at 66 and is taken; with n the totals would name A. B is out one hold after first being put out; A is never held. | The first key: B's hold is cleared and A is held. |
| **Two rooms and one person between, named** | Rooms at 0, 24, 48 (the older) and 133, 157, 181; a person with no room at 91. Over two holds no member of either is held and the person is in the older room. Ages exchanged: the other. Then from a state built by hand in which the room with the higher counter began earlier (finding 6, check 4): the person is in that room. Limit 1,000: the younger room's members are held for the older. | The room's rank in the order of pairs. The rank by `beganAtMs` (rooms ranked by counter): in the third half the person is in the other room. |
| **The limit decides, not the draw** (owner, 2026-11-15) | One room: 0 and 3 awake, 35 and 80 asleep, 126 and 129 awake. Under two seeds, one whose keeper among the four awake is in the west pair and one in the east. Under both the east pair is put out, the west pair keeps the room and its start, and the east pair is in a new room after the hold. Then again with the east pair reporting 6 m farther, at 132 and 135, at the next calculation, 52 m from the phone at 80 (finding 1, check 4): under both seeds the west pair keeps the room and the east pair leaves one hold after it was first put out. | The leaving out of 2.3: under the east seed the east pair keeps the room. "Back" only beside a member who is not held: in the second half, under the east seed, the east pair claims the room at the next calculation and the west pair is held. |
| **Already on their way out goes first** (older list, check 4) | One room: w0 and w3 awake; e126 and e129 awake and s132 asleep, standing apart, two gatherings. Under a seed whose keeper is in the west pair, the west keeps the room and the east three are held for a new room. 20 s later people with no room report at 30, 60 and 90 and chain them into one gathering. The east three are put out first, keep the start of their holds, and are in a new room one hold after they were first held; the west keeps the room throughout. | The second key: the totals put out w0 and w3, the east pair claims the room, its holds are cleared, and the west pair is held. |
| **Open apps keep the room** **(open apps)** | One room: awake at 0, asleep at 2 and 4, awake at 126 and 129; people with no room at 30, 60 and 90 link them. The three at 0, 2 and 4 are put out and in a new room after the hold; 126 and 129 keep the room and its start. | The second pass: 126 and 129 are put out. |
| **Put out into an older room is moved, not merged** | "The limit decides", with an older room of two at 150 and 155, under the east seed. The east pair's change is `entered`. | The leaving out: the east pair holds half of its room, may claim it, is tagged, and crosses `merged`. |
| **Only pocketed phones are left** | Two asleep at 0 and 3; awake at 121 and at −121, both handed in already held for width. Both awake members stay out; the two asleep keep the room, under no hold. | "All members not left out" where `countedSizeOf` falls back: the two hold two of four, cannot claim, and are held. |
| **A newcomer ends no room** | A room of B at 0 and C at 90, made at the pass of 100. A reports at −60, first in the sweep, 150 m from C, for two holds: nobody is held and A has no room. | The rooms handed in: A and B pair first, C is refused, and both members are held. |
| **Never too wide among those with no hold** (finding 3c, check 4) | After every calculation in these tests, each room's members with no hold are within the limit of each other. (The fourth version said "who are not out for width", which a pair walking off on an ordinary hold breaks in "walked out of reach".) | Any of the above. |
| **It settles** | 60 generated users standing still, at three seeds of the generator: no hold is left after three holds, and for two holds more nothing changes. | No single rule. |

### Spec 002, on the real server (`apps/server/src/handlers/rooms.width.test.ts`, new)

The scene is started with the starting config at limit 120 and margin 15, its users on one east–west line 24 m apart. Named `spec 002 case W1` on.

| Case | Given, when, then | Taken out |
|---|---|---|
| **W1. A room past its take width takes nobody** | A room of five. A sixth reports 40 m beyond its west end for two holds: every reply says no room, and the five are sent nothing. A seventh 20 m from the sixth: both `entered` with a new room; the five still nothing. | The rooms handed in. |
| **W2. Going too far** | Its east end member reports 25 m farther out for a hold: until then their message reaches the room; then `left`, and the four `members` with one left. From their old spot within the hold: nobody is sent anything. At the starting limit: nothing. | Rule C. |
| **W3. No merge when too wide together** | Two rooms of three that began at different times, 85 m between their near ends; a person with no room between them for a hold: `entered` with the older room, its members `members`, the younger room nothing. Formed in the other order: the other room. At the starting limit the younger room is sent `merged`. | The room's rank in the order of pairs. |
| **W4. A newcomer does not put a member out** (finding 4, check 3) | A at 0 and B at 8 together, and C at −95 in their room, joined at the pass of 100. D, in no room, reports 40 m east of A for two holds: D links to A in step 1, a pass before C asks, and is 135 m from C. D is answered no room; the others are sent nothing. | The company (the test made against the group's members so far): D is linked with A and B, C is refused at the pass of 100, and C is sent `left` a hold later. |
| **W5. The limit decides, not the draw** | The step's case under the scene's two seeds: the east pair `entered` with new nicknames and no room merged out of; the west pair `members` with two left. Then with the east pair reporting 6 m farther at the next report (finding 1, check 4): the same, at the same time, under both seeds. | The leaving out. "Back" only beside a member who is not held: under the east seed the west pair is sent `entered` with a new room instead. |
| **W6. Put out while their company is held** | The step's "free, and their company is not": the member is sent `left`, then `entered`. | Leaving when free. |
| **W7. Throughout** | Each case ends with `endOfCaseProblems`; W1's reports in another order give the same rooms and ids. | |
| **W8. A phone either side of the limit** (finding 1, check 3) | The room of five; its east end member reports 25 m out, then 4 m nearer than that, by turns every 30 s: `left` one hold after the first report past the limit, and the four `members`. | The conflict at the take width for the held: never `left`. |

`apps/server/src/handlers/rooms.ts`: `slowCalculation(250, n)` gives nothing, `slowCalculation(251, n)` gives the line's fields. That `recalculate` calls it with two readings of the clock is held by no test: the scene's clock does not move inside a call. Said in `docs/zones/rooms.md`.

### Must not happen, each a named assertion

- A group wider than the limit (34; the step's "never too wide").
- A room's people who stand together changed by someone it cannot take (20, 21, 22b, 25, 25a, 29; W1, W4).
- Someone already put out replaced by another because of an arrival (30b; the step's "picked first").
- People out for width keeping the room, or crossing by a merge on the strength of their own number (the step's two; W5).
- A half held out counted again, or the room switching halves, when that half steps out of the gathering together (30f; the step's "limit decides", second half; W5).
- A half the even split sent away taking the room back when newcomers chain the halves together again (the step's "already on their way out").
- A second pass that leaves the room with those holding half or fewer of its open apps (the "three sides" test).
- Anyone put out still a member more than a hold and a tick after they were first put out, unless they came back within 900 m of their room in one gathering beside a member of it who is not held (the step's "either side", "keeps its start", "walked out of reach" and "free"; W8).
- Two people who arrive together within the link distance put in two rooms (36).
- A result that depends on the order of the input (31, W7).
- Rooms changing with nobody moving (35; "it settles").
- A distance measured twice below the ceiling, or by anything but the table (38).

## 5. Cost

Check 2 found the second version over its own budget, and check 3 found the third version's numbers plausible but unmeasured, its rule C open to a cubic loop as worded, and a cliff above 3,000 users that nothing would show (finding 5, check 3). All three are answered here.

**Every distance of a calculation is measured at most once.** Up to `PAIR_TABLE_MAX_USERS`, 3,000 (designer), `pairDistances` keeps a table of every pair, filled as pairs are asked for, and both runs, rule C, the companies and the check of width read it. So a calculation measures at most one pass over the pairs, whatever the layout: 2.0 million at 2,000 users. The rest is reading the table. Filling it as asked keeps what the linking saves, since a pair already in one set is never asked for. What it costs in memory: 16 MB at 2,000 users and 36 MB at 3,000, for the length of one calculation.

**Rule C is counted once** (lead's choice, 2026-11-15). One pass over a part's pairs makes every total and every first count of conflicts: k²/2 asks for a part of k. Each person put out lowers the counts of those they were in conflict with: k asks each. The next person is found by a scan of k counts, which reads no distance. The taking back asks at most k for each person put out. So one part costs at most about 2.5 k² asks, 10 million for one part of 2,000, and the second pass, which reuses the totals and the first counts, at most 2 k² more. Counted again after each person, as the third version's words allowed, it would be k²/2 for each person put out: hundreds of millions for a part that loses a few hundred.

**No link is listed or sorted.** The order of pairs is the order of a double loop over people already sorted. The 499,500 pairs inside 1,000 people in one spot cost about 1,000 measurements: the first person links everyone and the rest are skipped.

**The check of width** (is any free-run group wider than `T`), in this order, each decided by the measure's own number:

1. if every member is within half the take width, less a metre, of the group's lowest id, the group fits: one distance each. The metre is the guard `docs/zones/shared.md` asks for when a pair is discarded without being measured;
2. if any of the six pairs among its most western, eastern, southern and northern members is over `T`, it is too wide;
3. otherwise every pair, stopping at the first over `T`. **For a crowd that fits and is wider than about half the take width, this is every pair:** 2.0 million for 2,000 people in one crowd 850 m across.

**The time a distance takes is an estimate, not a measurement** (finding 5 and finding 7, check 3). The third version's 13 ns is derived from `docs/zones/shared.md`'s line that step 1 at 5,000 users takes "a sixth of a second", 12.5 million pairs, and that line is itself a reviewer's estimate. `distanceM` makes two sines, two cosines, a square root and an arcsine (`position.ts:42-52`), which check 3 expects to take nearer 30 to 50 ns on V8. Both ends of that range are given below. A table read is taken as 3 ns, the designer's guess.

**At 2,000 users, every 5 s.** "Measured" is a distance made; "asked" is a table read.

| Layout | Today, measured | With the limit: measured | Asked | At 13 ns | At 50 ns |
|---|---|---|---|---|---|
| One crowd 850 m across, in a room or not | 2.0 M | at most 2.0 M | 4 M: the free run, and the check, which reads every pair | 40 ms | 110 ms |
| 1,000 in one spot with a tail to 1.2 km, nobody in a room | 2.0 M | at most 2.0 M | 6 M: both runs and the joins | 45 ms | 120 ms |
| The same as one room past the limit, the second pass included | 2.0 M | at most 2.0 M | 7 M for this layout; 22 M is the most for any 2,000 in one part | 50 to 90 ms | 120 to 170 ms |
| Everyone alone, each more than 1 km from the next, and anywhere two people 950 m apart | 12 M | at most 2.0 M | 26 M: the widening twice, and the joins | 105 ms | 180 ms |

- **The last row is the worst case** under both estimates, and check 3 could not build a worse one with rule C counted once. Rule C's most needs everyone in one part, which leaves nobody alone. It is also the usual case at any real scale: the second run is made for everyone whenever one group anywhere is wider than the take width, and two lone people 950 m apart are enough.
- **Today's own worst** at 2,000 is the same layout, 12 million measured: about 160 ms at 13 ns and 600 ms at 50 ns. With the table the limit's worst is about 105 ms at 13 ns and 180 ms at 50 ns, inside the budget either way, and at 50 ns faster than today. If a read takes 10 ns rather than 3, the worst row is 360 ms at 50 ns: the probe settles it.
- **Above 3,000 users there is no table,** and every asking measures again (designer: the ceiling is kept). The worst case is then thirteen passes over the pairs: 58 million at 3,001 users, about 0.75 s at 13 ns and 2.9 s at 50 ns, where today's own worst there is 27 million, 0.35 s to 1.35 s. At 3,000, with the table, the worst is 4.5 million measured and 58 million asked: 230 ms at 13 ns, 400 ms at 50 ns, over the budget at the slow end. At 5,000 users and 50 ns a calculation takes about 8 s, longer than the 5 s tick.
- **What the server does then** is what it does today when a calculation is slow: `recalculate` runs to its end inside the tick's task without yielding (`apps/server/src/handlers/rooms.ts:79-124`, `apps/server/src/clock.ts`), every report, message and connection waits until it ends, nothing sheds load, and a calculation longer than the tick runs back to back with the next, so the server calculates nearly all the time. The cure at that size is the grid of cells `docs/zones/shared.md` already names, which lifts today's cost and this one together and is not in this change.
- **So a slow calculation is seen** (lead's choice, 2026-11-15): whenever one calculation takes longer than 250 ms, the budget below, `recalculate` writes one warning, `rooms calculation slow`, with `durationMs`, `budgetMs` and `users` (the reports it read). The tick logs only counts today, at debug level (`rooms.ts:118-123`). The duration is two readings of the server's clock around `advanceRooms`, the server's only source of time; the budget is a constant beside the handler, not a setting (designer).
- **Why the ceiling stays at 3,000** (designer; check 3 proposed raising or dropping it). Dropping it costs 100 MB a calculation at 5,000 users, made and let go every 5 s on a machine other programs share, for a hackathon whose users number tens. Above 3,000 the warning shows the cost, and the grid is the cure.
- **Memory besides the table:** the free run's result, two counts for each member of a part, and the refused pairs of companies, at most one for each two companies with people in reach of each other.

**The probe** (`scripts/room-step.probe.ts`) runs the four layouts above at 2,000 users, a field 1.5 km across with and without its rooms, check 3's open-app layout scaled to one part of 2,000 so that the second pass runs, and the last row again at 3,000 and 3,001. For each it prints the median time, the distances measured and the distances asked for, counted by the measure it hands `formGroupsWith`. The counts are what is checked against this section, since this machine is shared and a time is not steady; the probe's time per distance, measured once on a quiet run, replaces the estimate here. The budget is the designer's: a median of 250 ms for any layout at 2,000 users. Over it, the lead is told before the branch is reviewed.

## 6. What it gives away, and what it lets a made-up position do

All by reasoning, none seen to happen. `docs/DECISIONS.md` already records that who shares a room changes at exact distances. This change adds (finding 7, check 1; finding 2, check 2):

- **One circle for each member who is outermost in some direction.** A newcomer is taken only within 900 m of every member, so the area where they are taken is where all the members' 900 m circles overlap. Tracing its edge places each outermost member to metres: in a room of two to five usually everyone, in a crowd its outline, members with the app closed included.
- **It is quick.** A refusal costs one calculation, 5 s, and a new user id is free.
- **A second room is shown.** Someone the nearest room refuses is placed in the next that takes them.
- **Being refused beside people** tells a person that the room has a member about 900 m beyond them.
- **Who is put out** tells the room that this member was more than 1 km from someone and the farther of the two from everyone.

What a made-up position can do:

- **Hold a room's edge.** A member standing at one edge keeps out everyone more than 900 m from them and keeps a room that reaches farther from merging. A phone left in a pocket does the same for 30 minutes without meaning to.
- **Put the outermost member out.** A member who stands with the crowd and moves their position until one member at the far end is more than 1 km away gets that member put out a minute later: the far one has the larger total. Two made-up people placed together 1 km from a crowd's edge are themselves the ones put out.
- **Keep someone out longer.** Once put out, a person is cleared only within 900 m of everyone of their room around them, the made-up position included.
- **Not change who goes once someone is picked** (the first key).
- **Steer which half goes** when the limit parts a room into exact halves, since that follows from where people stand (the owner was told, 2026-11-15). By the owner's rule on open apps, a made-up member with the app open counts toward the side that keeps the room, as any open app does when a room divides today.
- **Not choose a tie.** A tie in rule C goes to the draw score, which a person cannot choose without the server's seed. Spec 002 already records that the seed can probably be learnt from about 40 recorded splits under chosen ids ("Accepted for now"); the same applies here.

Nothing new is sent to a phone, and no distance leaves the server; the one new log line carries counts and a duration. **The line for the lead's list "Before the app has real users":**

> The width limit can be used, with a made-up position, to place a room's outermost members to within metres, to hold a room's edge against newcomers and merges, and to put a member out of their room. Settle it with how rooms are formed from positions that do not give a person away.

## 7. Where check 4's findings went, what is known and not cured, and what is left for the lead

Check 4 found every finding of check 3 fixed, two of them only in part; both parts are its findings 1 and 4 below. Where each finding of check 3 went is in the fourth version's section 7, unchanged in substance.

| Check 4 | Here | Taken? |
|---|---|---|
| Finding 1: people put out together who step out of the gathering are "back" with each other, undoing the no-draw | 2.2 A and C, 2.3, 2.4, 3.4, 4 (30f, the step's "limit decides" second half, W5), 9 | Taken, as the lead chose (2026-11-15): "back" only beside a member of their room who is not held. Its cost is in 2.2 C and section 9. |
| Finding 2: the second pass with three or more sides | 1 (sentence 3), 2.2 C, 2.5, 3.3, 4 ("three sides"), 9 | Taken, as the lead chose (2026-11-15): the second pass's answer only if those it does not put out hold more than half of the open apps. Its question 5.1 settled (designer): the one left staying alone counts with those not put out, in the extra key and in the proviso, and "put out" is counted after the taking back; the proviso makes the first moot. |
| Finding 3: three tests | 4 | Taken: (a) "The held are left out of it" gains E4 and now fails without its rule; (b) case 30c's groups corrected, with B's half unchanged; (c) the step's assertion is "members with no hold". |
| Finding 4: what the owner was told about ties | 2.5, 3.3, 3.4, 9 (owner's record) | Taken: the rule is unchanged, and section 9 carries the sentence that corrects the record. I added one thing check 4 did not say: two halves that mirror each other tie too, not only halves on a line. |
| Finding 5: a newcomer can clear someone held, through the exception | 1 (sentence 4), 2.2 "does not give", 2.4, 3.1, 9 | Taken, with one change: check 4's wording, "a newcomer never puts anyone out for width", is also untrue. At the one calculation where a newcomer arrives and a room's conflict first appears, the newcomer can change who is picked, so they can put out someone who would otherwise have stayed. Sentence 4 now promises only that taking a newcomer makes nobody too far apart, and names both rare effects. |
| Finding 6: smaller | The bound "in the same gathering" → 2.4; the hall placed by hand → 2.5, 3.3, 4; case 38's refusal → `partedPairs`, and the sweep caveat → 4, 2.8; `farthestPair` and `partedPairs` → `group-views.ts`, 2.8; the rank by `beganAtMs` → the step's "two rooms and one person between" | Taken. |
| Question 5: what a builder would still decide | 1 → 2.2 C and 2.8 (designer); 2 → case 38 (designer); 3 → `group-views.ts` (designer); 4 → the hall, by hand; 5 → finding 3 | All settled. |
| Choice 1 still called open | Every "(owner's queue)" and "recommended" is now the owner's, 2026-11-15; the TEAM-BRIEF bracket is gone | Taken. |

**Known and not cured** (older list, check 4, and finding 2's wider case). None is cured because each cure would change the frame or the hold, or needs a rule the owner has not given; the sixth way is the one cure taken.

- **The sixth way a newcomer could cost a member their room** — *cured.* Newcomers chaining together again the two halves of a room parted by walking could swap them. Rule C's second key, "on their way out for another reason", puts the half the even split sent away first (2.2 C; the step's "already on their way out"). It is small, one set handed in and one key, and changes no frame.
- **A straddler who is never held.** A member put out of one part whose destination is still their own room, through another part of it (case 30c's B), gets no hold (`room-step.ts:608-610`), so at the next calculation they are judged at 1 km again, not 900 m. Where they decide which group holds the room's majority, each reading either side of 1 km moves the room between the groups. Curing it needs a width flag on a user with no hold, which breaks the step's invariant that a hold exists only while the destination is elsewhere. Rare: the room must already be split across two gatherings with that member between them.
- **Leaving those out for width out of the count can hand a room to a minority,** and with three or more sides the owner's rule does not say who keeps it. Three awake members on the far side of one gathering are put out (3 of 6 open apps: not more than half, so no second pass); one awake member stands on the near side; two awake members are in another gathering. Left with three counted, the two claim the room as 2 of 3, though the side put out held 3. "The side with more than half the open apps keeps it" is silent here: no side has more than half. A cure needs the owner to say what happens then; the lead may put it to them (section 9 carries it as a cost).
- **Sentence 2's "in the same gathering".** Two excepted members can be one part from two different gatherings ("such pairs chain", 2.2 B) while more than 1 km from each other, and then one of them is put out though nobody of their own gathering was 1 km from them. Rare; the sentence is left as it is, and this line says so.
- **Three or more sides in general** (finding 2, check 4). The proviso stops the second pass from giving the room to a far end; it does not make the result "the side with more than half the open apps" when no side has it. Then the farthest out go, as the owner's first rule says.

**Changed after the build's review** (the lead's call, 2026-11-15). A member who comes in through such a chain joins a part of two or more only if within the limit of every member of that part as the free run made it; otherwise the chain stays a part of its own, linked as the chain links them. The rule above checked each link of a chain only against the next, so far-off members could come in and outweigh the part's own people. The review's layout, on one east-west line, all of one room and awake: p at 0 and q at 10 together; e2 at 900, e1 at 1,791, e0 at 2,683 and e_ at 3,576, each the only one of the room in a different crowd running 950 m north. By the old rule all six were one part, rule C put out e_, p, e0 and q, and p and q, 10 m apart, lost the room to e2 and e1, 891 m apart in different crowds. By the new one p, q and e2 are one part and keep the room, and e1, e0 and e_ are a part of their own, from which e_ is put out. Built on `t3/limit-room-width`; spec 001 case 25d holds it, seen to fail without the chain member's own check, and case 25e holds two excepted room-mates becoming one part.

**For the lead**, each with the designer's recommendation:

1. **What a person put out or refused reads.** The app's sentence is "You are not in a room. A room forms when someone else with the app is near you.", which reads as false 30 m from a member. Three sentences, none needing anything new on the wire, since the phone cannot tell why it has no room:
   - *A person moved into another room by the limit:* the `moved` sentence of `docs/plans/ui/phase3/words.md` fits as it stands: "You're in a different room now. Messages from the room before aren't shown here." It is the sentence the owner decided on (2026-11-14) and is not built.
   - *A person who had a room and has none:* that file's `roomEnded` says "The people you were with aren't near you now", which is not true of someone put out beside a member. Proposed, in that file's voice (designer): "You're no longer in a room. The people you were with aren't near you now, or the room had spread past 1 km and parted."
   - *A person with no room who had none:* proposed addition to the sentence for no room (designer): "A room can't spread past 1 km, so one near you may have no place for you."

   *Recommended:* take the three, in the app's wording file on this branch or with the new page, as the lead judges. Then `apps/mobile/src/wording.ts` and its test join section 2.8.
2. **The margin for people with no room.** *Recommended:* as designed; what it changes is in section 1.
3. **The order of rule C** is the lead's (2026-11-14), with three keys the designer added: "on their way out for another reason" second (check 4's older list), whole metres, and the draw score before the id (check 3). So: held, on their way out, total, conflicts, score, id. The key "more conflicts" can be reached but, as far as I can find, hardly ever changes who ends up put out, because the taking back undoes an early pick that was not needed; one test holds it by the order people go in. *Recommended:* drop it. Built as the lead chose until told.
4. **People with no room settle among themselves first** (case 22c). It holds for people within a pass's distance of each other. *Recommended:* as designed.
5. **A member can keep two rooms from merging.** Accepted as designed.
6. **Spec 001's sentence** that the calculations read no earlier result changes: calculation 2 is handed who is in which room, who is held for width, who else is on their way out, who has the app open, and each member's draw score. It is still pure.
7. **The two settings are settings of their own.**
8. **Choices the lead should see as choices** (checks 2 and 4 asked for it): the sweep by longitude first; the flag as this calculation's list; that a person out for width is not counted, and counts again once back; leaving when free; the table with its ceiling of 3,000; "back" meaning back in a gathering beside a member of their room who is not held, so the start is kept in another gathering (the condition on the member not held is the lead's, 2026-11-15); the held taken back only within 900 m; **a side put out stays put out, and whoever walks over to it is put out with it, even when that side then holds most of the open apps** (check 4, finding 3a: the held are left out of the second pass's numbers); "on their way out" going second in rule C; the one left staying alone counting as not put out in the second pass; the limit refused above the reach; a company from a link too small to be a group not undone; the sandbox's room numbers by majority; `group-views.ts` measuring for itself; the budget of 250 ms as a constant, and the warning.
9. **A cure for ways 4 and 5 of section 1, not taken.** A third run before the second, of the people in rooms only, whose companies the second run starts from: every member would be placed before any newcomer is asked, so no newcomer takes a member's place or calls off a merge, and sentence 4 would need only today's three ways. It costs one more run, about 4 million asks at 2,000 users, and it changes the frame the checks found sound, so it would need another check. *Recommended:* not now; look at it after the first trial on phones, if way 5 is seen.
10. **The owner's record.** Section 9's sentence on ties corrects what the owner was told on 2026-11-15 (`docs/DECISIONS.md` line 150 repeats it). It decides nothing. The note on rooms parted three or more ways is the owner's to take up or not.

## 8. Unsure, and what reading alone cannot show

- Nothing was run. Every walk and every expected result in section 4 was worked by hand.
- **The times.** 13 to 50 ns a distance is an estimate, and 3 ns a read is a guess. Only the probe shows whether the worst row is inside 250 ms.
- **The margin.** Whether 100 m is right, and how often a phone's readings swing by more than 100 m in a minute, are questions about real phones' readings; the trial under both position settings shows them.
- **That sentence 4 holds** in every layout but its five ways. It was tried against the layouts of section 3.1 and all four checks'; it is argued from section 2.2 D, not proved.
- **The second pass** was walked through the layouts of section 3.3 and the four checks', the three-sided ones included. That it never makes a side put out flip back and forth rests on the first key and on leaving the held out of its numbers; that it never hands the room to fewer than half of the open apps rests on the proviso. Argued, not proved.
- **That a half held out stays held out** rests on "back" needing a member who is not held. I walked check 4's layout and the four friends with it; a layout where the room's members who are not held all step into the half held out was not tried beyond the cost 2.2 C states.
- **The second key, "on their way out"**, was walked through the sixth way and the layouts of section 3.3, where nobody is on an ordinary hold. A merge in its minute whose rooms are too wide together puts the younger room's members on ordinary holds; they are their own room's part, all on their way out alike, so the key does not reorder them. Argued, not run.
- **How often a far half stands within one reading's swing of 50 m from the last person chaining it in** (check 4): only the first trial on phones shows it. With "back" corrected, it no longer changes who keeps the room.
- **The rounding to the whole metre** still splits two totals that straddle a half metre by less than the last bits of a sum. The chance is about one in a billion for totals equal by arithmetic; then the order falls to the next key as before.
- **How `positionAt`'s lines sort.** That longitude is strictly ordered on a line built due east or west, at every latitude, is read from the formula in `packages/shared/src/position.ts`, not run. If it fails anywhere, a fixture's cold half fails for that reason, and case 33 at 60° is the first to show it.
- **That the step settles** on wobbling positions. Its last test holds it for people standing still.
- **Rule C is greedy,** and a room's kept members are not promised to end in one group when the only thing joining two halves of a part is people who are refused.
- **The exception of 2.2 B** tests "cannot take them" against the free-run group. A member that group could take, and whom its company then refuses because of someone who joined it from outside, falls back unprotected. I could not build it with fewer than three rooms.
- **The sandbox** has no hold and no closed apps, so it cannot show the first key, the minute or the second pass. What the owner watches there is the cut and who is put out, at once.
- **The warning's call** in `recalculate` is held by no test.

## 9. For the owner

*What the owner has decided, written so it can be read alone. The one item for the review queue is the sentence under "For the record"; it corrects what the owner was told and decides nothing.*

### What a person will now experience

- **A room's people are never more than 1 km apart,** except for a minute or so while those the limit puts out are on their way out; for longer, while one person's position swings by more than 100 m across the edge, past 1 km and back within 900 m; and while someone who walks away from the room is on their way out, a minute as today, or up to two when they wait for the person they will share a new room with.
- You are put in a room only if you are within 900 m of everyone in it who is not on their way out. So you can stand next to people who are in a room and have none yourself, because someone in that room is too far from you. You then get another room that fits you, or a new one with others who have none, or you wait.
- Two people with no room are paired when they are within 900 m of each other. Until now it was about 1 km.
- If you are more than 1 km from someone in your room, one of you is picked. Someone already on their way out of the room goes first. Otherwise it is the one who is farther, added up, from everyone of the room around you, phones in pockets included. Usually that is whoever walked off. It can be someone who stood still while the room stretched at its other end. In the rare case two are equally far to the metre, a score from the server's secret draw picks between them.
- **If those picked would take more than half of the room's open apps with them, the others are picked instead,** as long as that leaves more than half of the open apps with those who stay (your decision, 15 November). So when a room parts into two sides, the side with more than half of the open apps keeps it.
- Once picked, you leave about a minute later, unless you come back within 900 m of everyone of your room around you, with at least one of them not picked too. Coming back to just under 1 km is not enough, and people picked together do not count as their room for each other. Nobody else arriving or moving shifts the pick onto another person, but for one rare layout set out in the design.
- Whoever is put out reads what anyone who leaves a room reads today. They lose the conversation and their name, and they are taken back only within 900 m of everyone.
- When the limit parts a room into two exact halves there is no draw: the half farther from the rest is put out (your decision, 15 November), and it stays put out if it then walks on.
- Two rooms that meet become one only if everyone staying in one is within 900 m of everyone staying in the other. Otherwise they stay side by side and nobody is told anything. So an old room no longer grows past 1 km by taking in others, and at a big gathering the oldest room can be a small one in a corner.
- Taking someone in never makes a room too wide. But a newcomer can still cost a member their room, in five ways. Three are as today: by standing right beside a member who stands alone, which draws that member into a new room with them; by standing with others nearer to a lone member than that member's own room-mates, which hands the member to them; and by standing between two rooms that fit, which merges them. Two come with the limit: a newcomer at the far edge of an older room can call off a younger room's merge into it in the minute it is happening, and both rooms go on; and a newcomer at the far edge of a crowd can take the place of a member who is joining that crowd from more than 50 m away, so that member is left with no room, and loses theirs if they were the only one of their room there with the app open. Two rarer things a newcomer can do cost nobody their room: let someone who was on their way out stay, and, at the moment a room first stretches too far, change which person is picked.

### What it costs

You accepted four costs with the hard limit: a person who did not move can lose their conversation and name; the one put out can be at the far end when someone stepped away at the near end; a phone whose position wobbles at the edge can be put out and taken back with a new name; and a made-up position can push a real member out. All four stand. The 100 m between "taken at 900 m" and "put out past 1 km", now used for letting go as well, makes the third rarer and does not end it: a person at 950 m whose phone once reads past 1 km is put out a minute later, unless their phone reads within 900 m in that minute.

Seven more; the first five were put to you on 15 November, the last two are new since:

1. **One far-out member, or one phone left in a pocket, holds a room's edge.** Nobody more than 900 m from that phone is taken into the room, and no room that reaches farther can merge with it, for up to 30 minutes after the app was closed there.
2. **A room can be wider than 1 km for longer than a minute** while the people who are too far apart keep changing, each person picked getting a full minute of their own, or while one phone's position swings by more than 100 m across the edge.
3. **Someone put out can read "no room" for some seconds** before they land in a new room, when the person they will share it with is still inside their own minute.
4. **A made-up position can do more than push a member out.** It can find where a room's outermost members are to within metres, and it can hold a room's edge on purpose. Both go on the list of what to settle before the app has real users.
5. **The two new ways a newcomer can cost a member their room or a merge,** above.
6. **A room the limit parts three or more ways can go to a side with fewer open apps than a side put out.** Your rule, that the side with more than half of the open apps keeps the room, says nothing when no side has more than half. Then the farthest out go, as your first rule says, and the room stays with whichever group holds most of those left. For example: three people with the app open at the far end of one gathering are put out (three of six, not more than half), one stands at the near end, and two are in another gathering; the two keep the room. It needs a gathering over 2 km long, a parade or a festival street.
7. **People put out stay put out even if everyone else of the room leaves first.** If every member who was not put out walks away within that minute, the people put out still leave and start a new room, rather than keep the old one.

### Decided on 15 November

When the limit parts a room, the side with more than half of the open apps keeps it. The limit decides only where the room parts. So one person with the app open and ten pocketed phones at one end of a street keep no room against three open apps 1,050 m away: the three keep it, and the eleven get a new room a minute later without moving. Your no-draw answer for two exact halves stands. This is what is built.

### For the record: ties

What you were told on 15 November about a tie needs one correction. Two halves come out exactly equally far only when the room's people in that gathering stand in one straight line, each half spread along the line between them, or when the two halves are mirror images of each other, to the metre. Real phones almost never place people so: anywhere else, how each half stands decides which half is farther, even by a metre. And when people do tie, it is not the even split's draw that picks: the people still tied are compared by their own scores from the server's secret seed, and the one with the higher score is put out. Nobody standing there can choose that either, but it can pick a different half from the one the even split's draw would keep.

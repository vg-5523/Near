# Spec 001: Room clustering (snapshot)

Author: the owner, written up by the lead (Claude) from a design conversation, 2026-11-13. Corrected the same day after two independent reviews. It lands on the owner's word. Each decision says who made it.

## What this is

The app puts each user in a chat room with the users physically around them. This spec defines the **snapshot**: given where every eligible user is at one moment, which groups exist and who is in each.

It does not define how rooms change over time, and it does not define the chat. Both are deferred (see "Not in this spec").

## What building this spec delivers

- Two pure calculations with their tests, in `packages/shared`.
- The sandbox page, which runs in a browser and talks to no server.

No server or app wiring is part of it. A user opening the app into a room and sending a message needs a spec that does not exist yet (`docs/DECISIONS.md`, open question 1).

## Priorities

The owner gave two: rooms should be active, and after that people should be near each other. The owner then added that a room's area may only expand so far. The lead ordered them as below, 2026-11-13, and the owner carried on from that order.

1. **Reach limit.** No user's search goes farther than the limit. A user joins a group only if one of its founding members is within the limit, and lone users pair up only within it.
2. **Activity minimum.** A group needs a minimum number of users. This is a bar to clear, not a score to maximise.
3. **Proximity.** A user without a group joins the group of the nearest founding member in reach. Failing that, they form a group with other unplaced users in reach. An existing group comes before a new one, even when another unplaced user is nearer than the group.

The reach limit bounds each search. It does not bound how wide a group ends up (see "Accepted trade-offs").

One rule follows (proposed by the lead; the owner built on it): **groups never recruit.** A group does not grow outward to take users. Users who lack a group widen their own search.

## Words

- **user:** someone with the app. Each has an id, a string. Ids are compared character by character, ascending, as the language's plain `<` does, so `"10"` comes before `"9"`. "By id" always means that order.
- **position report:** a user's id, their position, and the server's time when it arrived.
- **eligible:** a user whose newest position report is at most `ACTIVE_WINDOW` old. Their position is the one in that report.
- **group:** what the calculation outputs: a set of members, some of them founding members. A **room** is the lasting chat a group is matched to. Matching is not in this spec, so this spec says "group" throughout, except in the name of `MIN_ROOM_SIZE`.
- **founding members:** the users a group starts with (step 1 or step 2b). Users who join later (step 2a) are members but not founding members.
- **unplaced:** eligible and in no group.
- **distance:** the great-circle distance in metres between two positions, by the haversine formula on a sphere of radius 6,371,000 m, in double precision. There is one distance function, and the calculations, the fixture helper and the sandbox all call it.
- **within `d`:** at a distance of at most `d`. Equal counts.
- **time:** milliseconds. Report times, `now` and `ACTIVE_WINDOW` are all in milliseconds.

## Parameters

All are server settings, changeable without a new app build.

| Name | Value | Meaning | Valid | Decided by |
|---|---|---|---|---|
| `ACTIVE_WINDOW` | 30 min | How recent a user's newest report must be | above 0 | The owner |
| `MIN_ROOM_SIZE` | 2 | Fewest users that make a group | a whole number, 2 or more | The owner |
| `LINK_DISTANCE` | 50 m | How close two users must be to count as together | at least 1 | The lead's starting guess |
| `REACH_LIMIT` | 1000 m | Farthest a user without a group will search | at least `LINK_DISTANCE` | The lead's starting guess |
| `WIDEN_FACTOR` | 2 | How much the search distance grows each pass | at least 1.1 | The lead's starting guess |
| Group size ceiling | none | A natural gathering stays one group whatever its size | | The owner |

Every parameter must be a finite number. Calculation 1 checks `ACTIVE_WINDOW`; calculation 2 checks the other four. Given a value outside the valid column, a calculation throws an error and does not run. The floors on `LINK_DISTANCE` and `WIDEN_FACTOR` are there so that the widening always finishes.

`LINK_DISTANCE` should not go much below 50 m: phone positions indoors are often wrong by tens of metres.

## Calculation 1: who is eligible

`(position reports, now, ACTIVE_WINDOW) → eligible users, each with a position, listed by id`

For each user take their newest report. If two of a user's reports share the newest time, the one later in the input wins. The user is eligible if `now` minus that report's time is at most `ACTIVE_WINDOW`. The calculation reads no clock: `now` is given to it.

How often the app sends a report is not in this spec. This calculation needs only the time of the newest one.

## Calculation 2: the groups

`(eligible users, parameters) → groups and unplaced users`

Each user appears once in the input. A repeated id is refused with a thrown error.

**Step 1. Find the gatherings.**
Link every pair of users within `LINK_DISTANCE`. Each connected set of at least `MIN_ROOM_SIZE` users is a group, and all of them are its founding members. Everyone else is unplaced.

**Step 2. Widen the search for the unplaced.**
The search distances are `d = min(LINK_DISTANCE × WIDEN_FACTOR, REACH_LIMIT)`, then each next `d = min(previous d × WIDEN_FACTOR, REACH_LIMIT)`. The pass at `d = REACH_LIMIT` is the last. With the starting values they are 100, 200, 400, 800, 1000.

For each `d` in turn, while anyone is unplaced:

- **2a. Join an existing group.** Every unplaced user who has a founding member of any group within `d` joins the group of their nearest founding member.
- **2b. Form a new group.** Among the users still unplaced, link every pair within `d`. Each connected set of at least `MIN_ROOM_SIZE` becomes a new group, with that set as its founding members.

2a always runs before 2b in a pass. A group formed in 2b can be joined from the next pass on.

**Step 3. Whoever is left is unplaced.**

Two details (the lead's calls, so that the same input always gives the same output):

- Step 2a measures to **founding** members only. Otherwise a group could creep outward through the users who joined it.
- **Ties.** When a user's nearest founding members are at exactly the same distance, the one with the lowest id decides which group they join.

**The output.**

- Each group carries its **formation distance**: `LINK_DISTANCE` for a group from step 1, the pass's `d` for a group from step 2b.
- Each member carries its id and whether it is a founding member. A member who joined in 2a also carries its **join distance**: the `d` of the pass in which it joined, not the distance it measured. A founding member has no join distance.
- Members are listed by id, groups by their lowest founding member's id, unplaced users by id.

Both calculations are pure: they read no clock, no database and no earlier result, and use no randomness. Deciding which group corresponds to which existing room is a separate **matching step**, and every rule about change over time will live there. (Proposed by the lead; the owner built on it.)

## Cases

Each is a test the implementation must pass, named by its number. Distances assume the starting values unless a case says otherwise.

Fixtures are built with a helper that places a position a given distance and bearing from another. A placed distance reads back a hair off the number asked for, so every fixture stays at least 1 m away from any threshold it is compared with, and no case depends on a distance landing exactly on one. Where a group has founding members beyond the one a case names, they sit on the far side of it.

**Groups**

1. **Crowd.** 200 users connected by links of 40 m. One group of 200, all founding members, formed at 50.
2. **Two gatherings.** A linked set of 200 and a linked set of 30, their nearest members 300 m apart. Two groups, each formed at 50.
3. **Friends near a crowd.** 4 users within 40 m of each other, their nearest member 400 m from the nearest member of a crowd of 200. Two groups, each formed at 50: the 4 keep their own.
4. **Straggler.** On one line: a group's nearest founding member at 0 m, a lone user L1 at 80 m, a lone user L2 at 380 m. One group. L1's join distance is 100 and L2's is 400, and neither is a founding member.
5. **Founding members only.** On one line: group A's founding members at 0 m and 10 m; L1 at 90 m; L2 at 270 m; group B's founding members at 510 m and 520 m. L1 joins A, with join distance 100. L2 joins **B**, with join distance 400: B's founding member is 240 m away and A's is 260 m. An implementation that measured to all members would put L2 in A through L1, which is wrong.
6. **Existing groups first.** A group's nearest founding member, and two lone users placed 180 m from it at bearings 24.6° and 335.4°, which puts them about 150 m apart. Both join the group, with join distance 200. They never form a group of their own.
7. **Two lone users.** 600 m apart, nobody else. One group of 2, formed at 800.
8. **The last pass.** Two users 900 m apart, nobody else. One group of 2, formed at 1000.
9. **Out of reach.** Two users 1100 m apart, nobody else. Both unplaced.
10. **Alone.** One user. Unplaced.
11. **Joining a group formed while widening.** On one line: P at 0 m, Q at 150 m, R at 850 m, nobody else. P and Q form a group at 200. R joins it with join distance 800. One group of 3 whose founding members are P and Q.
12. **Bridge.** Two linked sets whose nearest members are 80 m apart, and one user 40 m from a member of each. One group containing all of them, all founding members, formed at 50.
13. **Chain.** Users in a line, each 40 m from the next, spanning 2 km. One group, formed at 50.
14. **Tie.** A lone user with id `"0"` at latitude 0, longitude 0. Group A's founding member `"9"` is 220 m due west of it, with `"1"` 40 m further west. Group B's founding member `"2"` is 220 m due east, with `"3"` 40 m further east. Give `"9"` before `"2"` in the input. The test first asserts that the two 220 m distances are the identical number, and fails as a broken fixture if they are not. Then: `"0"` joins **B**, with join distance 400, because `"2"` comes before `"9"`.
15. **Same input, same output.** Run the users of cases 5, 6, 11 and 14 in the order given and in reverse. Each pair of results is identical, order included. In one of them use the ids `"9"` and `"10"` for two members of one group: they are listed `"10"`, then `"9"`.

**Parameters**

16. **Refused.** Each of these throws, and none hangs: `WIDEN_FACTOR` of 1; `WIDEN_FACTOR` that is not a number; `LINK_DISTANCE` of 0; a `REACH_LIMIT` below `LINK_DISTANCE`; `MIN_ROOM_SIZE` of 1; `MIN_ROOM_SIZE` of 2.5; and, for calculation 1, `ACTIVE_WINDOW` of 0. A repeated user id in calculation 2's input also throws.
17. **First search capped.** With `LINK_DISTANCE` 50, `WIDEN_FACTOR` 2 and `REACH_LIMIT` 80, in two separate runs: two users 70 m apart form a group at 80; two users 90 m apart stay unplaced.

**Eligibility**

18. **Timed out.** A user whose newest report is 31 minutes old is not eligible. One whose newest report is exactly 30 minutes old is.
19. **Newest report wins.** A user with two reports is eligible at the position of the newer one. With two reports at the same time, the one later in the input is used.

## Accepted trade-offs

Accepted by the owner, 2026-11-13, for the first build, except the last two, which the reviews found and the owner has not seen.

- **A crowd with no edges is one group.** A continuously busy area (case 13) can become a single very large group. There is no ceiling yet.
- **A group of 2 is rarely lively.** A minimum of 2 favours proximity over activity.
- **Quiet areas stay quiet.** Where nobody is in reach, a user is unplaced.
- **A group can be wider than the reach limit** (not yet put to the owner). Three lone users in a line, 900 m apart, become one group 1800 m wide, and a user can join a crowd from 1000 m beyond its edge. The owner said a room should not spread so far that most of its people are far apart, so this may need a rule on a group's width.
- **A user can be left out with a member in reach** (not yet put to the owner). A user 970 m from someone who joined a group, but more than 1000 m from that group's founding members, stays unplaced. It is the cost of measuring to founding members only.

## Not in this spec

- **Change over time:** users moving, arriving and timing out, and what a user sees when their room changes. Decided after watching the snapshot in the sandbox (proposed by the lead; the owner carried on from it).
- **The matching step** that gives a group a lasting room, with its identity and history.
- **The chat itself:** opening the app into a room, who a user is, sending and receiving.
- **Push notifications.**
- **A ceiling** on a group's size or width.
- **What an unplaced user sees.**
- **Poor readings:** whether a position whose reported accuracy is very bad is ignored.

## Sandbox

A browser page of dots that can be added, dragged and removed, coloured by group, running calculation 2 on every change, with the parameters adjustable. It shows each group's formation distance and each joiner's join distance. It is local only: it talks to no server and knows nothing of real users.

It is how the parameters get tuned and how the rules for change over time get designed. Faked positions for a demo on real phones come from the app's own position override (`docs/specs/000-foundation.md`), not from the sandbox.

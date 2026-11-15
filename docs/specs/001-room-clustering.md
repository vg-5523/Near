# Spec 001: Room clustering (snapshot)

Author: the owner, written up by the lead (Claude) from a design conversation, 2026-11-13. Corrected the same day after two independent reviews. It lands on the owner's word. Each decision says who made it. The room width limit was added on 2026-11-15, from the owner's decisions of 2026-11-14 and 2026-11-15; each of its lines says whose it is.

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

The reach limit bounds each search. How wide a group ends up is bounded by the room width limit: no group is wider than `ROOM_WIDTH_LIMIT`, 1 km (the owner's, 2026-11-14: "Rooms can't be wider than 1KM", and "A hard limit: the farthest out are put out").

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
| `ROOM_WIDTH_LIMIT` | 1000 m | The farthest apart two members of one group may be: past it, someone is put out | at least `LINK_DISTANCE`, at most `REACH_LIMIT` | The owner's 1 km (2026-11-14); a setting of its own, bounded by the reach, the designer's |
| `ROOM_WIDTH_MARGIN` | 100 m | How far under the limit a group stops taking people, and how far under it someone held for width must come back to be cleared. The limit less the margin is the **take width**, 900 m | 0 or more, leaving a take width of at least `LINK_DISTANCE` | That there is a margin: the lead's default (2026-11-14). That it works on the way out too: the lead's, 2026-11-15. Its size: the designer's |
| Group size ceiling | none | A natural gathering stays one group whatever its number of people | | The owner |

Every parameter must be a finite number. Calculation 1 checks `ACTIVE_WINDOW`; calculation 2 checks the other six. Given a value outside the valid column, a calculation throws an error and does not run. The floors on `LINK_DISTANCE` and `WIDEN_FACTOR` are there so that the widening always finishes.

`LINK_DISTANCE` should not go much below 50 m: phone positions indoors are often wrong by tens of metres.

## Calculation 1: who is eligible

`(position reports, now, ACTIVE_WINDOW) → eligible users, each with a position, listed by id`

For each user take their newest report. If two of a user's reports share the newest time, the one later in the input wins. The user is eligible if `now` minus that report's time is at most `ACTIVE_WINDOW`. The calculation reads no clock: `now` is given to it.

How often the app sends a report is not in this spec. This calculation needs only the time of the newest one.

## Calculation 2: the groups

`(eligible users, parameters, the rooms that exist now if any) → groups, unplaced users, and the users out for width`

Each user appears once in the input. A repeated id is refused with a thrown error.

The rooms it may be handed are: each user's room, ranked oldest first (the earliest start, then the lowest counter, as spec 002 rule 6c ranks rooms); who is held for width, and who is on their way out of their room for any reason; who is live; and each member's draw score, the even split's score of spec 002 rule 6c. An id among them that is not among the users, or is in no room, is ignored. Without rooms, as at a server's first calculation and in the sandbox with its memory off, every user is in no room. (The room width limit, 2026-11-15.)

Steps 1 to 3 below are run first as they are, with no limit: the **free run**. "The room width limit" after them says what follows when a group of the free run is wider than the take width.

**Step 1. Find the gatherings.**
Link every pair of users within `LINK_DISTANCE`. Each connected set of at least `MIN_ROOM_SIZE` users is a group, and all of them are its founding members. Everyone else is unplaced.

**Step 2. Widen the search for the unplaced.**
The search distances are `d = min(LINK_DISTANCE × WIDEN_FACTOR, REACH_LIMIT)`, then each next `d = min(previous d × WIDEN_FACTOR, REACH_LIMIT)`. The pass at `d = REACH_LIMIT` is the last. With the starting values they are 100, 200, 400, 800, 1000.

For each `d` in turn, while anyone is unplaced:

- **2a. Join an existing group.** Every unplaced user who has a founding member of any group within `d` joins the group of their nearest founding member.
- **2b. Form a new group.** Among the users still unplaced, link every pair within `d`. Each connected set of at least `MIN_ROOM_SIZE` becomes a new group, with that set as its founding members.

2a always runs before 2b in a pass. A group formed in 2b can be joined from the next pass on.

**Step 3. Whoever is left is unplaced.**

**The room width limit** (the owner's, 2026-11-14 and 2026-11-15; the order and the keys as marked)

A. **The free run.** If no group of the free run is wider than the take width, it is the result. Nobody is put out, and the users out for width are the held members whose group holds no member of their room who is not held, those the free run left unplaced included (the lead's, 2026-11-15).

B. **Parts.** Otherwise each room's members are divided into parts: the members the free run put in one group are a part. One exception: a member who is the only one of their room in their free-run group, and is more than the take width from someone in it, goes with the part of their nearest room-mate whom the free run placed (by distance, the lower id on a tie), if that part has two or more and the member is within the limit of every one of it; if that room-mate is excepted too, the two are one part when they are within the limit of each other, and such pairs chain. A member who comes in through such a chain joins a part of two or more only if within the limit of every member of that part as the free run made it; otherwise the chain stays a part of its own, linked as the chain links them (the lead's, 2026-11-15, changing the designer's rule after the build's review: with each link checked only against the next, a chain of far-off members could come in and outweigh the part's own people). Any other member alone of their room in a group, and every member the free run left unplaced, is a part of one, and is treated from then on as a person with no room. (The designer's.)

C. **Who stays.** In each part of two or more, a **conflict** is a pair more than the limit apart, or more than the take width apart when either of the two is held for width. While a conflict is left among those staying, one member with a conflict is put out, the first in this order: held for width; on their way out for another reason; the larger total of distances to every member of the part, rounded to the whole metre; more conflicts with those still staying; the higher draw score; the lower id. (The owner's: the farthest out are put out. The order is the lead's, 2026-11-14; "on their way out", whole metres and the draw score are the designer's.) Then, once, those put out are taken back in the reverse of the order they went, each who has no conflict with anyone staying.

If those put out hold more than half of the room's open apps (its members not held for width with the app open, or all of them not held for width when none of those is), the part is worked again with one more key after the first two: those the first pass did not put out go first. That answer is taken only if those it does not put out hold more than half of the room's open apps; otherwise the first stands. (The owner's, 2026-11-15: "The side with more than half the open apps keeps the room"; the proviso is the lead's, 2026-11-15.)

Those staying, if two or more, are the part's **kept members**. One left staying alone is a person with no room for this calculation, not put out. A held member is **back** when they are a kept member beside a kept member of their room who is not held (the lead's, 2026-11-15). The users **out for width** are everyone put out, and every held member who is not back. They are treated from then on as people with no room.

D. **Companies.** The kept members of each part that holds someone not held for width start as one company; everyone else starts as a company of one. Two people join only if they are in one company already, or every person of one company is within the take width of every person of the other; then the two companies are one. A refusal is remembered for those two companies and whatever either grows into.

E. **The second run.** Steps 1 to 3 are run again from the start, with every join asked of the companies. In each linking a pair within the distance links only if their join is accepted, and the pairs are tried in this order: pairs of two kept members, the kept members ordered by their room's rank and then the sweep; then pairs of two people who are not kept members, those in a room before those in none and then the sweep; then pairs of one of each. In step 2a each user tries the groups that have a founding member within the pass's distance, each group once at its nearest founding member, nearest first (the lower id on a tie), and joins the first that accepts them; users in a room go first, then those in none, each by id. The **sweep** orders people west to east by longitude, then south to north by latitude, then by id. Roles and distances come out of the second run's own steps. (The designer's.)

So no group is wider than the limit, nobody is taken beside a room's kept members unless within the take width of all of them, and the result does not depend on the order of the input.

Two details (the lead's calls, so that the same input always gives the same output):

- Step 2a measures to **founding** members only. Otherwise a group could creep outward through the users who joined it.
- **Ties.** When a user's nearest founding members are at exactly the same distance, the one with the lowest id decides which group they join.

**The output.**

- Each group carries its **formation distance**: `LINK_DISTANCE` for a group from step 1, the pass's `d` for a group from step 2b.
- Each member carries its id and whether it is a founding member. A member who joined in 2a also carries its **join distance**: the `d` of the pass in which it joined, not the distance it measured. A founding member has no join distance.
- Members are listed by id, groups by their lowest founding member's id, unplaced users by id.
- The users out for width are listed by id; there are none when no rooms are handed in.

Both calculations are pure: they read no clock and no database, and use no randomness. Calculation 2 reads nothing of an earlier result but the rooms it is handed. Deciding which group corresponds to which existing room is a separate **matching step**, and every rule about change over time lives there, except that a room is never wider than the limit. (Proposed by the lead; the owner built on it. The exception is the room width limit's, 2026-11-15.)

## Cases

Each is a test the implementation must pass, named by its number. Distances assume the starting values unless a case says otherwise.

Fixtures are built with a helper that places a position a given distance and bearing from another. A placed distance reads back a hair off the number asked for, so every fixture stays at least 1 m away from any threshold it is compared with, and no case depends on a distance landing exactly on one. Where a group has founding members beyond the one a case names, they sit on the far side of it.

**Groups**

1. **Crowd.** 200 users connected by links of 40 m. One group of 200, all founding members, formed at 50.
2. **Two gatherings.** A linked set of 200 and a linked set of 30, their nearest members 300 m apart, each no wider than the take width. Two groups, each formed at 50.
3. **Friends near a crowd.** 4 users within 40 m of each other, their nearest member 400 m from the nearest member of a crowd of 200. Two groups, each formed at 50: the 4 keep their own.
4. **Straggler.** On one line: a group's nearest founding member at 0 m, a lone user L1 at 80 m, a lone user L2 at 380 m. One group. L1's join distance is 100 and L2's is 400, and neither is a founding member.
5. **Founding members only.** On one line: group A's founding members at 0 m and 10 m; L1 at 90 m; L2 at 270 m; group B's founding members at 510 m and 520 m. L1 joins A, with join distance 100. L2 joins **B**, with join distance 400: B's founding member is 240 m away and A's is 260 m. An implementation that measured to all members would put L2 in A through L1, which is wrong.
6. **Existing groups first.** A group's nearest founding member, and two lone users placed 180 m from it at bearings 24.6° and 335.4°, which puts them about 150 m apart. Both join the group, with join distance 200. They never form a group of their own.
7. **Two lone users.** 600 m apart, nobody else. One group of 2, formed at 800.
8. **The last pass.** Two users 880 m apart, nobody else. One group of 2, formed at 1000. (880 m, off the take width, since the room width limit, 2026-11-15.)
9. **Out of reach.** Two users 1100 m apart, nobody else. Both unplaced.
10. **Alone.** One user. Unplaced.
11. **Joining a group formed while widening.** On one line: P at 0 m, Q at 150 m, R at 850 m, nobody else. P and Q form a group at 200. R joins it with join distance 800. One group of 3 whose founding members are P and Q.
12. **Bridge.** Two linked sets whose nearest members are 80 m apart, and one user 40 m from a member of each. One group containing all of them, all founding members, formed at 50.
13. **Chain.** 51 users in a line, each 40 m from the next, spanning 2 km, nobody in a room, their ids sorting against the sweep. Three groups, all founding members, formed at 50: from 0 to 880 m, from 920 to 1,800 m, and from 1,840 to 2,000 m. With a margin of 300 m the first is 0 to 680 m; with the limit and the reach at 2,500 m, one group. (Rewritten for the room width limit, 2026-11-15.)
14. **Tie.** A lone user with id `"0"` at latitude 0, longitude 0. Group A's founding member `"9"` is 220 m due west of it, with `"1"` 40 m further west. Group B's founding member `"2"` is 220 m due east, with `"3"` 40 m further east. Give `"9"` before `"2"` in the input. The test first asserts that the two 220 m distances are the identical number, and fails as a broken fixture if they are not. Then: `"0"` joins **B**, with join distance 400, because `"2"` comes before `"9"`.
15. **Same input, same output.** Run the users of cases 5, 6, 11 and 14 in the order given and in reverse. Each pair of results is identical, order included. In one of them use the ids `"9"` and `"10"` for two members of one group: they are listed `"10"`, then `"9"`.

**Parameters**

16. **Refused.** Each of these throws, and none hangs: `WIDEN_FACTOR` of 1; `WIDEN_FACTOR` that is not a number; `LINK_DISTANCE` of 0; a `REACH_LIMIT` below `LINK_DISTANCE`; `MIN_ROOM_SIZE` of 1; `MIN_ROOM_SIZE` of 2.5; and, for calculation 1, `ACTIVE_WINDOW` of 0. A repeated user id in calculation 2's input also throws.
17. **First search capped.** With `LINK_DISTANCE` 50, `WIDEN_FACTOR` 2 and `REACH_LIMIT` 80, in two separate runs: two users 70 m apart form a group at 80; two users 90 m apart stay unplaced.

**The room width limit** (2026-11-15). Each runs at the starting values and with every distance a quarter longer. "Cold" means no rooms are handed in. A place on a line is in metres east of its start.

8a. **Between the take width and the limit.** Two users 950 m apart: both unplaced. With the margin at 0: one group, formed at 1000.
20. **A newcomer does not displace a far-out member.** A at 0 and B at 10 share a room with C at −700; D, in no room, at 390, with the lowest id. One group of A and B, founding, with C joined at 800; D unplaced. With the limit and the reach at 1,300 m, D joins at 400 too.
21. **A newcomer does not end a room.** B and C, 950 m apart, share a room; A is 300 m beyond B. One group of B and C, formed at 1000; A unplaced. Cold: A and B a group at 400, C unplaced.
22. **A crowd that grows on one side.** A room of 8 users 40 m apart from 0 to 280, and its member F at −600. (a) N0 arrives at 295: in the room's group. (b) With N0 a member, N1 at 325 and N2 at 360 arrive: a second group of those two; F still joined at 800. (c) All three new at once: a second group of three.
23. **Two who cannot both join.** Founding members at 0 and −40; P at 700 and Q at −500, both found at 800, P's id the lower. Cold: P joins, Q unplaced. With Q a member of the founding members' room: Q joins, P unplaced.
23a. **In a room before in none, in the joining step.** A room's founding members at 0 and 10; y, the only member here of another room, at 500; n, in no room, at −450, with the lower id. y joins; n unplaced.
24. **The next group.** A lone user whose nearest founding member, 300 m away, belongs to a line of 21 stretching 800 m away from them, and whose next nearest, 350 m the other way, belongs to a pair. They join the pair at 400.
25. **A member the widening search sent elsewhere.** Room 1 is p at 0, q at 10, r at 700; room 2 a line from 1,000 to 1,880; n, in no room, at −250. r is in room 1's group, joined at 800; n unplaced; nobody out.
25a. **A member linked to a crowd that cannot take them.** As 25, with r at 955. r is in room 1's group, joined at 1000; n unplaced.
25b. **Not counted back from too far.** p at 0 and q at 10; r, of their room, at 1,045, linked to room 2, a line from 1,090 to 1,970. Nobody out; r unplaced; p and q a group.
25c. **The nearest placed room-mate.** Room 2 a line from 1,000 to 1,880; r, of room 1, at 210; room 1's others u at −290, unplaced, and p and q 950 and 960 m due north of r. r is in p and q's group, joined at 1000; u unplaced; nobody out.
25d. **A chain joins a part only within the limit of all of it.** p at 0 and q at 10; fa at 900, fb at 1,791, fc at 2,683 and fd at 3,576, all of p and q's room, each the only one of it in a crowd running 960 m north. fa joins p and q's part; fb, fc and fd stay a part of their own, and fd is put out of it. Before the change all six were one part, and p, q, fc and fd were put out.
25e. **Two excepted room-mates are one part.** e1 at 0 and e2 at 950, the only two of their room, each linked into a crowd that cannot take them: one group of the two, formed at 1000.
26. **A member among another room's people is moved.** Room X three users within 20 m at 0; room Y five from 840 to 1,000; x4, of X, at 980; a line 1,200 m long 5 km north. x4 is a founding member of Y's group; with x5, of X, at 940, both are.
26a. **The same inside a room wider than the take width.** X at 1,000, 1,010 and 1,020; Y 40 m apart from 1,500 to 2,460; x4, of X, at 1,990. x4 is a founding member of Y's group.
27. **Rooms too wide together stay two, and the person between is named.** Room 1 is 15 users from 0 to 560, room 2 15 from 600 to 1,160, V in no room at 580. Room 1 with V, and room 2; with the two ranks exchanged, room 2 with V, and room 1.
27a. **Three rooms meet: the oldest first.** X, Y and Z, eight each 40 m apart, from 0, 320 and 640: X and Y one group, Z another; with Z the oldest, Y and Z one group, X another.
28. **Rooms that fit become one.** Six users from 0 to 200 in one room and six from 240 to 440 in another: one group. With a margin of 600: two groups.
29. **A room past the take width takes nobody.** A room of 23 from 0 to 880; a newcomer at −40 unplaced; a second at −80: those two a group.
29a. **The last to cross is asked before a newcomer.** A room from 0 to 880; y3, the last of another room, at 899; n, in no room, at −5. y3 is in the room's group; n unplaced.
29b. **In a room before in none, between two who are not kept.** x at 0 and n at −700 in no room; r at 700, the only member here of a room. r and x are a group at 800; n unplaced.
30. **The farthest out leaves, though still linked.** A room of 49 users 20 m apart from 0 to 960, and its member E at 1,005: E out for width and unplaced; the 49 one group.
30a. **One left staying.** a at 0 and b at 1,005 share a room, joined by 24 people with no room between: a, with the higher draw score, is out; b is not.
30b. **Picked first stays picked.** A at 0, B at 1,005, m at 480, n at 529, one room: with B held for width, B is out; with nobody held, A.
30c. **Put out, then taken by another part of their room.** A at 0, A2 at 5, B at 1,001, joined by 23 people with no room; C, D and E of the same room 95 to 115 m north of B. B is out for width, and joins C, D and E's group at 100.
30d. **Held: cleared only within the take width.** A at 0, m at 480, B at 985, held: B out; at 899, nobody out.
30e. **Walked out of reach, still out.** A held member 3 km from the rest of their room is out for width; not held, nobody is.
30f. **Put out together, stepped out together.** Two held members 3 m apart, 2 km from the rest of their room, each other's only company: both out for width, with nothing too wide and with the second run made.
31. **Same input, same output.** The users of cases 13, 20, 22, 25a, 27, 27a, 29a, 29b and 30c, as given, reversed and shuffled, with and without their rooms: identical results.
32. **Refused, and ignored.** Each of these throws, on an empty input too: the limit below the link distance, above the reach or not a number; the margin negative, not a number, not finite, or leaving a take width below the link distance. A held, ranked, live or scored id not among the users changes nothing.
33. **Other places.** Case 13 at latitude 60° gives case 13's groups; across longitude 180° and at latitude 89.99° nothing throws and no group is wider than the take width.
34. **Never too wide.** 400 users drawn in a square 3 km across, at limits of 1,000 and 300 m, cold and then five rounds of a tenth moving up to 60 m with the last result handed back as the rooms: no group wider than the limit, none wider than the take width cold, and nobody beside a group without a room-mate in it unless within the take width of all of it.
35. **A cold result handed back gives itself.** 34's cold results handed back as the rooms: the same groups, roles and distances; nobody out.
36. **Two newcomers at a seam stay together.** Rooms from −320 to 560 and from 600 to 1,480; N1 at 575 fits the first only, N2 at 585 the second only: a third group of the two.
37. **Today's result where nothing is refused.** Cases 1 to 12 and 14, the case of `MIN_ROOM_SIZE` 3 and the case of `WIDEN_FACTOR` 3, each with a line 1,200 m long 5 km north, so the second run is made, cold and with each expected group handed in as a room: the case's own groups as it expects them.
38. **Every distance measured once, and only by the table.** 300 users of 34's kind in a warm round where someone is put out: the same result when every user stands on one spot and only the measure handed in knows their distances, and no pair measured twice.

**Eligibility**

18. **Timed out.** A user whose newest report is 31 minutes old is not eligible. One whose newest report is exactly 30 minutes old is.
19. **Newest report wins.** A user with two reports is eligible at the position of the newer one. With two reports at the same time, the one later in the input is used.

## Accepted trade-offs

Accepted by the owner, 2026-11-13, for the first build, except the user left out with a member in reach, which a review found and the owner has not seen, and the room width limit's, which the owner accepted on 2026-11-14 and 2026-11-15 as each says.

- **A crowd with no edges is cut at the take width.** A continuously busy area (case 13) becomes groups no wider than 900 m, cut where the sweep from the west reaches it, when nobody is in a room yet, and where its rooms began when they are (the room width limit, 2026-11-15).
- **A group of 2 is rarely lively.** A minimum of 2 favours proximity over activity.
- **Quiet areas stay quiet.** Where nobody is in reach, a user is unplaced.
- **The room width limit's costs** (the owner, 2026-11-14, with the hard limit, and 2026-11-15). A person who did not move can be put out of their room, and the one put out can be at the far end when someone stepped away at the near end. A position that wobbles at the edge can put a person out. A made-up position can push a real member out, place a room's outermost members to within metres, and hold a room's edge. One far-out member, or one phone left in a pocket, holds a room's edge for as long as it is eligible: nobody more than 900 m from it is taken, and no room that reaches farther merges. A room can be wider than 1 km for longer than a minute while the people too far apart keep changing, or while one phone's readings swing by more than the margin across the edge. Two lone people between 900 m and 1 km apart have no room. A room the limit parts three or more ways, none holding more than half of its open apps, can go to a side with fewer open apps than a side put out.
- **A person can be counted among many people close by and still have no room,** beside a room that cannot take them (the room width limit, 2026-11-15).
- **A user can be left out with a member in reach** (not yet put to the owner). A user 970 m from someone who joined a group, but more than 1000 m from that group's founding members, stays unplaced. It is the cost of measuring to founding members only.

## Not in this spec

- **Change over time:** users moving, arriving and timing out, and what a user sees when their room changes. Decided after watching the snapshot in the sandbox (proposed by the lead; the owner carried on from it).
- **The matching step** that gives a group a lasting room, with its identity and history.
- **The chat itself:** opening the app into a room, who a user is, sending and receiving.
- **Push notifications.**
- **A ceiling** on a group's number of people.
- **What an unplaced user sees.**
- **Poor readings:** whether a position whose reported accuracy is very bad is ignored.

## Sandbox

A browser page of dots that can be added, dragged and removed, coloured by group, running calculation 2 on every change, with the parameters adjustable. It shows each group's formation distance and each joiner's join distance. It is local only: it talks to no server and knows nothing of real users.

For the room width limit (2026-11-15) it also has the limit and the margin among its parameters, and a box, "Remember who is together, as the server does", ticked at the start, with a button, "Forget who is together". While ticked, the page hands the calculation the groups of its last result as the rooms, every dot live and nobody held. A group takes the number of the room it holds more than half of, the older if two, and any other group is a new room with the next number (the designer's). Each group's label gives its room's number and its width; a thin line joins its two farthest dots, a dashed line joins two dots within the link distance that share no group, and a dot out for width has a ring. Every distance the page shows comes from `packages/shared`. The page has no hold and no closed apps, so what takes a minute on a phone happens at once there, and the first key of who stays and the second pass for open apps never apply.

It is how the parameters get tuned and how the rules for change over time get designed. Faked positions for a demo on real phones come from the app's own position override (`docs/specs/000-foundation.md`), not from the sandbox.

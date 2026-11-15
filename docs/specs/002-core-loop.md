# Spec 002: The core loop

Author: the lead (Claude), 2026-11-13, from the owner's answers that day, corrected after a design check. It is a whole feature, so it lands on the owner's word. Each choice says whose it is.

## What it is

The least that makes the app a chat: a user opens it, is placed in a room with the users around them, and exchanges text messages with that room. Spec 001 says which groups exist at one moment. This spec turns groups into lasting rooms and carries messages.

It is function only. How it looks is a later round.

## Words

As in `docs/specs/001-room-clustering.md`, plus:

- **room:** a lasting chat. It has an id, the time it began, and members.
- **user id:** a random secret the app makes the first time it opens and keeps on the device. It goes to the server with every report and message, and is never sent to another user.
- **member key:** a short public id the server gives a user when it first sees their user id. Other users see this, never the user id.
- **nickname:** the name a member is shown by in their room, at most 40 characters. The server gives it, and a member's app never sends one (`docs/specs/004-room-names.md`).
- **live:** a user whose newest report is at most `LIVE_WINDOW` old. An open app is live; a closed one stops being live within a minute.
- **connected:** the transport reports the user's connection open. A new connection for a user id replaces the older one.
- **room state:** what a user is told about where they are: no room; or their room's id, when it began, and each member's member key, nickname and whether they are live; and which member key is the reader's; and the room's rough size, how far it reaches from the reader, as `docs/specs/003-room-welcome.md` defines it (none with no room or a room of one).
- **calculation:** one run of the steps under "From groups to rooms". It happens on a fixed tick.

## Rules

**Reporting a position**

1. While the app is open and has a position, it sends a report when it opens, when it returns to the front, when it reconnects, and every `REPORT_INTERVAL` after that. A report carries the user id and the position. A closed app sends none.
2. An app with no position, because permission was refused or no fix has come, sends no report. A user who has never reported has no room state.
3. The server answers every report with the user's room state: the room, its members and their liveness as they stood after the last calculation, and each member's nickname as it is when the server answers. A user reporting for the first time is therefore told "no room", and learns of a room after the next calculation.
4. A position goes to the server and nowhere else. No user is ever sent another user's position or user id.

**From groups to rooms**

5. A calculation runs every `RECALC_INTERVAL`, on a fixed tick from when the server started. Reports that arrive between ticks are only stored. A tick is skipped when no report arrived, nobody stopped being eligible, nobody stopped being live and no hold is running. The server is handed its clock and its tick, so that a test can drive time.

6. Each calculation does these steps in order, without interruption:

   a. **Remove the timed out.** A user who is no longer eligible leaves their room now.

   b. **Calculate.** Run spec 001's two calculations on the newest reports. Users are given to them by user id. Calculation 2 is also handed the rooms as they stand after 6a: each member's room ranked as 6c ranks rooms (the earliest start, then the lower counter), who is held for width and who is held at all, who is live, and each member's score in their room, the even split's score below. (The room width limit, 2026-11-15.)

   c. **Claim.** Each group claims at most one existing room. It may claim a room if it contains more than half of that room's **counted members**: the room's live members, or all its members if none is live. It may also claim a room parted into two exact halves: when exactly two groups each hold exactly half of the room's counted members, and each half is at least two of them, the half that holds the room's **keeper** may claim it, and the other is marked for a new room. The keeper is the counted member with the lowest score, a hash of a secret seed the server draws as it starts, the room's id and the member's user id; it is worked out at every calculation from whoever is counted then. Three equal parts, a half whose other half is scattered, and halves of one counted member claim nothing. A user the width limit holds out of their room (spec 001, calculation 2, `outForWidthUserIds`) is not a counted member of it. So when the limit parts a room into two exact halves there is no draw: the half it holds out holds no counted member, and the half that stays claims the room as more than half. If a group may claim several rooms, it claims the one that began **earliest**, whoever in it is live. Two rooms that began at the same moment go to the lower id. A group that claims no room is **marked for a new room**. (The owner's choice, "majority stays": a room follows its people. Which room survives is the owner's decision of 2026-11-14: "The older one survives. Old rooms will be something of value." That a room whose members all have the app closed still wins is the owner's, 2026-11-14 ("Drop it"). That an exact half-and-half split keeps the room with one half, chosen at random, is the owner's, 2026-11-14; that each half needs two counted members is the owner's, 2026-11-14, accepting the lead's default. That a tie goes to the lower id is the lead's default of 2026-11-14, which the owner let stand the same day. That a room the 1 km limit parts is not drawn is the owner's, 2026-11-15 ("No draw: the half farther from the rest is put out"), and that the side with more than half of its open apps keeps it is the owner's, 2026-11-15 ("The side with more than half the open apps keeps the room").) This is one rule wherever a group may claim more than one room: a merge, a group that walks into a room standing elsewhere (cases 19 and 19a), and a bounce.

   d. **Destinations.** Each user's destination is the room their group claimed, or "a new room" if their group is marked, or "no room" if they are unplaced. "A new room" is one destination: it stays the same destination when the marked group's makeup changes.

   e. **Apply, with a hold.** (The owner asked for the hold, so that wobbling positions do not flip rooms.)
      - A user with no room whose destination is an existing room joins it now.
      - A user whose destination is the room they are in stays, and any hold on them is cleared.
      - A user in a room whose destination is anything else is **held**: they stay where they are. The hold starts at the calculation where that destination first appears, and restarts if the destination changes. The user is **free** at the first calculation that is at least `ROOM_HOLD` after the one where the hold started, if the destination has been the same at every calculation between.
      - A free user whose destination is an existing room moves to it. A free user whose destination is "no room" leaves their room.
      - A marked group gets its new room once at least `MIN_ROOM_SIZE` of its users are free or have no room. The room begins now with exactly those users. Marked groups are handled in spec 001's group order.
      - When a marked group's room begins, the group's other users keep their holds: a hold whose destination was "a new room" carries on, with its start time, as a hold for that room.
      - A hold ends when its user leaves a room for any reason.
      - **A hold for width.** A user out for width at a calculation (spec 001, calculation 2) is held like anyone whose destination is elsewhere, and their hold is for width. It keeps its start for as long as they stay out for width, whatever the destination. It is cleared only when they are back: kept in a part of their own room beside a member of it who is not held, within the take width, 900 m, of every one of their room there. Once free, they leave their room whatever the destination: one that is an existing room is moved to, as for anyone; otherwise they have no room, and count as having none for their marked group, until its room begins. (The owner's hard limit, 2026-11-14: "the farthest out are put out". That the margin works on the way out too, and that a person is back only beside a member not held, are the lead's, 2026-11-15; leaving when free is the designer's.)
      - **A merge.** A user in a group that claimed a room is **tagged** at a calculation when their own room is another the group may claim and at least two of their room's members, live or not, are in the group. A freed user who crosses into a room while tagged crosses **by a merge**. When one does, every other member of the same room still held for the same room and tagged at that calculation keeps the tag on their hold for as long as it lasts, so the last of a room to cross is merged too. Anyone else who changes room is **moved**. (The owner, 2026-11-14: "a merge joins conversations", and a person who walks away to a different room is still moved as before; that "two or more" counts people, not open apps, is the owner's, 2026-11-14, accepting the lead's default.)

   f. **End empty rooms.** A room with no members ends, and its conversation ends with it.

   g. **Tell.** Every connected user whose room, member list or members' liveness changed is sent their room state, before any message that follows it. Outside a calculation, every connected member of a room is also sent their room state when a member's nickname changes (`docs/specs/004-room-names.md`).

7. A room's id is the server's start time and a rising counter, so no id is ever used twice, even across a restart. "Lower id" means the lower counter, compared as a number.

**What a user is told**

8. A room state says why it was sent: `reply` (the answer to a report), `entered` (the user's room is a different one than before, or they had none, and they were moved), `merged` (the user crossed into this room by a merge), `members` (the same room, with a changed member list, liveness or nickname), or `left` (the user now has no room). Every room state also says which rooms the reader was merged out of, oldest first, since they last entered a room any other way: at most the newest eight, and none with no room.
9. A `members` room state lists the member keys that arrived and that left, and each room whose members crossed into this one by a merge at this calculation, with how many: those who crossed, and those of that room still held with the tag kept.
10. The app treats any room id other than the one it holds as a different room and a new conversation, **except through a merge**: when the room id it holds is among the rooms the new state says the reader was merged out of, the conversation carries on. Every line stays, one line marks the moment ("Your room joined an older room.", with a sentence about the new nickname when the reader's changed in the merge), and the member's own lines refused because the room had changed are kept as below. The members of the room that carried on are shown one line for each room that joined it with two or more ("A room of 5 joined yours."). A merged member keeps their nickname unless the older room has ever given it (spec 004). The merged room keeps the older room's age. The app drops a message whose room id is not its current one. One exception: a message of the user's own that is still waiting for the server's answer when the room changes, or was refused as `WRONG_ROOM` or `NO_ROOM`, is kept, first in the new conversation (or on the page with no room). A waiting one still shows as sending; a refusal or no answer marks it as any message is, and if the server accepted it after all, it went to the room left and the line is removed. A refused one keeps its sentence. A message the user sends just as the app learns of the change is kept the same way. Any other message that had its answer goes with the old conversation. Leaving a room drops every kept message, whatever its state; leaving the page with no room drops none, so a kept message lasts at most from the room it was sent in, through no room, to the end of the next room. A message refused as `WRONG_ROOM` or `NO_ROOM` whose change of room has not come by the next pushed room state for the same room is kept only until the next change. Nothing is sent again. The refusal can come on either side of the change: after the room state when the user stays connected, and after a reconnection on either side, depending on whether the message or a report was written first while offline. (The lead, 2026-11-14, as this spec's author: a fix, after reviewers found the message vanished with no word.) When the merge of this rule landed, every phone and browser tab had to reload: an app and a server of different versions fail every room state, because each side's schema requires a field the other does not send (an app from before wants `roomsEndedInto`, which the new server no longer sends; a new app wants `joined` and `mergedFrom`, which an old server does not send).

**Messages**

11. A member sends a text of 1 to `MAX_MESSAGE_LENGTH` characters, counted as Unicode code points, with the id of the room they believe they are in and a token their app made up.
12. The server refuses a message, answering the sender only, with the token and the first of these codes that applies, in this order: `NO_ROOM` (the sender has none), `WRONG_ROOM` (the room id is not the sender's room), `EMPTY`, `TOO_LONG`, and last `TOO_FAST`, the send limit of `docs/specs/007-send-limit.md`.
13. Otherwise the server gives the message an id and a time and delivers it to every connected member of that room, the sender included. A delivered message carries its id, its time, the room id, the sender's member key and nickname, the text, and the sender's token.
14. A message is not kept. A user sees only messages delivered while they were a member and connected. (The lead's default. The team brief offers "what a newcomer sees" as a teammate's feature.)

**Leaving and coming back**

15. A user stays eligible for `ACTIVE_WINDOW` after their last report, connected or not, and so can stay a member with their app closed. They are shown as not live, and nothing is delivered to them.
16. The server keeps everything in memory. After a restart no room exists; rooms form again, as new rooms with new ids, when users report.

## Settings

| Name | Starting value | What it controls | Decided by |
|---|---|---|---|
| `REPORT_INTERVAL` | 30 s | How often an open app reports its position | The lead's guess |
| `RECALC_INTERVAL` | 5 s | The tick on which rooms are recalculated | The lead's guess |
| `ROOM_HOLD` | 60 s | How long a change of room must last before it happens | The owner said about a minute |
| `LIVE_WINDOW` | 60 s | How recent a report makes a user live | The lead's guess |
| `MAX_MESSAGE_LENGTH` | 500 | Longest message, in code points | The lead's guess |

## Cases

Each is a test, named by its number, on the real server with scripted clients and a clock the test drives. "For `ROOM_HOLD`" means each user's destination stays the same at every calculation for that long. Every user reports at least every `REPORT_INTERVAL`, and all of a case's reports land between the same two ticks, unless the case says otherwise or says an app is closed.

**Arriving**

1. **Two users meet.** A and B, with no room, report 20 m apart. Each report is answered "no room". After the next calculation both are sent the same room, `entered`, with each other's nickname and member key.
2. **A third arrives.** D reports 20 m from A. At the next calculation D joins at once. The room keeps its id and start time. D is sent `entered`; A and B are sent `members` with D as arrived.
3. **Alone.** C reports with nobody in reach. The answer is "no room".
4. **No position.** An app with no position sends no report and is sent nothing.

**Messages**

5. **A message.** A sends "hello" with the room's id and a token. A and B each receive it once, with the same id and time, the room id, A's member key and nickname, and the token.
6. **Refused.** From C, who has no room: `NO_ROOM`. With another room's id: `WRONG_ROOM`. Empty: `EMPTY`. 501 code points: `TOO_LONG`. Each answer goes to the sender only, and nothing is delivered. A message of 300 emoji that are two units each is accepted.
7. **Never across rooms.** A message is never delivered to a user in another room.

**Rooms that hold**

8. **Wobble.** A room of 4 whose fresh groups alternate between two pairs and one group of 4, every 30 s for 5 minutes. Nobody's room changes, and nobody is sent `entered` or `left`.
9. **Timed out of three.** In a room of A, B and D, D stops being eligible while A and B keep reporting. D leaves at that calculation. A and B keep the room and are sent `members`.
10. **Two time out together.** In a room of 4, two users stop being eligible between the same two calculations. The other two keep the room.
11. **Left alone, then rejoined.** In a room of A and B, B stops being eligible. A stays in the room alone. B reports again 20 s later and rejoins at once: same room id, same start time.
12. **Left alone for good.** As case 11, but B does not return. After `ROOM_HOLD`, A is sent `left` and the room ends.

**Rooms that change**

13. **An uneven split.** A room of 5 becomes groups of 3 and 2 for `ROOM_HOLD`. Until then, a message from one of the 2 still reaches the 3. Then the 2 are sent `entered` with a new room, and the 3 keep the room and are sent `members`.
14. **An even split.** A room of 4 becomes two groups of 2 for `ROOM_HOLD`. Then the pair that holds the keeper keeps the room, its id and its start, and is sent `members` with the other two left; the other pair is sent `entered` with a new room. Run once for each pair, under a seed the test chooses. Nobody is told anything before the hold ends.
14a. **Three equal parts.** A room of 6 becomes three groups of 2 for `ROOM_HOLD`. The room ends and three rooms begin.
14b. **An exact half walks into an older room.** 2 of a room of 4 walk to an older room of 3 for `ROOM_HOLD`, under two seeds. With the keeper among the walkers: they are sent `merged` with the older room and their nicknames, the two who stayed are sent `entered` with a new room, and the room of 4 has ended. With the keeper among those who stayed: the walkers are sent `entered` with new nicknames, and the two who stayed keep the room and are sent `members` with two left.
15. **A merge.** A room of 5 and a room of 3 that began later become one group for `ROOM_HOLD`. Until then each room's messages stay in it. Then the three are sent `merged` with the older room's id and start, the room of 3 among the rooms they were merged out of, and their nicknames unchanged; their room ends; the five are sent `members` with three arrived and the room of 3 joined with three. Nobody is sent `entered`.
16. **A stale message.** After case 15, a message from one of the three carrying their ended room's id is refused `WRONG_ROOM`.
17. **A merge of equals.** Two rooms of 3 that began at different times become one group for `ROOM_HOLD`. The one that began earlier survives, though its members are the ones who walked; the younger room's three are sent `merged`.
18. **Three rooms merge.** Rooms of 2, 3 and 4, which began in that order, become one group for `ROOM_HOLD`. The room of 2, the oldest, survives; the other seven are sent `merged` into it and their two rooms end. The two are sent `members` with seven arrived and both rooms joined, in room-id order.
19. **A room follows its people.** 5 of a room of 9 walk to stand with a room of 3 that began later, for `ROOM_HOLD`. The walkers keep their room. The 3 already there are merged into it and their own room ends. The 4 left behind get a new room and are sent `entered`, with new nicknames. This holds as written because the room of 9 is the older one.
19a. **The walkers' room is the younger.** As case 19, but the room of 3 began first. The walkers are merged into the room of 3, which survives, and the room of 9 ends. The 3 are sent `members` with five arrived and the room of 9 joined with five. The 4 left behind get a new room and are sent `entered`.
20. **Closed apps do not hold a room.** In a room of 5, three users close their apps and stop being live. The other two then move 80 m away together and keep reporting, for `ROOM_HOLD`. The two keep the room. The three get a new room.
20a. **An old room with every app closed still wins a merge.** A room of 4 with no live member, and a younger room of 3 live users who walk to stand among the 4, for `ROOM_HOLD`. The room of 4, the older, survives, and the 3 are merged into it.
20b. **An older room with one live member survives.** As case 20a, but one of the 4 is live. The room of 4 survives, the 3 are merged into it, and the live one is sent `members` with the room of 3 joined with three.

**A merge joins conversations**

27. **A walker is moved.** 2 of a room of 5 walk into another room for `ROOM_HOLD`, once older and once younger. They are sent `entered` with no room merged out of and new nicknames, and that room is told no room joined.
28. **Alone among closed apps.** In a room of 3, two have closed the app. The third walks into an older room and is sent `entered` with a new nickname; that room is told no room joined. The two with closed apps get a new room.
28a. **A room of three with one app open is absorbed where it stands.** In a room of 3, two have closed the app, and an older room walks to them for `ROOM_HOLD`. The awake one is sent `merged` with their nickname; the older room is told the room of 3 joined with three; each sleeper's next reply has the older room, the room of 3 merged out of, and the same nickname.
29. **A crossing over two calculations.** Two of a younger room of 3 walk to an older room, and the third follows two ticks later. Each is sent `merged` at their own calculation, the third with their nickname kept; the first `members` state names the room of 3 joined with three, the second with one.
30. **One goes elsewhere.** As case 29, but the third goes out of reach as the first walks, and the second follows two ticks later. Both walkers are sent `merged`, the second by the kept tag; the third is sent `left`.
31. **Two turn back.** 3 of a room of 5 start across to an older room and 2 of them turn back before anyone has crossed. The one who goes on is sent `entered`.
32. **A walker beside a merge.** As case 15, with one member of a third room of 5 walking to the same spot at the same time. That walker is sent `entered`, and the five are told only the room of 3 joined.
33. **Away at the merge.** One of case 15's three has the app closed at the merge. On reopening, the reply has the merged room, the room of 3 merged out of, and the same nickname.
34. **Away for two merges.** The reply names both rooms merged out of, oldest first.
35. **Moved afterwards.** A merged member who walks to a third room is sent `entered` with no room merged out of.
36. **Later states still say it.** After case 15, a member of the three is sent `members` when someone arrives and when someone changes nickname, and both still name the room of 3 as merged out of.

**The room width limit** (2026-11-15). Each runs with the limit at 120 m and the margin at 15 m, and again with every distance a quarter longer, its users on one east–west line.

W1. **A room past its take width takes nobody.** A room of five 24 m apart. A sixth reports 40 m beyond its west end for two holds: every reply says no room, and the five are sent nothing. A seventh 20 m from the sixth: both `entered` with a new room; the five still nothing.
W2. **Going too far.** Its east end member reports 25 m farther out for `ROOM_HOLD`: until then their message reaches the room; then they are sent `left`, and the four `members` with one left. From their old spot within the hold: nobody is sent anything. At the starting limit: nothing.
W3. **No merge when too wide together.** Two rooms of three that began at different times, 85 m between their near ends, and a person with no room between them for a hold: `entered` with the older room, its members `members`, the younger room nothing. Formed in the other order: the other room. At the starting limit the younger room is sent `merged`.
W4. **A newcomer does not put a member out.** A at 0 and B at 8 together, and C at −95 in their room. D, in no room, reports 40 m east of A for two holds: D is answered no room; the others are sent nothing.
W5. **The limit decides, not the draw.** One room: two awake at the west end, two with their apps closed between, two awake 126 and 129 m from the west end. Under a seed that keeps the west pair and one that keeps the east pair: the east pair is sent `entered` with a new room, new nicknames and no room merged out of; the west pair `members` with two left. Then with the east pair stepping 6 m farther at the next calculation: the same, at the same time, under both seeds.
W6. **Put out while their company is held.** A room's east end member is put out; 10 s later a member of another room arrives 20 m beyond them. One hold after being put out the member is sent `left`, and 10 s later both are sent `entered` with one new room.
W7. **Throughout.** Each case ends with the scene's end-of-case checks; W1 with its reports in another order gives the same rooms and ids.
W8. **A phone either side of the limit.** The room of five; its east end member reports 25 m out, then 4 m nearer than that: `left` one hold after the first report past the limit, and the four `members`.

**Leaving and coming back**

21. **Not connected.** A member whose app is closed stays in the member list, is shown as not live after `LIVE_WINDOW`, receives nothing, and leaves when no longer eligible.
22. **Reconnect.** A member loses the connection, reconnects and reports. The answer carries their current room state, and they receive messages sent from then on. If a second connection opens for the same user id, a message reaches that user once.
23. **Restart.** After a restart at a later clock time, two users 20 m apart who report are each answered "no room", then get a room whose id was never used before.

**Throughout**

24. **Private.** Nothing sent to any app contains another user's position or user id.
25. **Order does not matter.** The same reports, one from each of several users, arriving in a different order between the same two ticks, give the same rooms with the same ids.
26. **Every room state names its reader.** Every room state a user is sent, a reply or a push, with a room or with none, carries that user's own member key. A message is shown as the reader's own only when the server says the reader sent it: its member key is the reader's. (The lead, 2026-11-14.)

## Accepted for now

- **A room follows its people, not its spot** (the owner, 2026-11-13, for now). People who walk together keep their room. They take over the room of people already standing where they arrive only when their own room is the older (case 19); when it is the younger, they are merged into the room already there, keeping their conversation, and their own ends (case 19a). The second half follows from the owner's decision of 2026-11-14 that the older room survives, as the lead read it, and was accepted by the owner on 2026-11-14 ("We land the old room rule"), for now, to be revisited when the points and leaderboards are designed. The team brief says a room is a place; it now says this too.
- **Rooms change about a minute late.** Someone who walks from one room's area into another's keeps the first room's chat for `ROOM_HOLD`, and for up to twice that if they pass through having no destination on the way.
- **A newcomer can wait.** A user with no room joins an existing room at once, but if the only people near them are still held in another room, they wait until those people are free.
- **Which tick a report lands on can change the outcome.** Two people arriving on the same tick, or one tick apart, can leave a room with different halves.
- **One live member can decide a room.** If everyone else's app is closed, the room goes where that one person goes, by either path the 1 km limit allows: one who walks past 1 km from the closed apps while still tied to them keeps the room, and the closed apps too far from them are put out; one who jumps out of reach in one report has no room, and the room ends (the room width limit, 2026-11-15).
- **People can bounce once,** among people who fit together within the 1 km limit. When a group leaves a room in stages, the first to leave are moved back into the old room a minute later whenever those who follow are more than half of what is left of it, because the old room is the older, however many are in the new one. This follows from the owner's decision of 2026-11-14 that the older room survives, as the lead read it, and was accepted by the owner on 2026-11-14 ("We land the old room rule"), for now, to be revisited when the points and leaderboards are designed.
- **Size does not count.** Two people who carry an old room into a crowd merge the whole crowd into it, and the crowd's room ends, if each of them is within 900 m of everyone in the crowd (the room width limit, 2026-11-15). This follows from the owner's decision of 2026-11-14 that the older room survives, and was accepted by the owner on 2026-11-14 ("We land the old room rule"), for now, to be revisited when the points and leaderboards are designed.
- **A room can be brought to a group that never walked to it.** One member of an old room who is joined to a younger group by spec 001's widening search, up to `REACH_LIMIT` away and within 900 m of every member of the group, brings that whole group into the old room. This follows from the owner's decision of 2026-11-14 that the older room survives, and was accepted by the owner on 2026-11-14 ("We land the old room rule"), for now, to be revisited when the points and leaderboards are designed.
- **A member of the room that carried on who was not connected at a merge is shown no line for it.** A calculation tells only connected phones, and a reply carries no `joined`, so a phone that was in a pocket sees more members and nothing that says why. The cure is the server keeping, for each user, the joined rooms they were not told and sending them with the next reply: about 40 lines. (The owner, 2026-11-14, accepting the lead's default.)
- **Two known ways a merge can still empty a conversation.** A room learnt from a reply reaches the phone's message list a render late; if a second merge's room state is pushed inside that render, the list follows the push, the late effect then moves it to the reply's room and empties it, and the next merges into a conversation with nothing in it but the marker (`docs/zones/rooms.md`, the trap). And a phone that misses nine merges in a row, away for all of them, no longer finds the room it holds among the eight the server names, so it treats the merge as a move. Both rare; the cure for the first is the zone doc's, dispatching a reply's room where the reply is applied. (The lead, 2026-11-14.)
- **A message sent in the instant of a merge is refused as today.** It names the room merged out of, is answered `WRONG_ROOM`, and its line stays in the kept conversation marked not sent. (The owner, 2026-11-14, accepting the lead's default.)
- **The few left behind when most of a room merges away still lose their conversation and get new names.** (The owner, 2026-11-14, accepting the lead's default.)
- **An even split is drawn only when each half has two counted members,** so four friends who part two and two with one app open a side both lose the room when they walk apart; when the 1 km limit parts them, the half that stays keeps it. (The owner, 2026-11-14, accepting the lead's default; the second half is the room width limit's, 2026-11-15.)
- **An old room can no longer grow past 1 km by absorbing others.** Rooms that meet become one only when everyone of one is within 900 m of everyone of the other; otherwise they go on side by side, each with its own age. So at a gathering wider than that the oldest room is not the gathering's one room, a younger room beside it never takes its age, and the oldest room can be the small one in the corner. (The room width limit, 2026-11-15.)
- **A newcomer can cost a member their room in two ways the 1 km limit adds,** beside today's three (standing beside a member who stands alone, standing with others nearer to a lone member than that member's own room-mates, and standing between two rooms that fit). A newcomer at the far edge of an older room can call off a younger room's merge into it in the minute it is happening, and both rooms go on. A newcomer at the far edge of a crowd can take the place of a member who is joining that crowd from more than 50 m away, so that member is left with no room, and loses theirs if they were the only one of their room there with the app open. (The room width limit, 2026-11-15; a cure is left for after the first trial on phones.)
- **A room the 1 km limit parts three or more ways, none holding more than half of its open apps, can go to a side with fewer open apps than a side put out.** The owner's rule that the side with more than half the open apps keeps the room says nothing then, and the farthest out go. It needs a gathering over 2 km long. (The room width limit, 2026-11-15.)
- **The seed behind an even split can probably be learnt** by someone who records about 40 splits from browser tabs under ids they chose, which lets them make an id that is the keeper of one room. (The lead, 2026-11-14.)
- **A change of nickname whose push and reply were both lost leaves the phone's stored name stale,** and the next merge then shows the longer sentence, blaming a clash for a change the person made. The cure, if wanted, is a log action that stores only the nickname; not adding the nickname to the room effect's dependencies, since a room action for the same room marks refused lines as carried. (The lead, 2026-11-14.)
- **A kept message goes when the room it was kept into is left, whatever its state** (rule 10). A room is usually kept for at least `ROOM_HOLD`, but someone moved out of the room they were kept into at the next calculation sees "Not sent" for under one `RECALC_INTERVAL`, and a kept message still waiting when that room is left goes unmarked. (The lead, 2026-11-14.)
- **A message sent in the moment between the screen showing a room learnt from a report's reply and the message list following it.** When the list was in another room, it is kept, then dropped as the list enters that room; if the server refuses it for a reason other than the room, nothing shows it was refused. When the list was on the page with no room (a reopened app, the usual case), it is kept into the room: a refusal shows on it, and an acceptance removes it while its delivered copy appears. (The lead, 2026-11-14.)
- **A message marked "may or may not have been delivered" goes with the old conversation** when a reconnection reveals that the room changed. (The lead, 2026-11-14.)
- **Send clears the writing place even when nothing is sent,** because the connection stopped between the screen being drawn and the press. (The lead, 2026-11-14.)
- **A kept message that ends "may or may not have been delivered" is not replaced by its own delivered copy,** so both can show. (The lead, 2026-11-14.)
- **The screen is plain.** A refused message stays in the list and leaves the composer. The composer allows more than the server accepts, and the server refuses the excess. After "open somewhere else" the last room stays on screen. A new message scrolls the list to its end, also for someone reading older ones. (The lead, 2026-11-14; for the round that designs how it looks.)

## What must not happen

- A user's position or user id reaching another user.
- A message delivered twice, or to a room the sender is not in.
- A room's conversation continuing under a different room id, except through a merge.
- A person who walked to another room keeping the old conversation; two members of one room with one nickname; a conversation emptied by a merge, but for the two ways under "Accepted for now".

## Not in this spec

- **The rules for movement,** beyond "majority stays" and the hold. The owner designs them after watching the sandbox.
- **Earlier messages** for someone who arrives, and anything kept after a restart.
- **What a user with no room sees and can do,** beyond being told they have none. For whoever specifies it: a person can be counted among many people close by and still have no room, beside a room that cannot take them (the room width limit, 2026-11-15).
- **Notifications.**
- **A leaderboard of the longest-lasting rooms.** It is the owner's idea, 2026-11-13, and not yet a spec. A room records when it began so that it can be built.

## Decided questions

- **Which room survives a merge:** the older one, whoever in it is live (rule 6c). The owner, 2026-11-14: "The older one survives. Old rooms will be something of value." It replaced the room sharing the most live members with the group, which was the lead's default; and the owner dropped the lead's default that a room with no live member ranks last, the same day ("Drop it").
- **A merge joins conversations** (rules 6e and 10): the owner, 2026-11-14.
- **An exact half-and-half split keeps the room with one half, chosen at random** (rule 6c): the owner, 2026-11-14; except when the 1 km limit parts the room: then there is no draw, and the half farther from the rest is put out (the owner, 2026-11-15).

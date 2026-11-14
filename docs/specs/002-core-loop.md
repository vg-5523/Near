# Spec 002: The core loop

Author: the lead (Claude), 2026-11-13, from the owner's answers that day. **Draft:** it has not been through the design check, and the owner has not read it. It is not built until both have happened. It is a whole feature, so it lands on the owner's word.

## What it is

The least that makes the app a chat: a user opens it, is placed in a room with the users around them, and exchanges text messages with that room. Spec 001 says which groups exist at one moment. This spec turns groups into lasting rooms and carries messages.

It is function only. How it looks is a later round.

## Words

As in `docs/specs/001-room-clustering.md`, plus:

- **room:** a lasting chat. It has an id, the time it began, and members. At any moment a room corresponds to one group.
- **room state:** what a user is told about where they are: no room, or their room's id, when it began, and its members' names.

## Rules

**Reporting a position**

1. While the app is open, it sends a position report when it opens, when it returns to the front, and every `REPORT_INTERVAL` after that. It sends none while closed.
2. A position goes to the server and nowhere else. No user is ever sent another user's position.

**From groups to rooms**

3. Every `RECALC_INTERVAL`, if a report arrived or a user stopped being eligible since the last time, the server runs spec 001's two calculations on the newest reports.
4. Each group is then matched to a room. This is the owner's choice, 2026-11-13, "majority stays", as a stand-in until the rules for movement are designed:
   - A group **keeps** an existing room if it contains more than half of the members that room had after the previous calculation.
   - A group that could keep more than one room (two rooms merged) keeps the one it shares the most members with. On a tie it keeps the room that began earlier, then the one with the lower id. The other room ends.
   - A group that keeps no room gets a new room, which begins now.
   - A room that no group keeps ends, and its conversation ends with it.
5. A room's members are its group's members.

**What a user is told**

6. A user is sent their room state when they first report, and again whenever it changes: they gain or lose a room, their room becomes a different room, or its members change.
7. When a user's room becomes a different room, they are told that it did, so the app can show that the conversation is a new one.

**Messages**

8. A member sends a text message of 1 to `MAX_MESSAGE_LENGTH` characters. A user with no room cannot send.
9. The server gives the message an id and a time, and delivers it to every member of the sender's room whose app is connected, the sender included. The room is the one the sender is in when the server receives the message.
10. A message is not kept. A user sees only messages delivered while they were a member and connected. (The lead's default. `docs/TEAM-BRIEF.md` offers "what a newcomer sees" as a teammate's feature.)

**Names**

11. Each user has a nickname of two random words, made by the app the first time it opens and kept on the device. Members see each other's nicknames and nothing else about each other. (The lead's default. The brief offers naming as a teammate's feature.)

**Losing the connection**

12. A user stays a member for `ACTIVE_WINDOW` after their last report, connected or not, as spec 001 defines. A message is not delivered to a member who is not connected.
13. When the app reconnects it reports its position again and is sent its room state.
14. The server keeps everything in memory. After a restart no room exists; rooms form again as new rooms when users report.

## Settings

| Name | Starting value | What it controls | Decided by |
|---|---|---|---|
| `REPORT_INTERVAL` | 30 s | How often an open app reports its position | The lead's guess |
| `RECALC_INTERVAL` | 5 s | How often rooms are recalculated, at most | The lead's guess |
| `MAX_MESSAGE_LENGTH` | 500 | Longest message, in characters | The lead's guess |

## Cases

1. **Two users meet.** A and B report positions 20 m apart. Both are sent a room state with the same room and each other's nicknames.
2. **A message.** In that room A sends "hello". A and B each receive it once, with the same id and time.
3. **Alone.** C reports with nobody within reach. C's room state is "no room", and a message from C is refused.
4. **A third arrives.** D reports 20 m from A. The room keeps its id and its start time. A, B and D are sent the new member list.
5. **One leaves a room of three.** D stops being eligible. A and B keep the room: they are 2 of its 3 members.
6. **One leaves a room of two.** B stops being eligible. A has no room, and the room ends.
7. **An even split.** A room of 4 becomes two groups of 2. Neither has more than half, so both get new rooms and the old room ends. All four are told their room is a different one.
8. **A merge.** A room of 5 and a room of 3 become one group. It keeps the room of 5. The three are told their room is a different one; the five are sent a new member list.
9. **A merge of equals.** Two rooms of 3 become one group. It keeps the one that began earlier.
10. **Wrong room.** A message from a member is never delivered to a user in another room, including a user who was in the sender's room one calculation earlier.
11. **Not connected.** A member whose app is closed stays in the member list for 30 minutes and receives nothing.
12. **Reconnect.** A member loses the connection, reconnects, and reports. They are sent their current room state and receive messages sent from then on.
13. **Too long.** A message of 501 characters is refused with a code, and nothing is delivered.
14. **Positions stay private.** Nothing sent to any app contains another user's position.

## What must not happen

- A user's position reaching another user.
- A message delivered twice, or to a room the sender is not in.
- A room's conversation continuing in a room with a different id.

## Not in this spec

- **The rules for movement,** beyond "majority stays". The owner designs them after watching the sandbox.
- **Earlier messages** for someone who arrives, and anything kept after a restart.
- **Choosing or changing a name.**
- **What a user with no room sees and can do,** beyond being told they have none.
- **Notifications.**
- **A leaderboard of the longest-lasting rooms.** It is the owner's idea, 2026-11-13, and not yet a spec. A room records when it began so that it can be built.

## Open questions

- Should the room that survives a merge be the larger one, as here, or the older one? The owner's leaderboard idea would reward the older.
- A closed app keeps its user in the member list for 30 minutes. Should members be told who is connected?

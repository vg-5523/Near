# Rooms and messages

The core loop of spec 002. A pure step in `packages/shared` turns each calculation's groups into lasting rooms; the server keeps them, tells each user their room and carries messages; the app reports its position and shows the room and its messages. A feature about rooms, members or messages builds on these three.

## What it covers

Folders: `packages/shared/src/room-step.ts` and the protocol files for rooms, messages and the position report; `apps/server/src/rooms`, `apps/server/src/handlers/rooms.ts` and the test scene in `apps/server/src/testing`; in `apps/mobile`, the chat screen, its three hooks, and the position keeper, the message log, the member list and the send choice under `src/lib`.

Not here: which groups exist at one moment (`docs/zones/shared.md`); the connection, the wrapper and the test harness (`docs/zones/server.md`); the app's connection, identity and position sources (`docs/zones/mobile.md`).

## Invariants and contracts

- **In the step, claims are worked out after the not-eligible have left and before anyone is moved.** A claim read after a move counts a different majority. Proof: none that names it; a reviewer walked rule 6 through the cases with a hold, a merge and a split by hand.
- **A free user whose group cannot begin a room yet keeps their hold.** It looks redundant. It is what keeps the skip test from stalling that group. Proof: none known.
- **A reply shows the last calculation, not now:** the room, its members, who is live and every nickname. A user reporting for the first time is told "no room", and the store has no nickname for a user who has not been through a calculation. Proof: `apps/server/src/rooms/roomStore.test.ts`, for the nickname.
- **Member-key order is by the key's number, so that `m10` comes after `m9`,** through one comparator for a room's members and for `arrived` and `left`. Proof: spec 002 case 19's member list. No asserted `arrived` or `left` list mixes one-digit and two-digit keys, so a second comparator for those would be held by nothing.
- **The view is replaced whenever the step's state is set.** It builds each room's member list once per calculation, so a view kept across a new state answers with the old members. Proof: none.
- **An impossible state in the step throws, and on the server that fails every tick from then on:** rooms stay as they were. No input is known to reach one. Proof: none possible through the exports.
- **A time on the wire is a whole number of milliseconds, zero or more.** A room id is built in the step from the feature's start time, which is not `/whoami`'s, and pattern-checked by the protocol: a start time that is not whole fails every room state. Proof: the time rows in `packages/shared/src/protocol/rooms.test.ts` and `messages.test.ts`.
- **The largest `message:send` must fit one frame of the transport.** The text's transport bound counts code points, and one code point can cost six bytes as JSON; the sum is beside the bound. Adding a string to that message, or raising a bound, means doing the sum again. The shared tests pass at any bound. Proof: `apps/server/src/handlers/rooms.limits.test.ts`, over WebSocket only.
- **zod counts a string's `min` and `max` in code points; `length` and a text field's maximum length count UTF-16 units.** The composer's cap can therefore only be stricter than the protocol's.
- **A pattern the app runs holds no Unicode property escape.** Nothing has shown that the phone's engine accepts one, and the tests and the web build would pass while every phone failed as the app loaded. Proof: none.
- **Every room state names its reader as `you`, and the app knows its own member key only from it.** The server reads the recipient's key in the room view, beside the shared room and never inside it: a room is built once per calculation for all its members, so a `you` put in the cached room would tell every member they are the first one asked. A delivered message is the reader's own exactly when its member key is `you`; nothing is while no room state has come. Proof: case 26, the scene's reader check that ends every case (seen to fail on a planted wrong key, and on no state checked), and `apps/mobile/src/lib/messageLog.test.ts`.
- **A delivered line keeps the "own" it was given when it arrived.** A later room action with the same room id and another `you` stores the new key and recomputes no line. That is safe only because a member key lasts as long as the server runs and a restart changes every room id; a feature that lets a key change within one room has to recompute the lines. Proof: `apps/mobile/src/lib/messageLog.test.ts` holds that the new key is stored; nothing holds that no line is recomputed.
- **A room id with no reader exists only in a hand-made action.** The hooks dispatch the pair `roomAction` makes from a room state, which always holds `you`; the log's tests build `{ roomId, you: null }` by hand to show nothing is own then. Proof: none for the hooks.
- **A user id can look like a member key.** `m1` is a valid user id, so "a user id is refused where a member key belongs" holds only for the ids the app makes, which never match the member-key pattern. Proof: the member-key rows in `packages/shared/src/protocol/rooms.test.ts`, for the app's ids only.
- **A token only matches the reader's own delivery to its line.** Every member is sent every token, so another member's message carrying one of mine changes nothing of mine: not my line, not the tokens I wait for. Proof: the forged-token tests in `apps/mobile/src/lib/messageLog.test.ts`, each seen to fail with a token deciding again.
- **A new connection can be pushed a room state before its first reply, and a reply can be applied after a newer push.** The app orders them by ticket. Proof: `apps/mobile/src/lib/replyOrder.test.ts`.
- **The message list follows the room from two places,** the screen's room state and the pushed room state, and both go through `roomAction`, which carries the room id and `you` together. Removing either place reopens a gap in which a message for the new room is dropped; a room action with the room id alone would leave the log with no reader. The log stores `you` even when the room id is unchanged. Proof: the room-action tests in `apps/mobile/src/lib/messageLog.test.ts`, for the reducer; none for the two places.
- **The reader's own chip is never shown as away, and is marked by an outline as well as "(you)".** A reply carries the last calculation's liveness, which can be older than the report it answers; and a nickname is text a member's app sends, so it can hold "(you)" but not the outline. Which chip is the reader's is `memberChips`'s, by member key. Proof: `apps/mobile/src/lib/memberList.test.ts`; the outline itself is held by no test.
- **Two users' room states differ in `you` even when both are told the same.** A test comparing two users' states compares them without it (`withoutReader` in the scene), and leaves `you` to the scene's reader check. The scene knows each user's key by the order of first answered reports: the nth is `m<n>`. A case that makes a user report outside the scene breaks that count.
- **A trigger during a report is dropped.** That is safe only because the transport fails every pending reply when it disconnects, so a report in flight always ends. Proof: `apps/mobile/src/lib/positionKeeper.test.ts`, for the drop.
- **The report status can lag the connection.** A screen reads "replaced" and "stopped" from the connection, never from the report status. Inside the keeper, a report that ends undelivered or with no position asks whether the connection has stopped before it hands on its status; a refusal, a success and a thrown failure do not ask. Proof: the "ends as stopped" tests in `apps/mobile/src/lib/positionKeeper.test.ts`.
- **A type test does nothing in the test run.** `expectTypeOf` is held only by the type step, through the app's test tsconfig, and it holds the type it names: an alias tested alone says nothing about the field meant to use it. The alias of a report's refusal codes could itself be widened to any string and nothing would fail.
- **Send stays pressable for a draft over the transport bound.** `chooseSend` answers "too long" for it, and the message is shown as refused without being sent, so the user is told why. A text within that bound and over the server's own limit is sent and refused by the server.
- **A stored-value loader calls its `read` and `write` detached from their object.** Hand it arrow functions.
- **Each `open()` of the position keeper may ask for the location permission.** It runs once per mount; an effect that ran again would ask twice at once. Proof: none.
- **The chat screen stays mounted under the debug screen,** so its report interval keeps running there. Read in the navigator's source for the web; not seen on a phone.
- **"Sent." is not a step every message passes through.** The server sends the delivery before the reply, so it shows only when the sender's own delivery was lost.
- **The wiring of the three hooks is held by no test.** Their rules are in plain modules that are tested; a hook that stopped calling one would pass the gate.

## What has gone wrong

- Every test ran with the hold and the live window at one value, so swapping the two settings anywhere passed everything. Two settings of one unit are tested at different values, and each way round.
- Every case's users arrived in the order their ids sort, so three orders were one order and deleting a sort passed every case. A test of an order feeds input in another order.
- "Receives nothing" was asserted on a connection the test had already closed. It is asserted on a connection that could have received something.
- The privacy scan passed on an empty transcript, matched a coordinate only as its exact text, and was never shown to be handed the case's own ids. A scan is shown to catch a planted leak of each kind, and fails when it was given nothing to look for or nothing to look at.
- The text's transport bound was written in the wrong unit, so a text the schema accepted closed the connection. A bound is tested by sending the largest thing it allows.
- The app's rules lived in hooks that no test reached, so the gate passed with reporting broken. A rule goes in a plain module with its timer and its sources handed in, and the hook only wires it.
- After "open somewhere else" the composer stayed on and answered "the server did not answer in time" for a message never sent. A control that cannot work is off.
- A report in flight when the connection stopped overwrote "stopped" with "not delivered". A late answer is checked against what has happened since it was asked for.
- Invisible characters were written into a test as themselves, where nobody could tell which one a row held. They are written as escapes, and the file's bytes are read afterwards (`docs/KNOWN-ERRORS.md` has the tool behaviour that put them there).

## Reuse

- The step: `advanceRooms`, `needsCalculation` for the skip, `roomOfUser`, and `checkRoomSettings`.
- The server: `RoomStore`, `createRoomView`, and `messageRefusal` for the order in which a message is refused.
- The cases' scene, `startScene` in `apps/server/src/testing/roomScene.ts`: named users at spots measured from one origin, ids that sort against arrival when a case asks, `endOfCaseProblems` (`scanForPrivateData` and `readerProblems`), `noRoomReply` and `withoutReader`.
- The app: `messageLogReducer` and `roomAction`, `memberChips`, `createPositionKeeper`, `chooseSend`, `createReplyOrder`, and `createStoredValueLoader` for a value made once and kept on the device.

## How to verify

`npm run check`: the spec's cases run on the real server and are named `spec 002 case <n>`. A case ends with `endOfCaseProblems`: the reader check of case 26, and the scene's privacy scan, which fails on any number sent to a phone that is not whole and on a key named like a position or a user id: a feature that sends a fraction teaches the scan first. The scan also reads the server's log, keys and values, for each nickname and text of the case as a whole word, so a case names nobody "message", "rooms" or any other word the server logs. It counts what the scene handed it against the replies it saw: a report or a message sent through a client's `request`, not through the scene, fails the case as "fewer positions" or "fewer texts". In a scene, asking for a user's id creates the user, and what a user received is read from their current connection only. The scene's own search for events takes any string as an event's name: a name that matches nothing returns an empty list, and "nobody was told" then passes on nothing, so a name is taken from the protocol's definition. A test server whose live window is shorter than the report interval plus one tick refuses to start.

Then `npm run dev:start` and the web build as three users, two 20 m apart and one far away (`/?user=<id>&lat=<lat>&lng=<lng>`), and a second tab with one user's id to see "open somewhere else". Two tabs with no `?user=` share one stored id, so the second replaces the first. `scripts/room-step.probe.ts` times the step on a large room.

Not run on a phone or an emulator: the keyboard over the composer, the permission dialog, a refused permission, and return to the front.

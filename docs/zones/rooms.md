# Rooms and messages

The core loop of spec 002, and the nicknames the server gives (`docs/specs/004-room-names.md`). A pure step in `packages/shared` turns each calculation's groups into lasting rooms; the server keeps them, tells each user their room and carries messages; the app reports its position and shows the room and its messages. A feature about rooms, members or messages builds on these three.

## What it covers

Folders: `packages/shared/src/room-step.ts`, `packages/shared/src/reach.ts` and the protocol files for rooms, messages, nicknames, the reach and the position report; `packages/shared/src/room-moves.ts`; `apps/server/src/rooms` (the offer to other features included), `apps/server/src/featureRooms.ts`, `apps/server/src/handlers/rooms.ts`, and the test scene and the probe feature in `apps/server/src/testing`; in `apps/mobile`, the chat screen, its five hooks, and the position keeper, the message log, the member list, the send choice and the nickname choice under `src/lib`; and the keeper of a feature's state by room, `src/lib/featureStateKeeper.ts`, with its hook `useFeatureState`.

Not here: which groups exist at one moment (`docs/zones/shared.md`); the connection, the wrapper and the test harness (`docs/zones/server.md`); the app's connection, identity and position sources (`docs/zones/mobile.md`).

## How a feature follows rooms

A feature other than the rooms feature never sees the store, a position or a user id. Its factory is handed `start.rooms`, of type `Rooms` in `apps/server/src/featureRooms.ts`, made by `apps/server/src/rooms/roomsOffer.ts`. Through it a feature reads a room exactly as its members' phones are told it (`room`, `roomOf`), checks that the user behind a request is in the room they name (`askerIn`, `memberKeyOf`), sends its own events to a room or a member (`sendToRoom`, `sendToMember`), and registers its listeners once, in its factory (`listen`): `roomsChanged`, once per calculation that moved someone, with every move in member-key order and every ended room with the rooms its last members went `into`; and `messageDelivered`, once per delivered message, with its room and time only. A one-off timer is `scheduler.after`. On the app, `useFeatureState(roomState, SOURCE)` gives the feature's state for the room the screen holds.

Three rules for a feature's requests (the lead's, 2026-11-14): a request about a room carries the room id and is answered `WRONG_ROOM` whenever `askerIn` is `null`, one code for no report, no room, another room and no such room, so a reply never says whether a room exists; a request that names a member is answered with one code unless that member is in `asker.room.members` now; and no reply depends on what a send did. The payload's schema takes the room id as any short string, so the handler and not the schema refuses it.

What a feature builder gets wrong:

- Inside a listener, `rooms` already shows the rooms after the calculation. Who was in a room before it is known only from the moves: a member with `from` equal to the room was in it.
- What a handler reads from `rooms` holds only until its first `await`; a calculation can run in the gap.
- A listener must not `await`. Awaited work from a listener goes through `scheduler.after(0, task)`, whose task runs in a later turn and looks its own state up again first.
- `into` covers only the members who left the room at the calculation that ended it. A hold is per member, so a side that walks over to another room can arrive across several calculations, and those who went earlier look like plain arrivals.
- The source handed to `useFeatureState` must be the same object on every render, a module-level constant. A source made in the render body rebuilds the keeper at every render.
- `useFeatureState` serves one whole state per room. State that follows a member across rooms, such as a count kept by member key, needs its own keeping on both sides.
- A feature on the handler index is run by every test server already. A scene's `features` option is for a feature that is not on the index, such as the probe; a feature on the index passed there too is built twice and refused ("listens to the rooms twice").
- State kept for a room that ended is unreachable whether or not the feature drops it: every request about that room is refused `WRONG_ROOM`. No scene case can hold the drop; hold it in the feature's own store test. (Room polls, spec 005: its cases 9 and 10 hold "carried nowhere", and `apps/server/src/polls/pollStore.test.ts` holds the drop.)
- A test of the order things land in after a merge needs the ended room's item to be the older one, or plain joining (survivor's first, then the ended room's) passes it. (Spec 005 case 6.)
- Push the feature's state to every member who enters a room, empty included, not only when there is something in it. Anything else the app needs from the server, such as the feature's limits, rides in that state; the keeper forgets a room's state when the screen leaves it and asks again only at the first room after a connection.
- A refusal for the room just left arrives after the room state that moved the member, so the screen already holds the new room. A notice filed by the room the request named is hidden there; file a `WRONG_ROOM` refusal, and a request with no answer, under the room held when the answer arrives (`fileAnswer` in `apps/mobile/src/lib/polls.ts`). "Held" there means the room the screen held at its last render, which is a render late, and that leaves two orderings it does not cover. If the room push and the refusal are handled with no render between them, the refusal is still filed under the room left, and is hidden. If the refusal comes first, which a reconnection allows, the notice shows in the old room and is hidden at the change. Room polls accepts both; a feature that must never lose such a notice files it from the listener, by the room the push named.
- A new request that carries text sums its transport bounds against the frame (`MAX_MESSAGE_BYTES`, 16,384 bytes, at 6 bytes a code point), and has a test that sends the largest the schema accepts, as `rooms.limits.test.ts` and `polls.limits.test.ts` do. Over the frame, the connection closes where a refusal was due.
- A room-wide push whose payload differs by reader (the reader's own vote, say) is a loop over `rooms.room(roomId).members` with `sendToMember`, since `sendToRoom` sends one payload to all. Work out what is shared once per push, not once per reader. The offer does not say who is connected, so a state is built for a member with none and the send drops it.
- The privacy scan looks for each text a case hands it as a whole word in every log string, messages included: a poll answer "a" failed against the log line "polls carried into a merged room". Give a case's texts words no log message holds.

A made-up feature, `wave`, shows the shape; it is not built. A member waves at another member of their room for a while, or until either leaves it. Its protocol file, `packages/shared/src/protocol/wave.ts`, is not shown: it would declare the requests `waveStart` (`{ roomId, at }`, refused `WRONG_ROOM` or `NOT_HERE`) and `waveState` (`{ roomId }`), and the event `waveChanged`, whose payload `{ roomId, by, at }` types `roomId` with `roomIdSchema` and `by` and `at` as nullable `memberKeySchema`. `ServerConfig` would gain one line, `readonly wave?: WaveConfig;`. The handler file, `apps/server/src/handlers/wave.ts`:

```ts
import {
  waveStart,
  waveState,
  type EventPayload,
} from "@proximity/shared/protocol";
import type { Cancel } from "../clock.ts";
import { handle, type FeatureFactory } from "../feature.ts";

/** `WAVE_MS`: how long a wave lasts. */
export interface WaveConfig {
  readonly waveMs: number;
}

/** The starting value of the wave's settings. */
export const STARTING_WAVE_CONFIG: WaveConfig = { waveMs: 10_000 };

/** A room's wave, whole, as its members are sent it. */
type Wave = EventPayload<"wave:changed">;

/** The wave of a room with none. */
const none = (roomId: string): Wave => ({ roomId, by: null, at: null });

/** Lets a member wave at another member of their room. */
export const waveFeature: FeatureFactory = ({ config, rooms, scheduler }) => {
  const { waveMs } = config.wave ?? STARTING_WAVE_CONFIG;
  const waves = new Map<string, { readonly state: Wave; readonly stop: Cancel }>();
  function end(roomId: string): void {
    const wave = waves.get(roomId);
    if (wave !== undefined) {
      wave.stop();
      waves.delete(roomId);
      rooms.sendToRoom(roomId, "wave:changed", none(roomId));
    }
  }
  rooms.listen("wave", {
    roomsChanged({ moves }) {
      for (const { memberKey, from, to } of moves) {
        const left = from === null ? undefined : waves.get(from)?.state;
        if (from !== null && (left?.by === memberKey || left?.at === memberKey)) {
          end(from);
        }
        const entered = to === null ? undefined : waves.get(to)?.state;
        if (entered !== undefined) {
          rooms.sendToMember(memberKey, "wave:changed", entered);
        }
      }
    },
  });
  return {
    name: "wave",
    requests: [
      handle(waveStart, (context, { roomId, at }) => {
        const asker = rooms.askerIn(context.userId, roomId);
        if (asker === null) {
          return { ok: false, code: "WRONG_ROOM" };
        }
        if (!asker.room.members.some((member) => member.memberKey === at)) {
          return { ok: false, code: "NOT_HERE" };
        }
        end(roomId);
        const state: Wave = { roomId, by: asker.memberKey, at };
        const stop = scheduler.after(waveMs, () => {
          end(roomId);
          return Promise.resolve();
        });
        waves.set(roomId, { state, stop });
        rooms.sendToRoom(roomId, "wave:changed", state);
        return { ok: true, data: {} };
      }),
      handle(waveState, (context, { roomId }) =>
        rooms.askerIn(context.userId, roomId) === null
          ? { ok: false, code: "WRONG_ROOM" }
          : { ok: true, data: waves.get(roomId)?.state ?? none(roomId) },
      ),
    ],
  };
};
```

What to copy from it: the state is whole, kept per room id, and holds member keys, never a user id; every change goes to the room; a member who enters a room with a wave is sent it, right behind their room state; one request (`wave:state`) answers it to whoever asks; the wave ends when its waver or the one waved at leaves the room, which covers the room ending; its timer does nothing if the wave is already over. Its settings are one optional key on `ServerConfig` with a starting constant in its own file, so nothing else must set it. On the app, `WAVE_SOURCE` is a module-level `FeatureStateSource` (`follow` subscribes to `wave:changed`; `ask` sends `wave:state` and gives `null` unless answered `ok`), and the chat screen calls `useFeatureState(roomState, WAVE_SOURCE)` itself, before the hook that sends the first report, so the subscription exists before the first reply. The keeper asks `wave:state` for the held room each time the connection becomes connected and at the first room noted after that, however it was learnt. It forgets a room's wave as soon as the screen leaves the room, because a wave ended while the member was away is sent to the room and never reaches them; on their return they are shown no wave until the feature sends one, which it does to a newcomer when a wave is running.

A feature's test is a scene. The wave is on the handler index, so the test server already runs it, and the case passes only its settings (spec W is made up):

```ts
it("spec W case 3: a member who enters during a wave is told it, after their room", async () => {
  const scene = await startScene({ config: { wave: { waveMs: 60_000 } } });
  const formed = await scene.roomAt(["Ada", "Ben"], ORIGIN);
  const roomId = formed.room?.id ?? "";
  const wave = { roomId, by: scene.keyOf("Ada"), at: scene.keyOf("Ben") };
  await scene.client("Ada").request("wave:start", { roomId, at: wave.at });
  const since = await scene.mark();
  await scene.arrive({ Cy: spot(20, 90) });
  await scene.tick();
  expect.soft(await scene.eventsOf("Cy", waveChanged, since)).toEqual([wave]);
  await scene.advance(60_000);
  expect.soft(await scene.eventsOf("Ben", waveChanged, since)).toEqual([
    { roomId, by: null, at: null },
  ]);
  expect.soft(await scene.endOfCaseProblems()).toEqual([]);
});
```

## Building features side by side

Several builders add features on this seam at once, each on their own branch. Two things meet when they land:

- Once a feature is on the handler index, its events arrive in every scene, the rooms feature's cases included. A case that compares a whole transcript, or every event a client received, breaks as soon as another feature sends something at the same moment. A case filters to the events it is about, by name, as `eventsOf` does.
- Every feature adds a line at the same spot in `apps/server/src/config.ts` (its optional key on `ServerConfig`), `apps/server/src/handlers/index.ts`, `packages/shared/src/protocol/index.ts`, `apps/mobile/src/screens/ChatScreen.tsx` and `apps/mobile/src/wording.ts`. Expect textual conflicts there when landing, and resolve each by keeping both sides' lines.

## Invariants and contracts

- **In the step, claims are worked out after the not-eligible have left and before anyone is moved.** A claim read after a move counts a different majority. Proof: none that names it; a reviewer walked rule 6 through the cases with a hold, a merge and a split by hand.
- **When a group may claim several rooms, the oldest with a live member wins, in one place: `claimFor` in `room-step.ts`.** A room with no live member ranks after every room with one; two rooms that began together go to the lower counter. The same choice decides a merge, a group walking into a room standing elsewhere, and a bounce, so there is no separate merge rule to change: changing it changes all three. Proof: the "which room survives" tests in `packages/shared/src/room-step.test.ts` (the oldest over the largest, one live member over three, the walkers of a younger room moved, the bounce, a younger group brought by the widening search, and a newcomer put in the oldest at once) and spec 002 cases 18, 19a and 20b, each seen to fail with the most shared live members deciding; the test of no live member losing and case 20a, seen to fail with the live-first rank removed. The test with no live member at all passes under both of those, and holds only that the oldest wins then.
- **"Rooms come together" includes a member up to `REACH_LIMIT` away.** A user joined to a group by spec 001's widening search counts in a claim like anyone else, so one member of an old room standing hundreds of metres from a younger group can bring that group into the old room. Proof: the widening-search test in `packages/shared/src/room-step.test.ts`.
- **"Not live" means the app is closed or cannot report, not that the person left.** A room whose members are all not live still exists, still holds them, and loses a merge to any room with a live member.
- **In the test scene, the order of the `roomAt` calls decides who survives a merge.** Each call forms its room at the next tick, so an earlier call is an older room. A case that merges rooms asserts the order of their `beganAtMs`, as cases 15, 17, 18, 19, 19a, 20a and 20b do, so that it cannot pass because the survivor happened to be the larger.
- **A free user whose group cannot begin a room yet keeps their hold.** It looks redundant. It is what keeps the skip test from stalling that group. Proof: none known.
- **A reply shows the last calculation's rooms, members and liveness, with the nicknames of now.** A user reporting for the first time is told "no room". Nicknames live with the room in the store and change only at a calculation or at a member's request, and the view is replaced at both, so the cached member lists are never older than the nicknames. Proof: `apps/server/src/rooms/roomStore.test.ts` for the store; spec 004 case 4 for the view replaced at a request, whose reports' replies show the room as the push told it (seen to fail with the view not kept).
- **Nicknames are given and released from the step's `changes` alone, before the view is built.** Every user whose room differs gets exactly one `entered` or `left`, and a hold gives nothing. A `left` carries no room id and an ended room is not in the result, so the nickname store forgets a room by comparing the room ids after the calculation with its own. A member with no nickname makes the view throw for their whole room, so naming is applied whole or not at all, before the state is kept. Proof: the store tests of each kind of change and of a naming that throws.
- **A nickname is never given twice in one room, a released one included,** for as long as the room lasts, and a member's count of changes lasts as long too, through leaving and returning. Proof: spec 004 cases 2, 8, a and e and the store tests, each seen to fail with its code removed.
- **The nickname schema is the check on what the server sends.** The app runs it on every room state, so a nickname over its length makes every send to that room throw. The longest pair with a three-digit number is held within it. Proof: `apps/server/src/rooms/nicknameWords.test.ts`.
- **A change of nickname tells each connected member of the room with a state built for them,** each with their own `you`, before the reply, without an `await` between the check and the change. Proof: spec 004 case 4, seen to fail with every member sent the asker's state.
- **Member-key order is by the key's number, so that `m10` comes after `m9`,** through one comparator for a room's members and for `arrived` and `left`. Proof: spec 002 case 19's member list. No asserted `arrived` or `left` list mixes one-digit and two-digit keys, so a second comparator for those would be held by nothing.
- **The view is replaced whenever the step's state is set.** It builds each room's member list once per view, so a view kept across a new state answers with the old members. Proof: none.
- **An impossible state in the step throws, and on the server that fails every tick from then on:** rooms stay as they were. No input is known to reach one. Proof: none possible through the exports.
- **A time on the wire is a whole number of milliseconds, zero or more.** A room id is built in the step from the feature's start time, which is not `/whoami`'s, and pattern-checked by the protocol: a start time that is not whole fails every room state. Proof: the time rows in `packages/shared/src/protocol/rooms.test.ts` and `messages.test.ts`.
- **The largest `message:send` must fit one frame of the transport.** The text's transport bound counts code points, and one code point can cost six bytes as JSON; the sum is beside the bound. Adding a string to that message, or raising a bound, means doing the sum again. The shared tests pass at any bound. Proof: `apps/server/src/handlers/rooms.limits.test.ts`, over WebSocket only.
- **zod counts a string's `min` and `max` in code points; `length` and a text field's maximum length count UTF-16 units.** The composer's cap can therefore only be stricter than the protocol's.
- **A pattern the app runs holds no Unicode property escape.** Nothing has shown that the phone's engine accepts one, and the tests and the web build would pass while every phone failed as the app loaded. Proof: none.
- **Every room state names its reader as `you`, and the app knows its own member key only from it.** The server reads the recipient's key in the room view, beside the shared room and never inside it: a room is built once per view for all its members, so a `you` put in the cached room would tell every member they are the first one asked. A delivered message is the reader's own exactly when its member key is `you`; nothing is while no room state has come. Proof: case 26, the scene's reader check that ends every case (seen to fail on a planted wrong key, and on no state checked), and `apps/mobile/src/lib/messageLog.test.ts`.
- **A delivered line keeps the "own" it was given when it arrived.** A later room action with the same room id and another `you` stores the new key and recomputes no line. That is safe only because a member key lasts as long as the server runs and a restart changes every room id; a feature that lets a key change within one room has to recompute the lines. A nickname can change within one room, so a line does not keep the nickname it arrived with: the screen shows it under `senderNickname`, the last nickname seen for the sender's member key in this room (`rememberNicknames`), which is the nickname now while they are a member. Proof: `apps/mobile/src/lib/messageLog.test.ts` holds that the new key is stored; nothing holds that no line is recomputed.
- **A room id with no reader exists only in a hand-made action.** The hooks dispatch the pair `roomAction` makes from a room state, which always holds `you`; the log's tests build `{ roomId, you: null }` by hand to show nothing is own then. Proof: none for the hooks.
- **A user id can look like a member key.** `m1` is a valid user id, so "a user id is refused where a member key belongs" holds only for the ids the app makes, which never match the member-key pattern. Proof: the member-key rows in `packages/shared/src/protocol/rooms.test.ts`, for the app's ids only.
- **A token only matches the reader's own delivery to its line.** Every member is sent every token, so another member's message carrying one of mine changes nothing of mine: not my line, not the tokens I wait for. Proof: the forged-token tests in `apps/mobile/src/lib/messageLog.test.ts`, each seen to fail with a token deciding again.
- **A new connection can be pushed a room state before its first reply, and a reply can be applied after a newer push.** The app orders them by ticket. Proof: `apps/mobile/src/lib/replyOrder.test.ts`.
- **The message list follows the room from two places,** the screen's room state and the pushed room state, and both go through `roomAction`, which carries the room id and `you` together. Removing either place reopens a gap in which a message for the new room is dropped; a room action with the room id alone would leave the log with no reader. The log stores `you` even when the room id is unchanged. Proof: the room-action tests in `apps/mobile/src/lib/messageLog.test.ts`, for the reducer; `apps/mobile/src/lib/roomPushes.test.ts` for the pushed place, seen to fail with the room-state listener removed; none for the screen's place, nor that `useRoomMessages` calls `followRoomPushes`.
- **A change of room empties the conversation except for the reader's own lines still waiting for their answer, and those refused as `WRONG_ROOM` or `NO_ROOM`,** which are carried to the head of the new one (spec 002 rule 10). A carried line is known by its token in `carriedTokens`: acceptance removes a waiting one, any other answer marks it, leaving a room drops it whatever its state, and leaving the page with no room keeps it, so a line lives at most from the room it was sent in, through no room, to the end of the next room. A room action that keeps the room id marks every uncarried `WRONG_ROOM` or `NO_ROOM` line as carried, so one whose change never came goes at the next change. That is safe only while no room action for the room left comes between such a refusal and its change. The screen dispatches only when its room id or reader changes, so a reply naming the room it already shows marks nothing. The server can push a room state for that room after the refusal when it puts the user back into it (spec 002 case 11, or a bounce); alone that is harmless, as the line is marked and stays for the rest of that stay. In the window of the trap below (a reply's room rendered, its effect not yet run) that push marks the line, and the effect then moves the log away and back and drops it. This rests on reading. A line refused for another reason, sent, delivered or not delivered goes with the old conversation. A `send` that names a room other than the log's is added as a carried line, not dropped. The name request has the same shape and is deliberately not changed (the lead's, 2026-11-14). Proof: the carried-line tests in `apps/mobile/src/lib/messageLog.test.ts`, the second change, the acceptance, the refusal codes, the page with no room and the marking at the same room each seen to fail with its code removed; `apps/server/src/handlers/rooms.race.test.ts` for both orders below, the connected one seen to fail with the room state deferred.
- **The refusal of a message written in the room left can arrive on either side of the change of room, and the log is built for both.** Connected, the server sends the room state before the refusal, because a calculation sends every room state without an `await`. After a reconnection it can be either way. socket.io-client sends what was written while disconnected before it reports the connection (`emitBuffered` before `connect` in its `onconnect`), and the server pushes nothing at connect but the welcome. The position keeper's `report()` declines only with no server, replaced or stopped, so a report written while reconnecting or offline waits in the same buffer as a message: whichever was written first is answered first, and the report's reply can come before the refusal or after it. The connected order, and a message written offline answered before a report sent once connected, are held by `rooms.race.test.ts` (the scene's `openSending`, through `queueBeforeConnect` in `testClient.ts`); the order of two held writes is socket.io's and rests on reading.
- **A room learnt from a reply reaches the log a render after a refusal right behind it; only a pushed room state reaches it at once,** through `followRoomPushes` in `apps/mobile/src/lib/roomPushes.ts`, which dispatches it from the listener itself. Without it a message for the new room right behind its room state is dropped, and a refusal reaches a line before its change of room, which the log carries all the same because a line refused as `WRONG_ROOM` or `NO_ROOM` is carried. Do not narrow that rule to waiting lines on the strength of the listener. The same gap means the log can be one step ahead of the screen that calls `send`, so a send can name the room just left. Proof: `apps/mobile/src/lib/roomPushes.test.ts`, seen to fail with the room-state listener removed; that `useRoomMessages` calls it is held by nothing.
- **The reader's own chip is never shown as away, and is marked by an outline as well as "(you)".** A reply carries the last calculation's liveness, which can be older than the report it answers. A nickname is the server's, made from its own word lists, so it holds no "(you)"; the outline is kept as a mark nothing in a nickname could make. Which chip is the reader's is `memberChips`'s, by member key. Proof: `apps/mobile/src/lib/memberList.test.ts`; the outline itself is held by no test.
- **No distance or other measure a phone is told is worked out from another member's true position, only from the centre of their privacy square.** Who is in a room is still worked out from true positions, and it is sent: that is spec 002's grouping and is not covered here. A distance to a true position, however rounded, flips at an exact distance, and a moving user or a modified app can find the flips and work the position out. The one place that measures for a phone is `roomReachM` in `packages/shared/src/reach.ts`, which takes the other members' true positions and measures only to `cellCentre` of each; the reader's own position is used as it is. A feature that tells a phone any other measure of where members are (a direction, a nearest member, a count within a distance) goes through square centres too, or it leaks. Proof: `packages/shared/src/reach.test.ts` ("measures to the other's square centre, not to the other", a layout where the two round differently), and eight of the nine spec 003 cases on the server (all but case E, whose members stand at a square's centre), seen to fail with the true position planted.
- **The reach is per reader, and goes beside the room, never inside it,** like `you`: the room is built once per view, and a view is made at each calculation and at each change of nickname, and shared by every member's state. A room-wide number is wrong for every member whose own number differs from it. Proof: spec 003 case A (three numbers that differ) and the view's room of 200, each seen to fail with a room-wide number planted.
- **The reach is measured from the positions the last calculation used,** which the store keeps when the step's state is set; never from the newest report. A reply therefore trails the reader's own movement, by design: the room it describes is also the last calculation's. A room member with no kept position is a `RoomViewError`, never skipped. Proof: the store's position test and spec 003 case D's "before a tick", each seen to fail with the newest report read; the view's no-position test.
- **The reader is left out by user id, never by position.** Two members at one spot are told one step. Proof: spec 003 case E, seen to fail with exclusion by position; the view's "leaves the reader out" test, seen to fail with the reader counted.
- **Nothing is pushed when only positions change.** A member who moves inside the room changes the others' numbers without a push; they learn it in the answer to their next report. Proof: none. A push sent at a change of nickname carries each reader's number too, still the last calculation's, so it is no fresher. A feature that needs the number fresher needs a push of its own, which spec 002 rule 6g does not send. Proof, for the nickname push only: spec 004 case 4, seen to fail with the newest reports read.
- **Two users' room states differ in `you` and `reachM` even when both are told the same.** A test comparing two users' states compares them without both (`withoutReader` in the scene), and leaves them to the scene's reader check and reach check. An expected `reachM` comes from `expectedReachM`, which runs the pure function over the positions the scene last reported: right only once a calculation has used them. The scene knows each user's key by the order of first answered reports: the nth is `m<n>`. A case that makes a user report outside the scene breaks that count.
- **A trigger during a report is dropped.** That is safe only because the transport fails every pending reply when it disconnects, so a report in flight always ends. Proof: `apps/mobile/src/lib/positionKeeper.test.ts`, for the drop.
- **The report status can lag the connection.** A screen reads "replaced" and "stopped" from the connection, never from the report status. Inside the keeper, a report that ends undelivered or with no position asks whether the connection has stopped before it hands on its status; a refusal, a success and a thrown failure do not ask. Proof: the "ends as stopped" tests in `apps/mobile/src/lib/positionKeeper.test.ts`.
- **A type test does nothing in the test run.** `expectTypeOf` is held only by the type step, through the app's test tsconfig, and it holds the type it names: an alias tested alone says nothing about the field meant to use it. The alias of a report's refusal codes could itself be widened to any string and nothing would fail.
- **Send stays pressable for a draft over the transport bound.** `chooseSend` answers "too long" for it, and the message is shown as refused without being sent, so the user is told why. A text within that bound and over the server's own limit is sent and refused by the server.
- **A stored-value loader calls its `read` and `write` detached from their object.** Hand it arrow functions.
- **Each `open()` of the position keeper may ask for the location permission.** It runs once per mount; an effect that ran again would ask twice at once. Proof: none.
- **The chat screen stays mounted under the debug screen,** so its report interval keeps running there. Read in the navigator's source for the web; not seen on a phone.
- **A request for another nickname is never sent again by itself.** One reported "not delivered" may have been handled, and a retry would spend a change nobody asked for. Proof: `apps/mobile/src/lib/nicknameChoice.test.ts` for the rules; nothing holds that the hook does not retry.
- **Nothing on the server reads `Math.random`.** The random source is handed in as the clock is; a test server draws a deterministic walk through the pairs unless a test hands in another, so the same run gives the same nicknames.
- **"Sent." is not a step every message passes through.** The server sends the delivery before the reply, so it shows only when the sender's own delivery was lost.
- **The wiring of the five hooks is held by no test.** Their rules are in plain modules that are tested; a hook that stopped calling one would pass the gate. Two rules live in `useSeenNicknames` itself and are held by nothing: the memory is handed on from one render to the next, and it remembers again whenever the room object handed in is another one, by identity. A hook that followed by room id would miss a change of nickname within a room. Starting again at a change of room id is `rememberNicknames`'s rule, which its tests hold.
- **A feature is told of a calculation after every room state the calculation sends, and in the same turn.** `recalculate` calls `offer.calculated` after its send loop, without an `await`, and only when a change is `entered` or `left`. So at every phone a calculation's room states come before anything a feature sends because of it, and a request handled after the calculation finds the rooms and every feature's state moved on. Proof: rooms offer case 1, seen to fail with the call moved before the send loop; case 6, seen to fail with the call deferred by a real timer.
- **The send limit (spec 007) is one more refusal of a message, last in `messageRefusal`'s order, and its count is kept by user id in `rooms/sendLimitStore.ts`, never by room or member key,** so it follows a person across rooms. Only a delivery is recorded, at the time the message is given. The store holds at most `SEND_LIMIT` times for each user who had a delivery within `SEND_WINDOW`: users whose window has passed are dropped at every check and at every tick, which logs `SEND_LIMIT_FORGOT` with how many it forgot and kept. A feature cannot stop a message; a limit of that kind goes here, beside the other refusals. A poll's requests have their own handler and never pass through the check. Proof: spec 007's cases in `apps/server/src/handlers/rooms.sending.test.ts` and `rooms/sendLimitStore.test.ts`, each seen to fail with the code it names removed; the tick's case reads that log line, and fails with the tick's clearing removed.
- **A delivered message is told after the delivery and before the reply; a refused one is told to nobody.** Proof: rooms offer case 4, seen to fail with the call moved before the delivery loop.
- **A change of liveness alone, and a wobble a hold absorbs, tell no feature.** The offer tells nobody when nobody moved, and the rooms feature does not call it without an `entered` or `left`: two guards for one rule. Proof: rooms offer case 3c, seen to fail only with both guards removed. Its wobble is shown to be one: the member is still in the room while away, the same walk kept past the hold moves him, and the case fails when the first walk outlasts the hold.
- **Moves are in member-key order, through `byMemberKey`; ended rooms and each `into` are in room-id order, by counter as a number.** `roomMoves` works in user ids and the offer turns them into member keys and sorts them. Proof: rooms offer case 3a, whose ids sort against arrival, seen to fail with the offer's sort removed; `packages/shared/src/room-moves.test.ts`, seen to fail with ended rooms sorted as text.
- **Which room carries on through a merge is the step's rule, never the offer's.** `roomMoves` only compares the states before and after. Rooms offer case 2 asserts only that one room ends into the other, which holds under either rule for the survivor.
- **The offer reads the view through a getter,** because the rooms feature replaces its view at every calculation and every change of nickname. Proof: rooms offer case 7, seen to fail with the offer holding the first view.
- **A built room is frozen,** since one is shared by every reader of a view, features included. Proof: the view's "freezes a built room" test.
- **A listener runs to its end and returns nothing.** One that throws, or returns anything but `undefined`, is logged as `room listener failed`, and a returned promise's rejection is logged too; the other features are still told and nothing is retried. The linter (`@typescript-eslint/no-misused-promises`) fails an `async` listener written in place or passed as a property, and does not see a listeners object built whole and passed later; the run-time check holds every shape. Proof: rooms offer case 5, which uses the shape the linter misses, seen to fail with a returned promise not logged.
- **A feature listens once, in its factory, and only a feature listed after the rooms feature can read `start.rooms`.** The start object's `rooms` is a getter that throws `FeatureWiringError` until the rooms are offered, so a feature listed before stops the server from being built; a second feature that offers rooms, a second `listen` with one name, and a `listen` after anything was told are refused the same way. Proof: rooms offer case 11, the late `listen` seen to fail with its check removed.
- **A send with a payload that fails its schema throws only when someone is connected:** `sendToUser` returns before it checks anything for a user with no connection. `sendToRoom` has no `try`, so the first connected member's send throws before anyone is told. `connection:welcome`'s schema is a plain `z.number()`, which in the installed zod takes every finite number, negative and fractional ones included, and refuses NaN, both infinities and anything that is not a number. Proof: rooms offer case 9.
- **A feature can push only to someone who has reported:** a member key is given at the first report. Anything for a user who never has travels in a reply.
- **Nothing a feature is told holds a user id or a position.** The offer is handed the store's two key lookups and a getter for three lookups of the view, never a step state. Proof: rooms offer case 12 reads everything the probe was told, and fails with a user id or a coordinate planted in the change.
- **On the app a feature's state is kept by room id, from the event listener itself,** and shown when that room is the one the screen holds: the newest whole state per room, of the `KEPT_ROOMS` rooms told most recently. The keeper asks for the held room's state each time the connection becomes connected, and again at the first room noted after that, however it was learnt: the screen notes a room a render late, when a push may already have followed the reply that named it. It forgets a room's state as soon as the screen leaves that room, and drops a reply for a room it no longer holds, since a change sent to the room while the member was out never reaches them; on a return it shows no state until the feature sends one, which a feature with state there sends to a newcomer. A leave and a return the screen notes in one render are not seen, and the state is kept through them: that takes two calculations within one render, which only a paused app is known to allow. A reply whose request went out before a push for its own room is ignored; a push for another room does not touch it. Proof: `apps/mobile/src/lib/featureStateKeeper.test.ts`, each rule seen to fail with its code removed; that `useFeatureState` wires the keeper is held by no test. Two more gaps are known and left (a reviewer's reading, 2026-11-14): a state pushed for a room the screen never noted, entered and left between two renders, stays kept and can show on a later return if the feature then sends nothing; and an ask that gets no reply on a connection that stays up is not asked again, so the phone shows none until that state next changes or the connection returns. Neither is worth its traffic to cure now; the keeper's header should say both when it is next touched.
- **A one-off task's cancel leaves the guarded scheduler's set once the task has started or been cancelled,** and the test clock drops a finished or cancelled timer, so a feature that sets a timer per move keeps no more than are waiting. Proof: rooms offer case 10a and `apps/server/src/testing/testClock.test.ts`, each seen to fail with the dropping removed.
- **A timer set for a whole number of ticks from inside `roomsChanged` falls due at the instant of a tick.** The test clock runs the tick first, because it was set first; real timers promise no order. A feature must not rely on it.
- **A listener holds every request on the server while it runs.** Nothing measures it.
- **State a feature keeps per room lasts the server's life unless it drops it when the room ends.** Nothing checks that. Member keys start again at `m1` after a restart, so nothing kept for good is filed under one.

## What has gone wrong

- The app's keeper kept the state of a room the screen had left, so a member who walked out while a wave ended there and walked back in was shown the old wave until it next changed: the end was sent to the room, which no longer held them. A room's state is forgotten as the screen leaves it, and a reply for a room no longer held is dropped.
- The keeper decided whether to ask by how the screen's room was learnt, from a reply or a push. The screen's room is a render late, so a push right behind the first reply made a room learnt from a reply look pushed, and no ask went. The keeper asks at the first room noted after each connection, however it was learnt.
- A wobble case asserted only that nothing was told, and passed holding nobody: a lone user within `REACH_LIMIT` (1 km) joins the nearest group, so a walk of 300 m changed nothing. A case of "nothing happened" also shows that something could have.
- A doc example passed a feature on the handler index as a scene's `features`, which builds it twice and is refused.

- **A trap to cure when the page is rebuilt** (the lead's, 2026-11-14): the effect in `apps/mobile/src/hooks/useRoomMessages.ts` dispatches a room learnt from a reply one render late. A push that lands between that commit and its effect moves the log back and forward again, and every carried line is dropped. The cure is to dispatch the room to the log where the reply is applied, as pushes are, and drop the effect.

- The scene found users by nickname and sent its own, so every case broke when the server began to name users. A scene finds a user by the member key it expects for them, and the scan collects the nicknames its clients were sent.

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
- The server: `RoomStore`, `createRoomView`, `messageRefusal` for the order in which a message is refused, `nicknameRefusal` for a request for another nickname, `changeNickname` for the order of a change and its telling, and `createWalkRandom` and `createRepeatingRandom` for a test's random source.
- The reach: `roomReachM`, `cellCentre`, `checkReachSettings` and the step's and square's starting values in `@proximity/shared`; `reachMSchema` and the cap, `REACH_CAP_M`, in `packages/shared/src/protocol/reach.ts`. The cap is not a server setting, so the app's "or more" always matches the server.
- The cases' scene, `startScene` in `apps/server/src/testing/roomScene.ts`: named users at spots measured from one origin, ids that sort against arrival when a case asks, users found by member key (`keyOf`, `keyIn`, `nicknameIn`, `namesIn`, `nameOf`), `roomAt`, `openSending` for a message written before a connection opens, `endOfCaseProblems` (`scanForPrivateData`, `nicknamesSeen`, `readerProblems` and `reachProblems`), `expectedReachM`, `noRoomReply` and `withoutReader`; for a feature that follows rooms, `features` and `config` in its options, `eventsOf` for a declared event's payloads, `elapse` for time without a tick, `keepText` for a text sent through a feature's own request, and `failureProblems`, which `endOfCaseProblems` runs. `startScene` is close to the 150-line limit for a function: a new scene method goes in a module-level function it calls.
- The offer's: `roomMoves` in `packages/shared`, and the probe feature, `createRoomProbe` with `markRoom` and `probeAsk`, in `apps/server/src/testing/roomProbe.ts`. On the app, `createFeatureStateKeeper` and `useFeatureState`.
- The app: `messageLogReducer` and `roomAction`, `followRoomPushes`, `memberChips`, `readerNickname`, `senderNickname` with `rememberNicknames`, `createPositionKeeper`, `chooseSend`, `canAskAnother` with the rest of `nicknameChoice.ts` (`followRoom`, `startAsking`, `afterAnother`, `shownResult`, `resultTone`), `createReplyOrder`, and `createStoredValueLoader` for a value made once and kept on the device.

## How to verify

`npm run check`: the spec's cases run on the real server and are named `spec 002 case <n>`. A case ends with `endOfCaseProblems`: the reader check of case 26, and the scene's privacy scan, which fails on any number sent to a phone that is not whole and on a key named like a position or a user id: a feature that sends a fraction teaches the scan first. The sweep's reach check fails on a `reachM` that is not a whole multiple of the scene's step, is outside one step to the cap, is a number with no room or a room of one, or is `null` in a room of more, and on no room state to look at. It skips, without counting, a state that fails its schema: a reach of 0, a fraction or a missing field is found by the reader check, as a state that is not one. The offer's cases are named `rooms offer case <n>`, in `apps/server/src/handlers/rooms.features.test.ts`, and `endOfCaseProblems` also fails on any `room listener failed`, `room change could not be told` or `scheduled task failed` the server logged, so a feature whose listener throws fails its own cases. Spec 003's and spec 004's cases are named `spec 003 case <n>` and `spec 004 case <n>`, with letters for those that are not the spec's. The scan also reads the server's log, keys and values, for each nickname any of the scene's clients was sent and each text of the case, as a whole word, so a case sends no text that is a word the server logs. It fails when a room was seen and no nickname was collected. It counts what the scene handed it against the replies it saw: a report or a message sent through a client's `request`, not through the scene, fails the case as "fewer positions" or "fewer texts". In a scene, asking for a user's id creates the user, and what a user received is read from their current connection only. The scene's own search for events takes any string as an event's name: a name that matches nothing returns an empty list, and "nobody was told" then passes on nothing, so a name is taken from the protocol's definition. A test server whose live window is shorter than the report interval plus one tick refuses to start.

Then `npm run dev:start` and the web build as three users, two 20 m apart and one far away (`/?user=<id>&lat=<lat>&lng=<lng>`), and a second tab with one user's id to see "open somewhere else". For nicknames: one of the two asks for another until refused, and both screens show each new one at once, on old messages too. Restart the server after a protocol change: a new app against an old server has every report refused. Two tabs with no `?user=` share one stored id, so the second replaces the first. `scripts/room-step.probe.ts` times the step on a large room.

Not run on a phone or an emulator: the keyboard over the composer, the permission dialog, a refused permission, and return to the front.

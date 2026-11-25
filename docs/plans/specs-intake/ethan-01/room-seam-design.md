# How a feature sees rooms: design

Written 2026-11-14 by a design agent the lead started (Claude Fable 5.2), and revised the same day after a separate reviewer checked it against the code. A line marked "(the lead)" is the lead's decision of 2026-11-14. Every other choice is the designer's, for the lead to accept or change. Paths without a drive are in `C:\Users\leofo\IdeaProjects\proximity-chat`, read on `main` at `ca3b87d`; no commit since `58c4fe4` touches code. **Nothing was run.** Section 10 says what rests on reading alone.

This is the one document the builder builds from: the server side, the app side, the tests and the two lint rules, on one branch.

## 0. In one paragraph

The rooms feature offers every later feature one object, `start.rooms`, of type `Rooms`. Through it a feature reads a room exactly as a member's phone is told it (the protocol's `Room`), checks that an asker is in the room they name, sends its own events to a room or a member, and registers two listeners: one called once per calculation with every member whose room changed and every room that ended, one called once per delivered message. Listeners run to their end inside the rooms feature's own turn, after everything the rooms feature sends. A one-off timer, `after`, is added to the scheduler every feature already has. On the app, a feature's state is kept by room id from the event listener itself and caught up by one request. No position, distance, hold, message text or other user's id comes out.

## 1. What a feature may learn and do

New file `apps/server/src/featureRooms.ts`. Types only; it imports nothing of the server.

```ts
import type { EventName, EventPayload, Room, UserId } from "@proximity/shared/protocol";

/** Any event but the rooms feature's two, and the one that tells an app to stop reconnecting. */
export type FeatureEventName = Exclude<
  EventName,
  "room:state" | "message:delivered" | "connection:replaced"
>;

/** One member whose room is another after a calculation; `from` and `to` are never equal. */
export interface MemberMove {
  readonly memberKey: string;
  /** The room left; `null` when the member had none. */
  readonly from: string | null;
  /** The room entered; `null` when the member now has none. */
  readonly to: string | null;
}

/** A room that ended at a calculation. */
export interface EndedRoom {
  readonly roomId: string;
  /** The rooms its last members entered at this calculation: the one that took most of them first, then room-id order. Empty when none entered a room. */
  readonly into: readonly string[];
}

/** What one calculation changed about who is in which room. */
export interface RoomsChange {
  /** The calculation's time. A room began at it exactly when its `beganAtMs` equals this. */
  readonly atMs: number;
  /** Every member whose room differs, in member-key order. Never empty. */
  readonly moves: readonly MemberMove[];
  /** Every room that ended, in room-id order. */
  readonly ended: readonly EndedRoom[];
}

/** A message the rooms feature delivered: where and when. Never who sent it or what it says. */
export interface MessageNotice {
  readonly roomId: string;
  readonly sentAtMs: number;
}

/** What a feature asks to be told. Each runs to its end in the rooms feature's own turn and returns nothing. */
export interface RoomListeners {
  readonly roomsChanged?: (change: RoomsChange) => void;
  readonly messageDelivered?: (message: MessageNotice) => void;
}

/** The user behind a request, as a member of the room they named. */
export interface Asker {
  readonly memberKey: string;
  readonly room: Room;
}

/** The rooms, as a feature other than the rooms feature may know and use them. */
export interface Rooms {
  /** The asker, when `roomId` is the room they are in now. `null` in every other case: no report yet, no room, another room, no such room. */
  askerIn(userId: UserId, roomId: string): Asker | null;
  /** The member key of the user behind a request or a hook; `null` before their first report. */
  memberKeyOf(userId: UserId): string | null;
  /** The room this member is in, as its members' phones are told it; `null` when they have none. */
  roomOf(memberKey: string): Room | null;
  /** The room with this id; `null` when no such room exists now. */
  room(roomId: string): Room | null;
  /** Sends to every connected member of the room; to nobody when the room does not exist. */
  sendToRoom<N extends FeatureEventName>(roomId: string, event: N, payload: EventPayload<N>): void;
  /** Sends to one member, in a room or not; to nobody when the key is nobody's or they have no connection. */
  sendToMember<N extends FeatureEventName>(memberKey: string, event: N, payload: EventPayload<N>): void;
  /** Registers this feature's listeners, once, in its factory. @throws FeatureWiringError for a second call with one name, or once anything has been told. */
  listen(feature: string, listeners: RoomListeners): void;
}
```

The timer goes on the `Scheduler` of `apps/server/src/clock.ts`, which today has only `every`:

```ts
/** Runs `task` once, `delayMs` after this call (0 to 2,147,483,647, the longest a Node timer takes), unless the returned function is called first. @throws RangeError outside that range. */
after(delayMs: number, task: () => Promise<void>): Cancel;
```

### 1.1 What each call does at its edges

- **Room-id order is by the room's counter, as a number,** so room 10 comes after room 9. It is made in one place, with one comparator: `roomMoves` in `packages/shared` sorts `RoomRecord`s by `counter`, and the offer keeps the order it is given. Nothing sorts a room id as text.
- **Member-key order is `byMemberKey`,** exported from `apps/server/src/rooms/roomView.ts`, the comparator the room states already use.
- **`rooms.room`, `roomOf` and `askerIn` throw `RoomViewError` when the room cannot be built** (a member with no nickname, which is never expected: `buildRoom`, `roomView.ts`). It is not turned into `null`: `null` would say "no room" about a room that exists. In a listener it is that listener's failure, in a handler the wrapper answers `INTERNAL`, in a timer task the guard logs it.
- **A send with a payload that fails its schema throws `WirePayloadError`,** a programmer's error, from `sendToUser` itself (`emitEvent`, `apps/server/src/transport.ts`). `sendToRoom` is a plain loop with no `try`: every member gets the same payload, so the first connected member's send throws before anyone has been told. There is no check before the loop (the lead). **The code sets one limit on this:** `sendToUser` returns before it checks anything when the user has no connection (`transport.ts`, lines 173 to 179), so a bad payload sent to a room or a member with nobody connected throws nothing.
- **`sendToMember` returns nothing** (the lead), so no reply can say whether a member key exists or is connected.
- **A feature can push only to someone who has reported at least once:** before that they have no member key (`setReport`, `apps/server/src/rooms/roomStore.ts`). Anything for a person who has never reported travels in a reply.

### 1.2 Three rules for a feature's requests (the lead)

Member keys (`m1`, `m2`…) and room ids can be guessed, and `sendToMember` reaches any key on the server.

1. **A request about a room carries the room id,** and is answered with one code, `WRONG_ROOM`, whenever `rooms.askerIn(context.userId, roomId)` is `null`. One code for all four cases, so a reply never says whether a room exists. The payload's schema takes the room id as any short string, as `message:send` does, so the handler and not the schema refuses it (`docs/zones/server.md`).
2. **A request that names a member** is answered with one code unless that member is in `asker.room.members` now.
3. **No reply depends on what a send did.**

### 1.3 Who needs what

| Offered | Needed by (spec numbers of `specs.md`; "r" is a rule) |
|---|---|
| `askerIn`, `memberKeyOf` | every feature with a request: 1, 2, 12, 16, 17, 20 |
| `room`, `roomOf` | 1 (who may vote), 4 and 6 (counts, members), 12, 16, 17, 19, 20 |
| `moves` | 1 r5 and r6, 2 r5, 6 r1 to r3, 8 r2, 12 r6, 16 r4, 17 r3, 19 r4, 20 r8 |
| `ended` with `into` | 1 r7 and r8, 4 r1 to r3, 6 r4, 7 case 4, 17 r3, 20 r9 |
| `messageDelivered` | 7 only, and it counts: so only the room and the time |
| `sendToRoom` | 1, 4, 6, 7, 12, 16 ("the room is told who won"), 20 |
| `sendToMember` | 1 r6 and 2 r5 (a newcomer), 12 (go, "you are out"), 16 (a challenge; a game across rooms), 17 |
| `after` | 1 (`poll_length`), 12 (`join_window`, go, a wait for a tap), 16 (`challenge_life`, clocks), 20 (`bet_window`, `turn_limit`, `table_idle`) |

**Spec 11, Reporting, is served in part** (the lead). Its counting and telling can be built on this seam: `askerIn` for "another member of their room", `moves` for a count that follows a member, `sendToMember` to tell the muted member. **Its mute cannot:** nothing here lets a feature make the rooms feature refuse a message. That is a later, separate change, and whether reporting mutes at all is with the owner.

**Several rooms** is a loop over `sendToRoom`: a member is in one room, so nobody is told twice, and the loop is one turn. Only Shout needs it, and what Shout lacks is the question "which rooms are near", which is left out (section 9).

**Left out, because no spec needs it** (each can be added later without changing what is here): that a room began (`rooms.room(move.to)?.beganAtMs === change.atMs` says it); that a member's name changed (a feature keeps and sends member keys, never names, and the app shows the name it holds for that key: `senderNickname`, `docs/zones/rooms.md`); that liveness changed; a list of all rooms; who sent a delivered message and its id; a refused message.

### 1.4 What the walk through the specs showed

- **Regulars' tie rule is the order of `Room.members`.** It is member-key order, which is the order of first reports (`roomStore.ts`): "the one the app has known longest", as the spec's reviewer recommends. A feature may not import the comparator (section 2), and does not need to.
- **Room collision's count for the side that carries on** is the room's member count after, less the moves into it, plus the moves out of it. For a side that was moved in, it is the moves from that room into this one.
- **A side can arrive over two calculations.** A hold is per member, each with its own start (`applyDestinations`, `packages/shared/src/room-step.ts`). A room is in `ended` only at the calculation its last member leaves, and its `into` covers only the members who left then. Those who went earlier looked like plain arrivals.
- **A listener that must do awaited work,** such as a refund, sets `scheduler.after(0, task)`. `after` takes 0 on both schedulers. The task runs in a later turn: in a test, inside the same `advance` when it was set during a tick, else at the next `advance` or `scene.elapse(0)`.
- **The disconnect hook is late and can be missed.** A phone that has gone is noticed up to 45 seconds late, and no hook fires for a connection that replaces another or is replaced (`docs/zones/server.md`; `transport.ts`, lines 257 to 276). So a time limit counted from the hook (spec 16 r5) is that much late, and a second tab is never greeted by the server: it asks (section 4.2).

## 2. What a feature may never learn, and what stops it

A position, a distance or any measure made from one; a hold (it says a member is walking away before any phone is told); who is eligible; another user's id; a message's text or sender.

1. **No reference leads there.** The one `RoomStore` of a server exists only inside the closure of `roomsFeature` (`apps/server/src/handlers/rooms.ts`, line 48). `Rooms` is a frozen object of closures made by a new module, `apps/server/src/rooms/roomsOffer.ts`.
2. **The offer itself never holds a step state** (the lead). It is handed `Pick<RoomStore, "memberKeyOf" | "userIdOf">`, a getter for three methods of the view, and the feature context. `handlers/rooms.ts` calls `roomMoves` and hands the offer the result only: user ids and room ids, no holds, no eligibility, no positions.
3. **No type says it.** Nothing in `featureRooms.ts` is a position, a number of metres or a user id, except the one user id a feature hands in. A user id never comes out.
4. **A feature sees a room as a phone does.** `Room` is the protocol type the phones are sent (`packages/shared/src/protocol/rooms.ts`), built by the one function that turns user ids into member keys (`buildRoom`, `roomView.ts`), and a feature is told of a change at the calculation at which the phones are.
5. **Every feature event is parsed by its schema before it leaves** (`emitEvent`, `transport.ts`). A feature's protocol file types its fields with `memberKeySchema` and `roomIdSchema`, so a user id made by the app cannot ride out as one (`docs/zones/rooms.md` has the limit: `m1` is a valid user id).
6. **Two lint rules** in `eslint.config.js`, a hub file: the lead's order for it, on this branch. Each is proven on a planted violation before `docs/CONVENTIONS.md` marks it checked.
   - `no-restricted-imports`: no file under `apps/server/src/` imports from `apps/server/src/rooms/`, except files in that folder, `handlers/rooms.ts`, the rooms tests `handlers/rooms.*.test.ts`, and `testing/`. Today's importers are all inside that list (`handlers/rooms.ts`, `handlers/rooms.names.test.ts`, `testing/testRandom.test.ts`).
   - `no-restricted-syntax`, selector `Identifier[name='sendToUser']`, under `apps/server/src/handlers/` except `rooms.ts`. `FeatureEventName` alone keeps nothing out while every feature still holds `sendToUser<N extends EventName>` (`apps/server/src/feature.ts`). No block sets either rule for server files today, so neither replaces another.
7. **The scene's scan reads every transcript whole** (`scanForPrivateData`, `apps/server/src/testing/roomScene.ts`): any fraction, any key named like a position or a user id, any coordinate, in a feature's events too.

What this does not stop: a feature is told about every room at once, which no phone is, and can put what it knows of one room into an event for another. Only review and the feature's own schema hold that. A lint rule is also only a lint rule: one line can switch it off, with a reason a reviewer reads.

## 3. Order

**A calculation** (`recalculate` in `handlers/rooms.ts`) stays one run with no `await`:

1. The skip test. Skipped: nobody is told anything.
2. `advanceRooms`, then `store.setStepState` (names given and released), then the view replaced. If either throws, nothing is kept and no feature is told.
3. Every room state is sent, as today.
4. **New.** If any of `result.changes` is `entered` or `left`: `offer.calculated(roomMoves(before, result.state), nowMs)`. Every user whose room differs has exactly one such change (`docs/zones/rooms.md`), so with none there is nothing to tell. The offer turns the moves into one frozen `RoomsChange` and calls each feature's `roomsChanged` in the order of the handler index.
5. The log line.

So at every phone, every room state of a calculation comes before anything a feature sends because of it, and a request handled after the calculation finds both the rooms and every feature's state already moved on. A vote sent as its member is moved is handled after polls has heard of the move.

**A message** (`message:send`): the refusals as today (a refused message is told to no feature); the delivery to every connected member; **new:** `offer.delivered({ roomId, sentAtMs })`; then the reply.

**`calculated` and `delivered` never throw.** Turning the moves into a `RoomsChange` is in a `try` of its own: if it fails, `room change could not be told` is logged as an error and no feature is told. Each listener is in its own `try`. **A listener that returns anything but `undefined` is logged as `room listener failed` too** (the lead): an `async` listener built first and passed later is neither a lint nor a type error. The offer keeps its listeners typed as returning `unknown`, which needs no cast, and gives a returned promise a `catch` so that it cannot become an unhandled rejection.

**Inside a listener**, a feature may:

| | |
|---|---|
| read `rooms` | Yes. It shows the rooms after this calculation. |
| send | Yes. It lands after this calculation's room states, and before features later in the index. |
| set or cancel a timer | Yes. The task runs in a later turn. |
| change its own state | Yes. Work out, then change, so that a throw leaves it whole. |
| throw | Caught per listener and logged as `room listener failed`, an error with the feature's name and which listener. The other features are still told, nothing is retried, the rooms are untouched. |
| `await`, or return a promise | No. Logged as above; what follows the first `await` has none of these guarantees. |
| take long | Nothing stops it, and nothing measures it. It holds every request on the server meanwhile. |

Nothing on `Rooms` changes a room, so a listener cannot cause another notification.

**A timer's task and a feature's own handler** run in turns of their own, never inside a calculation. What a handler reads from `rooms` holds until its first `await`. A task looks its own state up by id first and returns if it is gone: the room it was set for may have ended. A feature's sends from a handler go before its reply, as a delivery does. **A timer set for a whole number of ticks from inside `roomsChanged` falls due at the instant of a tick.** The test clock then runs the tick first, because it was set first; real timers promise no order. A feature must not rely on it.

## 4. Where it lives

| Piece | Place |
|---|---|
| The pure working-out of moves and ended rooms from two step states | new `packages/shared/src/room-moves.ts`: `roomMoves(before: RoomStepState, after: RoomStepState): RoomMoves`, in user ids, with `ended` and each `into` in the order of section 1.1. `room-step.ts` is not touched. |
| The types a feature compiles against | new `apps/server/src/featureRooms.ts` |
| Member keys for user ids, the listener list, the guards, the sends | new `apps/server/src/rooms/roomsOffer.ts`: `createRoomsOffer(parts): RoomsOffer`, with `rooms`, `calculated(moves, atMs)` and `delivered(notice)` |
| Handing it to features | `FeatureStart.rooms: Rooms` and `Feature.rooms?: Rooms` in `apps/server/src/feature.ts`; the hand-on in `attachTransport` |
| The timer | `Scheduler.after` in `apps/server/src/clock.ts`, the test clock, and `guardedScheduler` in `transport.ts` |
| The app's side | new `apps/mobile/src/lib/featureStateKeeper.ts` and `apps/mobile/src/hooks/useFeatureState.ts` (section 4.2) |
| Nothing in the protocol | the seam has no wire message of its own |

**The hand-on, with no stub.** `attachTransport` already builds the features in order (`transport.ts`, line 184). It gives each factory's start object a getter, `rooms`, that returns what an earlier feature offered and otherwise throws `FeatureWiringError`. After each factory returns, a `Feature` with `rooms` set becomes the offer; a second one is refused with `FeatureWiringError`. So a feature listed before the rooms feature that reads `start.rooms` in its factory stops the server from being built, which is louder than a stub whose calls fail later. The rooms feature never reads `start.rooms`, and nothing spreads a start object before the rooms are offered. `FeatureWiringError` stays in `transport.ts`: `featureRooms.ts` imports nothing from the server, `roomsOffer.ts` imports the class from `transport.ts`, and `transport.ts` imports nothing under `rooms/`, so there is no cycle.

**The view is read through a getter** (the lead). `handlers/rooms.ts` replaces its view at each calculation and each nickname change (lines 68 and 175), so the offer is handed `() => view` and never a view.

**Settings** (the lead). A required key on `ServerConfig` has to be set in `parseConfig`, in `startTestServer`, and in the two expected objects of `apps/server/src/config.test.ts`. A feature's key is therefore optional and falls back to a starting constant in the feature's own file: one line in the `ServerConfig` interface, with its `import type`, which is erased and loads nothing. A setting that must be tunable from the environment is parsed in `config.ts` like any other.

### 4.1 A made-up feature, server side

A member waves at another member of their room for a while, or until either leaves it. `packages/shared/src/protocol/wave.ts` (made up):

```ts
const waveStateSchema = z
  .object({ roomId: roomIdSchema, by: memberKeySchema.nullable(), at: memberKeySchema.nullable() })
  .readonly();
const sentRoomId = z.string().max(MAX_SENT_ROOM_ID_LENGTH);

/** Starts a wave in the asker's room, at one of its members. */
export const waveStart = defineRequest({
  name: "wave:start",
  payload: z.object({ roomId: sentRoomId, at: memberKeySchema }).readonly(),
  data: z.object({}).readonly(),
  codes: ["WRONG_ROOM", "NOT_HERE"],
});
/** The wave of the asker's room now, whole. */
export const waveState = defineRequest({
  name: "wave:state",
  payload: z.object({ roomId: sentRoomId }).readonly(),
  data: waveStateSchema,
  codes: ["WRONG_ROOM"],
});
/** The room's wave, whole, sent to the room when it changes and to a member who enters during one. */
export const waveChanged = defineEvent({ name: "wave:changed", payload: waveStateSchema });
```

`apps/server/src/handlers/wave.ts`, plus `readonly wave?: WaveConfig;` in `ServerConfig`:

```ts
/** `WAVE_MS`: how long a wave lasts. */
export interface WaveConfig {
  readonly waveMs: number;
}
export const STARTING_WAVE_CONFIG: WaveConfig = { waveMs: 10_000 };

type Wave = EventPayload<"wave:changed">;
const none = (roomId: string): Wave => ({ roomId, by: null, at: null });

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

What a builder copies from it: the state is whole and kept per room id; every change goes to the room; a member who enters is sent it, right behind their room state; one request answers it to whoever asks; it is dropped when the room ends (its waver has a move out of it); it holds no user id; and its timer does nothing if the wave is already over.

### 4.2 The app's side

**The trap.** A pushed room state reaches the screen's state a render after it arrives (`apps/mobile/src/hooks/useRoomState.ts`). The message list survives a message right behind a room state only because `followRoomPushes` dispatches from the listener itself (`apps/mobile/src/lib/roomPushes.ts`). The seam sends a newcomer's feature state right behind their `room:state`, so a feature that compared an event's room against the screen's room would drop every state sent on entry.

**The rule** (the lead). A feature's state is kept by room id, from the event listener itself, the newest whole state per room, and is shown when that id is the room the screen holds. Nothing is ever dropped for naming another room.

**The catch-up** (the lead). The app asks `<feature>:state` each time the connection opens, and whenever a room is learnt from a reply, which is a room state whose `reason` is `reply`. The server cannot do this by pushing: a reopened app learns its room from a reply and is pushed nothing, and a second tab fires no connect hook (section 1.4). A reply is ordered against pushes with `createReplyOrder` (`apps/mobile/src/lib/replyOrder.ts`), one per room id, so a push for another room does not discard it: a reply whose request went out before a push for that room arrived is ignored. That is right only because the feature pushes every change, whole, to every connected member.

New `apps/mobile/src/lib/featureStateKeeper.ts`, a plain module with everything handed in, tested on its own as `positionKeeper.ts` is:

```ts
/** A feature's whole-state event and its catch-up request. A module-level constant, the same on every render. */
export interface FeatureStateSource<S> {
  /** Subscribes to the event. Returns the way to stop. */
  readonly follow: (client: SocketClient, keep: (state: S) => void) => () => void;
  /** Asks for one room's state. Resolves to `null` when it was not delivered or was refused. Never rejects. */
  readonly ask: (client: SocketClient, roomId: string) => Promise<S | null>;
}

export interface FeatureStateKeeper<S> {
  /** The newest state told for this room, the same object until a newer one is kept. `null` for no room, or none told. */
  stateFor(roomId: string | null): S | null;
  /** Calls `listener` whenever a state is kept. Returns the way to stop. */
  subscribe(listener: () => void): () => void;
  /** Notes the room the screen holds. Asks the server when it is another room than the last one noted and was learnt from a reply, or is the first noted. */
  roomHeld(roomId: string | null, isFromReply: boolean): void;
  /** Notes the connection's state. Asks the server for the room held each time it becomes `connected`. */
  connectionChanged(state: ConnectionState): void;
  /** Stops following. Nothing is kept after it. */
  stop(): void;
}

/** A keeper that holds the states of the `KEPT_ROOMS` rooms told most recently. */
export function createFeatureStateKeeper<S extends { readonly roomId: string }>(parts: {
  readonly follow: (keep: (state: S) => void) => () => void;
  readonly ask: (roomId: string) => Promise<S | null>;
}): FeatureStateKeeper<S>;
```

`KEPT_ROOMS` is 4 (a guess): the bound does not depend on the screen, so no effect that runs late can drop a state. New `apps/mobile/src/hooks/useFeatureState.ts` wires a keeper to the client and the screen's room state, with `useSyncExternalStore` as `useConnection` does, and is the only wiring a feature needs:

```ts
/** The feature's state for the room the screen holds. `null` with no room, no server, or none told. */
export function useFeatureState<S extends { readonly roomId: string }>(
  roomState: RoomState | null,
  source: FeatureStateSource<S>,
): S | null;
```

The chat screen calls it, not a part that mounts later, so the subscription exists before the first report's reply can arrive (`docs/zones/mobile.md`: events pushed before `on` is called are dropped). The wave's whole app side, `apps/mobile/src/lib/wave.ts`:

```ts
export type Wave = EventPayload<"wave:changed">;

export const WAVE_SOURCE: FeatureStateSource<Wave> = {
  follow: (client, keep) => client.on("wave:changed", keep),
  async ask(client, roomId) {
    const outcome = await client.request("wave:state", { roomId });
    return outcome.isDelivered && outcome.reply.ok ? outcome.reply.data : null;
  },
};
```

and one line in the feature's part of the screen: `const wave = useFeatureState(roomState, WAVE_SOURCE);`. It shows the member's name from the room state by member key. The request and the event have different names here: nothing in the repository has a request and an event share one, and the example does not either.

## 5. How a test drives it

With the scene as it is (`apps/server/src/testing/roomScene.ts`), plus:

- `SceneOptions.features` and `SceneOptions.config`, passed on by `startSceneServer` as `config: { ...options.config, rooms }` to `startTestServer`, which already takes both.
- `scene.eventsOf(name, event, since)`: the payloads of one declared event a user's connection received, parsed by its schema. It takes the definition, not a string, because a misspelt name matches nothing and "nobody was told" then passes (`docs/zones/rooms.md`).
- `scene.elapse(ms)`: any number of milliseconds, 0 included, with no report sent; it throws if the scene would then sit on a tick. `advance` keeps taking whole ticks.
- `scene.keepText(text)`: hands the scan a text sent through a feature's own request.
- `endOfCaseProblems` also fails on any `room listener failed`, `room change could not be told` or `scheduled task failed` line in the server's log. Without it a feature whose listener throws passes its tests.

```ts
it("spec W case 3: a member who enters during a wave is told it, after their room", async () => {
  const scene = await startScene({ config: { wave: { waveMs: 60_000 } } });
  const formed = await scene.roomAt(["Ada", "Ben"], ORIGIN);
  const roomId = formed.room?.id ?? "";
  const wave = { roomId, by: scene.keyOf("Ada"), at: scene.keyOf("Ben") };
  await scene.client("Ada").request("wave:start", { roomId, at: wave.at });
  const since = await scene.mark();
  await scene.arrive({ Cy: spot(20, 0) });
  await scene.tick();
  expect.soft(await scene.eventsOf("Cy", waveChanged, since)).toEqual([wave]);
  const events = scene.client("Cy").transcript().filter((entry) => entry.kind === "event");
  expect.soft(events.map((entry) => entry.name))
    .toEqual(["connection:welcome", "room:state", "wave:changed"]);
  await scene.advance(60_000);
  expect.soft(await scene.eventsOf("Ben", waveChanged, since))
    .toEqual([{ roomId, by: null, at: null }]);
  expect.soft(await scene.endOfCaseProblems()).toEqual([]);
});
```

The test clock runs a one-off task as it runs a recurring one: in time order, tasks due at one moment in the order they were set, each awaited before the next (`apps/server/src/testing/testClock.ts`). No real timer, no sleep.

**The seam's own cases,** named `rooms offer case <n>`, in new `apps/server/src/handlers/rooms.features.test.ts`, with a probe feature (new `apps/server/src/testing/roomProbe.ts`) that keeps what it was told, can send from inside a listener, and answers a request with what `rooms` shows. A test-only event cannot be sent, because `emitEvent` finds events in the protocol alone (`packages/shared/src/protocol/lookup.ts`), so the probe sends `connection:welcome` with a counter as its mark.

1. Two meet; a third arrives; one times out: the moves, once each, and at each phone the room state before the probe's mark.
2. A merge: one of the two rooms is in `ended` and its first `into` is the other. **It asserts no more than that,** so it holds under either rule for which room survives.
3. An even split (two `into`, room-id order); left alone for good (`into` empty); the wobble and a liveness-only change (not called).
4. A message delivered (told once, after the delivery, before the reply, with no text in what was told) and a message refused (not told).
5. A listener that throws, and one that returns a promise: both logged, the next feature still told, every room state sent.
6. A request written before a tick and handled after it reads the rooms as moved.
7. After a nickname change, `rooms.room` shows the new nickname (the lead).
8. `askerIn` for each of its four `null` cases, and for the asker's own room.
9. `sendToRoom` with an unconnected member and an ended room; a bad payload with a member connected (throws, nobody told) and with nobody connected (throws nothing).
10. `after`: fires once at its time, at 0, not when cancelled, not after close. And the guarded scheduler drops a one-off's cancel once its task has run (the lead): `guardedScheduler` is exported from `transport.ts` for this one test, which reads its `cancels` set.
11. Wiring, by calling `createServer` directly, since `startTestServer` always lists the real features first: a list with no rooms feature whose factory reads `start.rooms` throws `FeatureWiringError`. `createServer` binds no port (`apps/server/src/server.ts`) and the features are built before socket.io is attached, so nothing is left open. A second feature returning `rooms`, through `startTestServer`, is refused the same way.
12. What the probe was told, as text, holds no user id and no coordinate of the scene; seen to fail on a planted one.

Each test of an order is seen to fail with the order broken (`docs/zones/server.md`). The keeper's cases, in new `apps/mobile/src/lib/featureStateKeeper.test.ts`: a state pushed for a room before the screen holds it is shown once it does (seen to fail with a keeper that drops it); a reply older than a push for its room is ignored, and one that crossed a push for another room is kept; it asks at each connection, at a room learnt from a reply and at the first room noted, and not at a room learnt from a push; nothing is kept after `stop`; the bound.

## 6. What stays the rooms feature's, and what changes in it

Its alone: the store, reports, positions, the step and its tick; holds and eligibility; giving member keys and nicknames; every room state; accepting, refusing and delivering a message. A feature can change no room, refuse no message, and delay no calculation except by being slow.

| File | Change | Lines, about |
|---|---|---|
| `apps/server/src/handlers/rooms.ts` | `roomsFeature` makes the offer with `() => view`, calls `roomMoves` and `offer.calculated` after the send loop of `recalculate`, and returns `rooms`. It is 138 lines against a limit of 150, so the `message:send` handler moves out first. | 30 |
| new `apps/server/src/rooms/messageDelivery.ts` | `deliverMessage`, the moved handler body, as `nicknameChange.ts` is for its request; it calls `offer.delivered` after its send loop. | 75, mostly moved |
| `apps/server/src/rooms/roomStore.ts` | `setReport` fills a second map; new `userIdOf(memberKey)`. | 12 |
| `apps/server/src/rooms/roomView.ts` | `RoomView` gains `room(roomId)`, `roomIdOf(userId)` and `memberIdsOf(roomId)`, from maps built once per view; `byMemberKey` is exported. | 35 |
| new `apps/server/src/rooms/roomsOffer.ts` | section 4 | 150 |
| new `apps/server/src/featureRooms.ts` | section 1 | 95 |
| new `packages/shared/src/room-moves.ts`; `packages/shared/src/index.ts` | section 4 | 70 |
| `apps/server/src/feature.ts`, `transport.ts` | the two fields; the getter and the refusal of a second offer; `after` in `guardedScheduler`, which drops its cancel from `cancels` once the task has run or it is cancelled (the lead), or a game that sets a timer per move leaks | 50 |
| `apps/server/src/clock.ts`, `testing/testClock.ts` | `after` on both; the test clock drops finished and cancelled timers from its list | 50 |
| new `apps/mobile/src/lib/featureStateKeeper.ts`, `apps/mobile/src/hooks/useFeatureState.ts` | section 4.2 | 135 |
| `apps/server/src/testing/roomScene.ts`, new `testing/roomProbe.ts` | section 5. `startScene` is 147 lines against the same limit: `report` or `advance` moves to a module-level function first. | 120 |
| `eslint.config.js` | the two rules of section 2 (the lead's order) | 30 |
| `docs/zones/rooms.md`, `server.md`, `mobile.md`; `docs/CONVENTIONS.md` for the two marks; a row in `CLAUDE.md`'s table (the lead's) | | 50 |

Unchanged: `packages/shared/src/room-step.ts`, `nicknameChange.ts`, `nicknameStore.ts`, `messageRefusal.ts`, `config.ts`, every protocol file, `ChatScreen.tsx`. About 600 lines of server and shared source, 135 of app source, 120 of test scaffolding and 850 of tests (four new test files: `packages/shared/src/room-moves.test.ts`, `apps/server/src/rooms/roomsOffer.test.ts`, `apps/server/src/handlers/rooms.features.test.ts` and `apps/mobile/src/lib/featureStateKeeper.test.ts`; and additions to the tests of the clock, the harness, the store and the view): near 1,750 lines with the docs. Seven new source files, ten changed. One builder, one branch; a piece others depend on. It does not meet `t3/oldest-live-room-survives-merge`: that branch changes `claimFor` in `room-step.ts`, and the seam only compares the states the step returns.

## 7. What it costs and where it could fail

- **Most ticks cost one pass over `result.changes`** and call nobody. A tick with moves runs `roomMoves` once, over the members of both states, the same size of work `changesBetween` already does in the step, and shares one frozen result with every listener.
- **Twenty listeners** cost twenty calls per change and per message. What each does inside is the real cost: work in the size of the rooms that changed, and no I/O.
- **A room of 200:** `sendToRoom` is 200 schema checks and 200 sends, as a delivered message is today. Polls' case 2 is 21,600 sends in two minutes. Not measured. If it shows, the cure is one transport call that checks a payload once for many users.
- **A slow feature holds the whole server,** rooms included, for as long as it runs. This is new: today only the rooms feature runs in the tick. Nothing warns of it (the lead took the timing out to keep this small).
- **A feature that throws** loses that one notification and may be left with state that disagrees with the rooms. The log says so and the scene's end-of-case check fails on it.
- **State kept per room leaks for the server's life unless the feature drops it when the room ends.** Nothing checks that.
- **Each feature costs each phone one request per connection and per room learnt from a reply.** Twenty features are twenty small requests when an app reopens.
- **A restart** loses every feature's state and every timer with the rooms. Room ids never repeat across restarts (`room-step.ts`); member keys start again at `m1`, so nothing a feature ever stores for good may be filed under one.

## 8. Two ways considered and not taken

- **Separate listeners for entered, left, began and ended, called in a fixed order.** A feature handling "left" cannot yet know its room is ending into another, which is what polls, regulars and the table must know at that moment (spec 1's rules 5 and 7 collide there). One change with both ends of every move lets each feature choose its own order.
- **Listeners that may `await`, queued as the connection hooks are.** A request could then be handled between a room state and the feature's update, so a feature would answer from a room that no longer holds its member; and a feature's events would no longer be ordered against later room states.

## 9. Open product questions it uncovers

1. **Which room inherits what a room that ended held** (its polls, its table, its regular), when its members went to two rooms or to none? For the owner, since several specs meet here. Recommended, one rule for all: the room that took more than half of the members it had at that calculation, else it ends with the room. `into` names the room that took most first; a feature counts the moves out of the ended room to test "more than half". It reads the same under the branch's rule and `main`'s.
2. **Shout's reach** is already with the owner (`SUMMARY.md`, question 3). If the answer is yes, recommended: one more question on `Rooms`, answered inside the rooms feature by a pure function in `packages/shared` that measures through privacy-square centres and returns room ids. A feature is never handed a position to measure with.
3. **The member key becomes load-bearing.** A count of reports that follows a member (spec 11 r4) and a game across rooms (spec 16 r4) will be kept under it, while "a member key stays the same in every room" is on the list to fix before real users (`docs/DECISIONS.md`). Recommended: accept it for the day, and record that making keys per room later means giving those features a handle that never goes on the wire.

## 10. What still rests on reading, and what I am unsure of

- **Nothing here was run.** Every order, line number and behaviour above was read in the file named. The two 150-line counts are counted from the files; every other size is an estimate.
- **The two lint rules are written as intent.** I have not seen `no-restricted-imports` match a relative path such as `../rooms/roomStore.ts`: its patterns are gitignore-style, and the builder may need its `regex` form or the repository's own rule in `lint/workspace-imports.js`. Each is seen to fail on a planted violation and pass without it, and each exemption is seen to hold.
- **That an `async` listener written in place fails the linter** (`@typescript-eslint/no-misused-promises`, in the strict preset) is believed, not seen. The run-time check in section 3 holds either way.
- **That `EventPayload<N>` infers cleanly** when `N` is the narrowed `FeatureEventName`, and that the offer can pass such an `N` to `sendToUser`. If not, the two sends take `EventName` and refuse the three names at run time.
- **The getter on the start object** is simple, and unusual here: nothing else in the server hands a feature a property that can throw. If the lead prefers plain data, the other way is `rooms: Rooms | null`, which costs every feature a check.
- **The app's side was designed from five files** (`roomPushes.ts`, `replyOrder.ts`, `useRoomState.ts`, `useRoomMessages.ts`, `socketClient.ts`) and `docs/zones/mobile.md`. That a hook's effect subscribes before the first report's reply can arrive rests on the same reading `useRoomState.ts` records. Nothing has run on a phone. As with the other five hooks, that `useFeatureState` calls the keeper correctly is held by no test.
- **Whether a request and an event may share a wire name** is untested in this repository; the example avoids it.
- **Feature-to-feature needs** (betting reads polls) are not served by this. The same hand-on through `Feature` and `FeatureStart` could carry a second offer.
- **Each feature still adds to** `apps/server/src/config.ts` (one line), `apps/mobile/src/wording.ts` and `apps/mobile/src/screens/ChatScreen.tsx`. The seam shrinks the first and does nothing for the other two.

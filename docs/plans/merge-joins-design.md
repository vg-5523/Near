# A merge joins conversations, and an even split keeps the room: design

Second version, 2026-11-14, by the design agent the lead started. The first version was checked against the code by a separate reviewer; the lead's decisions on each finding (2026-11-14) are built in and marked "(the lead)". It covers four decisions of the owner's, all of 2026-11-14 in `docs/DECISIONS.md`: a merge joins conversations; a room whose members all have the app closed no longer loses a merge; an exact half-and-half split keeps the room with one half, chosen at random; and an activity whose room is absorbed follows its players, which needs nothing built here (section 12).

Nothing here is built and nothing was run: each claim about the code rests on reading the file named beside it. Paths are relative to `C:\Users\leofo\IdeaProjects\proximity-chat` on `main` at `690719e`, where the rooms offer has landed (`34af741`). A default marked "the designer's" is open to the lead.

**Two changes.** The first (sections 1 to 11) is one builder's, on one branch. The second (section 12) is a few lines, built after Room polls has landed.

**The first change alters what every room state holds.** `joined` and `mergedFrom` are added as required fields and `roomsEndedInto` is removed; the step's input gains `evenSplitSeed` and a hold gains `isMergeKept`. A room state built by hand in any branch that lands after this one fails its schema until it is updated. A test builds a room state with `roomStateOf` from `@proximity/shared/protocol` (section 4), which this change adds: no such helper exists today, and the files that build one by hand on `main` are listed in section 10.

## 1. What a merge is

**The rule, as a person could be told it:** you are merged, and keep your conversation and your name, when you cross into an older room together with most of your own room (or, when your room has parted into two exact halves, with the half that keeps it), at least two of you, app open or not; if you cross alone, or without that part of your room, you are moved and start fresh.

**As the step can tell it.** At step 6c a group may claim every room of which it holds more than half the counted members, or the keeper's half of an even split (section 2), and claims the oldest (`claimFor`, `packages/shared/src/room-step.ts`). A member of the group is **tagged** at a calculation when their own room is one the group may claim, the group claimed another, and at least two of their room's members are in the group, counted or not. The counted share decides only whether the group may claim; the two or more are members of any liveness (the second design check, 2026-11-14: counting only live members made a merge of three friends with one app open into three moves). The tag is worked out afresh at every calculation. A member who is freed and crosses while tagged crosses as `merged`; otherwise as `entered`, as today. Who is in which room, and when, does not change.

- **One person alone is moved, never merged** (the lead, from the owner's "A person who walks away to a different room is still moved as before"). Counted members are the live ones, so a person whose roommates have the app closed is all of their room's counted members and their group may claim the room; but they are the only member of it in the group, and one member tags nobody. Their sleeping roommates stand where they last reported, in another group. When the sleepers do stand in the same group (the older room came to them, or a lone sleeper within `REACH_LIMIT` was joined to the walker's group by `packages/shared/src/groups.ts`), the room's people really are crossing together, and all of them are merged, sleepers included.
- **One thing keeps a tag** (the lead, from the reviewer). When a member crosses by a merge, every other member of the same room who is held for the same destination and tagged at that calculation has the tag kept on their hold (`isMergeKept`), for as long as that hold lasts. So the last of a room to cross, alone by then, is still merged; and when most start across and all but one turn back before anyone has crossed, the one who goes on is moved.

**How often it is spread out.** A hold is per member and starts when that member's destination first appears (`applyDestinations`). People who walk together stay within the link distance of each other, so they are one connected set (`packages/shared/src/groups.ts`, step 1), join the other room's group at one calculation, and are freed together. A crossing spread over several calculations needs people strung out more than the link distance apart, or moving fast enough that two reports 30 s apart are. It is the less usual case, and the kept tag is what makes it come out right.

| Case (spec 002) | What it becomes |
|---|---|
| Whole rooms come together (15, 17) | Every member of the younger room is merged. |
| Three rooms at once (18) | The members of both younger rooms are merged into the oldest, whose members are told of two rooms. |
| Most of a room walks into an older room (19a) | The walkers are merged. The minority left behind get a new room and start fresh, as today. |
| Most of a room walks into a younger room (19) | The people already there are merged into the walkers' room. |
| A split where part lands in an existing room | That part is merged only if it may claim its room (more than half of the counted members, or the keeper's half of an even split) and is at least two members. Otherwise it is moved. |
| An exact half walks into another room | With the keeper among the walkers and an older destination: the walkers are merged into it, their room ends, and the half that stayed starts fresh. With the keeper among the walkers and a younger destination: the people there are merged into the walkers' room, and the half that stayed starts fresh. With the keeper among those who stayed: the walkers are moved, and the room stays with the half that stayed. |
| An older room comes to a room of three with one app open | All three are merged, the two sleepers included; a sleeper's next reply carries `mergedFrom`. |
| A room that ends over several calculations | Each member is merged at their own crossing, by the tag or the kept tag. The room they join is told once (section 6). |
| One person walks from a room into another | Moved, whatever the liveness of those they leave. |
| A walker who arrives at the calculation of a merge | Moved: the tag is each member's own. |
| A bounce (spec 002, "Accepted for now") | The first to leave, when moved back, are merged back if they are two or more. |
| A sleeping older room and live walkers (20a) | The walkers are merged into it (section 3). |

Accepted: the first to cross is merged even if the rest of their room then turns back, so being merged never says that the room left has ended.
## 2. An even split

Today a group that holds exactly half of a room cannot claim it, so both halves are marked for new rooms and the room ends (`claimFor`: `2 * share.counted <= countedSize`; spec 002 case 14).

**The rule.** When exactly two groups each hold exactly half of a room's counted members, and each half is at least two of them, one of the two may claim the room as if it held more than half. The other is marked for a new room, as the smaller part of an uneven split is. Three equal parts, a half whose other half is scattered, and halves of one counted member are unchanged: nobody may claim (questions 6 and 7). "Exactly two groups" counts the groups that hold counted members of the room: sleeping members standing in a third group change nothing, and the keeper's half keeps the room. The keeper is not fixed for a room's life; it is worked out at every calculation from whoever is counted then.

**How one is chosen.** The room has a **keeper**: the counted member with the lowest score, where a score is a 32-bit hash of a seed, the room's id and the member's user id; equal scores go to the lower user id. The half that holds the keeper keeps the room.

```ts
// packages/shared/src/even-split.ts (new)
/** The counted member whose half keeps a room parted into two exact halves. */
export function evenSplitKeeper(
  seed: number,
  roomId: string,
  countedIds: readonly string[],
): string;
```

- **Both halves agree,** because the keeper is worked out once per room, before any group's claim, never from one group's side.
- **It holds still.** It reads no time, so it is the same at every calculation of the hold, and it survives people changing sides, as long as the keeper is still counted and nobody with a lower score becomes counted. If that changes, the other half may be chosen and the minute starts again.
- **Nobody can choose it.** It does not depend on who reported first, on the order of groups or on member keys. The seed never leaves the server, and each score also mixes in a user id that only its owner knows.
- **A test drives it** by the seed, which is an input of the step as the time is.

**Where the seed comes from.** `RoomStepInput.evenSplitSeed`, a whole number, 0 or more. The rooms feature (`apps/server/src/handlers/rooms.ts`) takes it from `RoomConfig.evenSplitSeed: number | null` (`apps/server/src/config.ts`): `null`, which is what the environment and `STARTING_ROOM_CONFIG` give, means the feature draws one from its `Random` as it starts, as `below(2 ** 32)` (Node's `randomInt` takes a range under 2 to the 48th); a number is a test's, and `checkRoomConfig` takes `null` or a whole number, 0 or more. The test server (`apps/server/src/testing/testServer.ts`) puts a fixed number in when the config's is `null`. That is deliberate: drawing from the shared `Random` in a test would move every later draw by one, and the nickname cases lay their draws out by position (`createRepeatingRandom` in `apps/server/src/handlers/rooms.names.test.ts`).

**What it changes.** Spec 002 rule 6c, case 14, and the "Accepted for now" line "When exactly half of a room walks away, neither half keeps it". Case 8's wobble still moves nobody: the pair without the keeper is held for 30 s at a time and never for the whole hold. The half that keeps the room need not be the half that stayed where it was: if the half that walked into another room holds the keeper, the room goes with it, by the same claim rule as any majority (question 8). Elsewhere: rooms offer case 3a (`apps/server/src/handlers/rooms.features.test.ts`, "an even split ends the room into both new rooms") needs a split in three to end a room; the first hold test in `packages/shared/src/room-step.test.ts` uses a two-and-two split as its fixture and needs the same; and spec 005 case 10 on `t3/room-polls` ("a room of 6 parts 3 and 3 and ends") no longer holds, since the room goes on with one half and by that spec's rule 8 the poll stays with it. Whichever of the two branches lands second rewrites that case.

## 3. The step

All in `packages/shared/src/room-step.ts`, with `even-split.ts` beside it.

```ts
export interface RoomStepInput {
  readonly nowMs: number;
  readonly serverStartMs: number;
  /** A whole number, 0 or more, the same for the server's whole run and never sent to a phone. It decides which half keeps an evenly split room. */
  readonly evenSplitSeed: number;
  readonly reports: readonly RoomReport[];
  readonly settings: RoomSettings;
}

export interface Hold {
  readonly destination: Destination;
  readonly startedAtMs: number;
  /** Whether a fellow member of the user's room crossed into this hold's destination by a merge while this hold was tagged. The user then crosses by a merge whatever the claim says by then. False unless the destination is a room. */
  readonly isMergeKept: boolean;
}

/** A room whose members are crossing into another by a merge. */
export interface JoinedRoomChange {
  readonly fromRoomId: string;
  /** Its members who crossed at this calculation, plus those still in it whose hold for the same room has the tag kept. */
  readonly count: number;
}

export type RoomChange =
  | { readonly kind: "entered"; readonly roomId: string }
  | { readonly kind: "merged"; readonly roomId: string; readonly fromRoomId: string }
  | { readonly kind: "left" }
  | {
      readonly kind: "members";
      readonly roomId: string;
      readonly arrivedIds: readonly string[];
      readonly leftIds: readonly string[];
      /** The rooms with a member who crossed into this one by a merge at this calculation, in room-id order (by counter, as a number). */
      readonly joined: readonly JoinedRoomChange[];
    };
```

- **`destinationsOf`** first works out every group's counted share of every room (the first loop of today's `claimFor`, as a function of its own), then the keeper's half of each room that has exactly two halves of two or more, then each group's claim.
- **`claimFor`** returns the room claimed and, for every room the group may claim, its counted share. A room may be claimed by more than half, or by being the keeper's half. **The owner's decision on closed apps:** the ranking loses `hasLiveMember` and is the earliest `beganAtMs`, then the lower counter. Counted members stay as they are, so case 20 holds.
- **`mergingIds`**, also from `destinationsOf`: each user of a group that claimed a room, whose own room is another the group may claim, when two or more of that room's members are in the group, live or not. The counted share is used only for "may claim".
- **Purity.** The keeper's hash uses whole-number operations only, and equal scores are ordered by `compareUserIds`, so the step stays the same on every machine.
- **`applyDestinations`**: a user is tagged when `destination.kind === "room"` and they are in `mergingIds` or their previous hold, for the same destination, has `isMergeKept`. A held user's hold carries the old `isMergeKept` on. A freed user who crosses tagged is noted, user id to room left. After the loop, every user still held who was tagged, and whose room and destination match a noted crossing, gets `isMergeKept: true`. A hold whose destination changed starts with it false; so does a hold for "a new room", and that hold carried on for the room that began.
- **`changesBetween(before, after, merged)`**: a noted crosser gets `merged` with `fromRoomId`; `joined` is built per surviving room from the crossers and from the holds in `after.holds`. The `ended` argument and `roomsEndedInto` go: the app never read it (it is only in test fixtures under `apps/mobile`), and features have the offer.
- **`advanceRooms`** refuses a seed that is not a whole number, 0 or more.

What the closed-apps decision changes: spec 002 rule 6c, "Accepted for now" ("An old room whose people have all closed the app loses a merge") and "Decided questions"; case 20a turns over; case 20b keeps its result and loses its title's rule; the step test "does not let an older room with no live member win…" turns over; `docs/zones/rooms.md` loses the live-first half of the `claimFor` invariant and "loses a merge to any room with a live member". Three step tests compare a whole hold and gain `isMergeKept: false`. `scripts/room-step.probe.ts` gains the seed.

## 4. What a phone is told

`packages/shared/src/protocol/rooms.ts`:

```ts
export const ROOM_STATE_REASONS = ["reply", "entered", "merged", "members", "left"] as const;

/** The most rooms a room state names in `mergedFrom`: the newest. */
export const MAX_MERGED_FROM = 8;

/** A room whose members are crossing into the reader's room by a merge. */
export const joinedRoomSchema = z
  .object({ fromRoomId: roomIdSchema, count: z.number().int().min(1) })
  .readonly();
export type JoinedRoom = z.output<typeof joinedRoomSchema>;

export const roomStateSchema = z
  .object({
    reason: z.enum(ROOM_STATE_REASONS),
    you: memberKeySchema,
    room: roomSchema.nullable(),
    reachM: reachMSchema,
    arrived: z.array(memberKeySchema).readonly(),
    left: z.array(memberKeySchema).readonly(),
    joined: z.array(joinedRoomSchema).readonly(),
    mergedFrom: z.array(roomIdSchema).max(MAX_MERGED_FROM).readonly(),
  })
  .readonly();

/** A room state that tells no change of members: `arrived`, `left` and `joined` empty, `mergedFrom` empty unless given. */
export function roomStateOf(parts: {
  readonly reason: RoomStateReason;
  readonly you: string;
  readonly room: Room | null;
  readonly reachM: number | null;
  readonly mergedFrom?: readonly string[];
}): RoomState;
```

- **`merged`**: the reader crossed into this room by a merge. Sent in place of `entered`.
- **`joined`**: empty unless the reason is `members`. A reply never carries it.
- **`mergedFrom`**: in every room state, replies and `members` states included: the rooms the reader was merged out of, oldest first, since they last entered a room any other way; empty with no room. The phone's whole rule is: *a room id other than the one held continues the conversation exactly when the id held is in `mergedFrom`.* A calculation pushes only to connected phones (`recalculate` skips a user who is not), so a phone in a pocket learns of a merge from its next report's reply, which is probably the usual way on a phone; the reply carries the same field, so the rule is the same.
- **No rename flag** (the lead): the phone works it out (section 6).
- `roomStateOf` is used by the server's view for every state it builds and by tests in place of a hand-built state, so the next field added to a room state is added in one place.

`fromRoomId` tells a member the id of a room they were never in. Nothing can be done with it: a message or a feature's request naming it is answered `WRONG_ROOM`. `message:send` is unchanged in every way (section 6).

Wording, in `apps/mobile/src/wording.ts`. The first and third are the owner's sentences with a full stop; the second is the designer's (question 9):

```ts
"chat.merge.joinedOlder": () => "Your room joined an older room.",
"chat.merge.joinedOlderRenamed": () =>
  "Your room joined an older room. Someone there already had your nickname, so you have a new one.",
"chat.merge.roomJoined": (values: { count: number }) =>
  `A room of ${String(values.count)} joined yours.`,
```

## 5. Names

Today (`apps/server/src/rooms/nicknameStore.ts`): `applyChanges` drops the name of everyone whose change is not `members`, gives each `entered` user a new one, and forgets rooms that ended. `given` holds every name ever given in a room and never shrinks; `changes` holds each member's count.

- **Who keeps:** everyone in the room that carried on, always. A crosser keeps their name unless it is in that room's `given`, held or released.
- **Who is renamed on a clash:** the crosser (question 2). The people who stayed are never touched, no time has to be kept per name, and each crosser is settled alone at their own crossing. Two crossers from two rooms absorbed at one calculation who bring one name are settled in the order of the step's changes: arbitrary, and the same on every run.
- **Counts:** the crosser's count in the merged room is the larger of the count they bring and any they already had there. A forced rename spends none (question 3).
- **Released names of the absorbed room** are added to the merged room's `given`, so a name on the crossers' old lines is never given there to someone else.

`applyChanges(changes, roomIds)` keeps its signature and does, on working copies committed at the end as today:

1. Drop the names of `entered` and `left` users only.
2. For each room with a `merged` crosser, add to the destination's `given` every name in the source's `given` that no user still named in the source holds. Crossers are still named there at this point, so their own names are not reserved against them, at this crossing or a later one.
3. For each `merged` change, in order: keep the name if the destination's `given` lacks it, else `makeNickname` against that set; add it to `given`; point `named` at the destination; raise the count.
4. Name the `entered` users as today. They come after the crossers, so a newcomer never takes a name a crosser brings.
5. Forget ended rooms.

A crosser with no name, or a source room with nothing kept, throws `NicknameError`, and nothing is kept.

`RoomStore` (`apps/server/src/rooms/roomStore.ts`): `setStepState`, after naming succeeds, updates a lineage per user. `merged` appends `fromRoomId` and **cuts the list to the newest `MAX_MERGED_FROM`**; `entered` and `left` delete it. `mergedFromOf(userId): readonly string[]`. The cut is not a nicety: everything the server sends is parsed through its schema (`docs/zones/server.md`), so a list one longer than the limit would make every room state to that user throw, and they would be told nothing again. The limit of 8 is a guess; past it a phone away for nine merges in a row is treated as moved.

`RoomView` (`apps/server/src/rooms/roomView.ts`) builds a state in two places, `plainRoomState` and the `members` branch of `changedRoomState`. Both fill `mergedFrom` from the store, through `roomStateOf`; the `members` branch adds `arrived`, `left` and `joined`; `merged` is `plainRoomState` with that reason. `mergedFrom` is the reader's own, so it goes beside the cached room, never inside it, as `you` and `reachM` do. `apps/server/src/rooms/nicknameChange.ts` needs no change: its states come from `plainRoomState`.

Accepted: a member who left the absorbed room before the merge may have had the name a member of the older room holds. Nobody is there to rename, so a crosser can see old lines and new lines under one name from two people.

## 6. The conversation on the phone

`apps/mobile/src/lib/messageLog.ts`.

```ts
export type MergeMarker =
  | { readonly code: "joinedOlder"; readonly isRenamed: boolean }
  | { readonly code: "roomJoined"; readonly count: number };

// added to LogEntry; `key` is `merged:<room id entered>` or `joined:<fromRoomId>`
| { readonly kind: "marker"; readonly key: string; readonly marker: MergeMarker }

type OwnEntry = Exclude<LogEntry, { kind: "delivered" | "marker" }>;

export interface MessageLog {
  // …as today, and:
  /** `mergedFrom` of the newest room action. */
  readonly mergedFrom: readonly string[];
  /** The reader's nickname in the newest room action; `null` with no room or before any. */
  readonly nickname: string | null;
}

// the room action, all four new fields filled by `roomAction(state)`
| {
    readonly type: "room";
    readonly roomId: string | null;
    readonly you: string | null;
    readonly nickname: string | null;
    readonly mergedFrom: readonly string[];
    readonly joined: readonly JoinedRoom[];
  }
```

**The log stores `mergedFrom` and `nickname` from every room action,** whichever of the three paths it takes; the same-room path returns early today when nothing is stale, and must store them first. A marker has no `token`, and the type check will stop at each place that reads one from an entry it took for the reader's own: `isCarried`, the filter in `sameRoom` and the filter in `delivered` in the log, and `entryKey` with `Entry` in `apps/mobile/src/screens/ChatScreen.tsx`. Each passes over a marker; `changedRoom` then drops markers with everything else that is not carried.

A room action whose id differs from the log's is a **merge** when the log's id is not `null` and is in `action.mergedFrom`. Otherwise it is `changedRoom`, exactly as today.

| At a merge | What happens |
|---|---|
| Delivered lines | Kept, untouched, old room id and "own" included. |
| The marking line | Appended after the kept lines: `joinedOlder`, with `isRenamed` true when the log's stored nickname and the action's are both known and differ. That covers a push and a reply alike. |
| Own lines still waiting | Kept as waiting, with `ownTokens` as they are. If the server took the message before the merge, its delivered copy came first and replaced the line. |
| A message sent to the old room id around the merge | **Refused `WRONG_ROOM`, as today** (the lead; question 4). The line stays where it was written and reads "Not sent: your room changed before the message arrived.", which is true. It is marked carried, so it goes at the next real change of room and never heads a later conversation: at the merge itself if the refusal had already come (after a reconnection), otherwise at the next room state for the merged room, as any such line is today. If the very next room action is a real change, it is carried into that room once, as today. Nothing is sent again. |
| A send that names the old id just after the merge (the screen is a render behind) | Added as a carried line, as today, and refused the same way. |
| A line carried from an earlier room | Stays carried: a merge is not a change of room, so it goes at the next real one. |
| A message for the merged room right behind the room state | Kept: `followRoomPushes` re-keys the log from the listener before it arrives. After a merge learnt from a reply, the existing one-render gap applies unchanged. |
| The cap | The marker is an entry like any other, counted by `MAX_LOG_ENTRIES` and never exempt. It goes when 300 newer lines have pushed it out. |

So the merge path is the same-room path's marking, plus the new room id, reader and lineage, plus the marker.

**`joined`.** After the same-room path, and after the merge path, each `joined` room adds one `roomJoined` marker, unless the log already holds that key (later crossers of the same room say nothing more), unless `fromRoomId` is in the log's `mergedFrom` (the stragglers of the reader's own old room), and unless `count` is under 2, a named constant (a lone straggler, for a phone that missed the first line). A merge action that also carries `joined` therefore adds both lines, the merge line first. The server never sends one; it is the reducer being whole, and one test holds it.

**Names on old lines.** `apps/mobile/src/lib/memberList.ts`:

```ts
export interface SeenNicknames {
  readonly roomId: string | null;
  /** Every id this conversation has had while the app watched: `roomId`, and each room it was carried on from. Empty with no room. */
  readonly roomIds: ReadonlySet<string>;
  readonly byKey: ReadonlyMap<string, string>;
}
export function rememberNicknames(
  seen: SeenNicknames,
  room: Room | null,
  mergedFrom: readonly string[],
): SeenNicknames;
```

`rememberNicknames` carries `byKey` on, and adds the new id to `roomIds`, when the room's id is `seen.roomId` or `seen.roomId` is in `mergedFrom`; any other room starts again. `senderNickname` uses `byKey` when `seen.roomIds` holds the line's room id. So a kept line follows its sender's name as it is now, a renamed crosser included, and a sender who did not come along keeps the last name seen. `apps/mobile/src/hooks/useSeenNicknames.ts` takes the room state in place of the room, still remembers again whenever the state's room object is another one, and hands `mergedFrom` on; the chat screen passes `roomState`.

**The effect** in `apps/mobile/src/hooks/useRoomMessages.ts` dispatches the room with the screen's `nickname` and `mergedFrom` and with `joined` empty: a `joined` belongs to one pushed state, which the listener has already dispatched. Its dependencies are the room id, the reader and the lineage joined into one string, so it fires exactly when it does today.

Left alone: `nickname:another` naming the old id is still `WRONG_ROOM`, and `apps/mobile/src/lib/nicknameChoice.ts` treats the merged room as a new stay. `apps/mobile/src/lib/featureStateKeeper.ts` forgets the old room's state and is sent the new room's by the feature.

**Not in this change:** the owner's decision of 2026-11-14 that a person moved without a merge is told the old conversation is gone. The `marker` kind is where that line would go.

## 7. The age

Nothing is needed. The merged room is the survivor's record with its own `beganAtMs` (`advanceRooms`), and a merge is always into the older room, since the claim takes the oldest. A phone of the absorbed room shows the older start from then on (`apps/mobile/src/screens/ChatScreen.tsx` reads `room.beganAtMs`); no kept line is older than it. In an even split the half that keeps the room keeps its start.

## 8. Order and failure

- **Order.** Inside one calculation, with no `await`: naming and lineage in `setStepState`, the view replaced, every room state sent, then the offer's listeners (`recalculate`'s guard already counts a `merged` change, since it is not `members`). So a `merged` state precedes any message after it and anything a feature sends because of it.
- **Not connected at the merge.** The reply to the next report carries `mergedFrom`: the phone keeps its conversation and adds the line then, with the longer sentence if its name differs. **A member of the room that carried on gets no line** (the lead: accepted for this build, and put to the owner; the text for the spec is in section 10).
- **A message written offline, then the report.** The refusal comes first, then the reply that tells the merge: the line is in the kept conversation as "Not sent", marked carried at the merge.
- **Two merges while away.** One reply with both ids, one line. Connected: two states, two lines.
- **Moved after a merge.** The lineage is deleted; the next room is fresh.
- **Restart.** Lineage is memory and every id is new: the first reply says no room, and the conversation empties as today.
- **Naming throws.** Nothing is kept or sent, as today.
- **The known trap is worse after this change.** `docs/zones/rooms.md` ("What has gone wrong"): a room learnt from a reply reaches the log a render late, through the effect. If a push that changes the room again lands inside that render, the log follows the push and the late effect then moves it to the reply's room and back. Until now that lost a conversation a change of room was about to empty anyway. Now, when the reply told a merge, it empties a conversation that was meant to be kept. It needs a merge learnt from a reply and a second change of room pushed before the next render: one calculation landing in a gap of milliseconds. The cure is still the zone doc's, to dispatch the room where the reply is applied; it is not in this change.

## 9. What a test must show

Spec 002, on the real server. A case that needs reports on different ticks uses the scene's `move`, `tick`, `move`.

- **14, rewritten. An even split.** Given a room of 4, when it is two groups of 2 for `ROOM_HOLD`, then one pair keeps the room with its id and start and is sent `members` with the other two left, and the other pair is sent `entered` with a new room. Run once for each pair, with a seed found by asking `evenSplitKeeper` and handed in as the scene's `rooms.evenSplitSeed` (a scene's user ids are fixed by name and its first room's id by its start time, so both are known before the scene that is asserted on starts). Nobody is told anything before the hold ends.
- **14a. Three equal parts.** Given a room of 6, when it is three groups of 2 for `ROOM_HOLD`, then the room ends and three rooms begin.
- **14b. An exact half walks into an older room.** Given a room of 4 and an older room of 3, when 2 of the 4 walk to the older room for `ROOM_HOLD`. Run under two seeds. With the keeper among the walkers: the walkers are sent `merged` with the older room's id and their nicknames unchanged, the two who stayed are sent `entered` with a new room, and the room of 4 has ended. With the keeper among those who stayed: the walkers are sent `entered` with new nicknames and an empty `mergedFrom`, and the two who stayed keep the room and are sent `members` with two left.
- **15, rewritten.** Given a room of 5 and a younger room of 3, when they are one group for `ROOM_HOLD`, then the three are sent `merged` with the older id and start, `mergedFrom` holding their old id, and their nicknames unchanged; the five are sent `members` with three arrived and `joined` of that id with count 3; nobody is sent `entered`.
- **16 stays:** a message with the ended room's id is `WRONG_ROOM`.
- **17, 18, 19, 19a, 20a, 20b:** as sections 1 and 3. In 19 and 19a the four left behind are sent `entered` with an empty `mergedFrom` and new nicknames.
- **27. A walker is moved.** Given a room of 5, when 2 walk into another room for `ROOM_HOLD`, once with that room older and once younger, then they are sent `entered` with `mergedFrom` empty and new nicknames, and the room is told `joined` empty.
- **28. Alone among closed apps.** Given a room of 3 where two have closed the app and are not live, when the third walks into an older room, then they are sent `entered` with a new nickname and an empty `mergedFrom`, and that room is told `joined` empty. The two with closed apps get a new room, as in case 20, so the room left ends. The two sleepers stand in another group, which is what keeps the walker to one member.
- **28a. A room of three with one app open is absorbed where it stands.** Given a room of 3 where two have closed the app and are not live, when an older room walks to them for `ROOM_HOLD`, then the awake one is sent `merged` with their nickname unchanged, the older room is told `joined` with count 3, and each sleeper's next reply has the older room, `mergedFrom` with the old id and the same nickname. Seen to fail when the two or more are counted members.
- **29. A crossing over two calculations.** Given a younger room of 3 whose reports land two ticks apart, when they walk to an older room, then each is sent `merged` at their own calculation; the first `members` state has `joined` count 3 and the second names the same room.
- **30. One goes elsewhere.** As 29, but the third goes out of reach (`FAR_AWAY`; a lone member within `REACH_LIMIT` would be joined to the group and cross too): both walkers are `merged`, the second by the kept tag, since at their crossing they are one of the two left; the third is sent `left`. Seen to fail with nothing kept.
- **31. Two turn back.** Given a room of 5, when 3 start across to an older room and 2 of them turn back before anyone has crossed, then the one who goes on is sent `entered`. Seen to fail with a tag that is kept from the start.
- **32. A walker beside a merge.** Given case 15 and one member of a third room of 5 walking to the same spot at the same time, then at the calculation of the merge that walker is sent `entered` with a new nickname, and `joined` names only the room of 3.
- **33. Away at the merge.** One of the three reconnects after it: the reply has the merged room, `mergedFrom` with the old id, the same nickname, and `joined` empty.
- **34. Away for two.** `mergedFrom` holds both ids, oldest first.
- **35. Moved afterwards.** A merged member who walks to a third room is sent `entered` with `mergedFrom` empty.
- **36. Later states still say it.** After case 15, a member of the three is sent `members` when someone arrives, and again when someone changes nickname: both carry `mergedFrom` with the old id. Seen to fail with either of the view's two places left out.

Spec 004, by letter: no clash, eight distinct names, none changed; a clash renames only the crosser; a clash with a released name of the older room; a released name of the absorbed room is never given in the merged room; a member at their limit is refused `NO_MORE` after the merge, and a forced rename spends nothing; the second crosser of case 29 keeps their name; three rooms with one name in two of them leave one holder; **a newcomer is named after the crossers**: with a repeating source laid out so that the newcomer's first free draw is a crosser's name, and ids that sort the newcomer first, the crosser keeps it (seen to fail with one pass in the order of the changes).

The step, pure: the tag is not kept before a fellow has crossed, and is after; it goes when the destination changes; one member of a room in a group is not tagged, whatever their counted share, and two are, though only one is live; two halves with the room's sleeping members in a third group: the keeper's half keeps the room; `ROOM_HOLD` 0; the older room with no live member wins; each half of an even split keeps the room under some seed, the same half at every calculation and whichever group is listed first; a half with no other half, halves of one, and three parts claim nothing. `evenSplitKeeper`: over many seeds each of four members is picked about a quarter of the time; equal scores go to the lower id. The store: after nine merges in a row `mergedFromOf` holds the newest eight, and a state built from it passes its schema. The protocol: nine ids fail.

The app, each seen to fail with its code removed. The log (`apps/mobile/src/lib/messageLog.test.ts`): a merge keeps every line and adds one marker last; **a room change whose `mergedFrom` lacks the log's room empties it, markers included**; push then effect adds one marker; the longer sentence exactly when the stored name differs, by push and by reply; a line refused `WRONG_ROOM` before or after the merge stays, and goes at the next real change; a waiting line accepted after the merge reads "Sent."; a carried line survives the merge and goes at the next change; a message right behind the push is kept; at the cap a merge keeps 300 lines; one `joined` line per room, none for the reader's own old room, none under 2; a merge action with `joined` adds both; a `members` action stores its `mergedFrom`. The names (`apps/mobile/src/lib/memberList.test.ts`): **an old line follows its sender's new name across a merge**; a sender who stayed behind keeps the last name seen; a real change of room starts again.

Must not happen, each a named assertion: a walker keeping the old conversation (27, 28, 31, 32, 35 and the log's emptied case); two members of one room with one name (the scene's end-of-case check gains it); a message shown twice (the log's delivery cases); a conversation emptied by a merge (15, 29, 33).

## 10. Size and files

One builder, one branch, no hub file. Five commits: the step's claim (closed apps, the even split, the seed); the step's tag and changes; the protocol and the server; the app; the docs. About 520 lines of code and 1,700 of tests.

| Where | Files |
|---|---|
| `packages/shared/src` | `room-step.ts`, `even-split.ts` (new), `protocol/rooms.ts`, `index.ts`; tests `room-step.test.ts`, `even-split.test.ts` (new), `protocol/rooms.test.ts`, `protocol/reach.test.ts` |
| `apps/server/src` | `rooms/nicknameStore.ts`, `rooms/roomStore.ts`, `rooms/roomView.ts`, `handlers/rooms.ts`, `config.ts`, `testing/testServer.ts`, `testing/roomScene.ts` (`noRoomReply` through `roomStateOf`; `withoutReader` also strips `mergedFrom`; a check for two equal names in one room); tests `handlers/rooms.changing.test.ts`, `rooms.names.test.ts`, `rooms.returning.test.ts`, `rooms.arriving.test.ts`, `rooms.holding.test.ts`, `rooms.features.test.ts` (case 3a), `rooms/roomStore.test.ts`, `rooms/roomView.test.ts`, `config.test.ts` |
| `apps/mobile/src` | `lib/messageLog.ts`, `lib/memberList.ts`, `hooks/useSeenNicknames.ts`, `hooks/useRoomMessages.ts`, `screens/ChatScreen.tsx`, `wording.ts`; tests `lib/messageLog.test.ts`, `lib/memberList.test.ts`, `lib/roomPushes.test.ts`, `lib/positionKeeper.test.ts`, `lib/socketClient.test.ts` |
| Elsewhere | `scripts/room-step.probe.ts` |
| Not touched | `packages/shared/src/room-moves.ts`, `apps/server/src/featureRooms.ts`, `apps/server/src/rooms/roomsOffer.ts`, `rooms/messageRefusal.ts`, `rooms/messageDelivery.ts`, `packages/shared/src/protocol/messages.ts` |

The files that build a room state or a `members` change by hand today, each moved to `roomStateOf` or given the new fields: in `apps/mobile/src/lib`, `messageLog.test.ts`, `positionKeeper.test.ts`, `roomPushes.test.ts` and `socketClient.test.ts`; in `apps/server/src/handlers`, `rooms.arriving.test.ts`, `rooms.holding.test.ts`, `rooms.names.test.ts` and `rooms.returning.test.ts`; `apps/server/src/rooms/roomStore.test.ts`; `packages/shared/src/protocol/rooms.test.ts` and `reach.test.ts`; and `noRoomReply` in the scene. The three branches in flight (`t3/room-polls`, `t3/add-personal-cuss-filter`, `t3/phone-emulator-dev-tools`, searched at their heads on 2026-11-14) add none. Two of them also change `apps/server/src/config.ts`: expect a textual conflict there and keep both sides. One more meeting point: on `t3/add-personal-cuss-filter`, `apps/mobile/src/screens/ChatScreen.tsx` (about line 178) reads `entry.text` for every kind of line but `delivered`. A merge marker has no text, so whichever of the two branches lands second puts the marker's branch before that line.

**Docs.** `docs/specs/002-core-loop.md`: rule 6c (the keeper's half; no rank by liveness), rule 8 (`merged`), rule 9 (`joined` in place of the count), rule 10 (a merge keeps the conversation), the cases, "Decided questions", and "A room's conversation continuing under a different room id" gains "except through a merge". Under "Accepted for now", the two lines of sections 2 and 3 go, and this is added:

> **A member of the room that carried on who was not connected at a merge is shown no line for it.** A calculation tells only connected phones, and a reply carries no `joined`, so a phone that was in a pocket sees more members and nothing that says why. The cure is the server keeping, for each user, the `joined` entries they were not told and sending them with the next reply: about 40 lines. (The lead, 2026-11-14; put to the owner.)

`docs/specs/004-room-names.md`, "What is built": a name is new in every room entered except by a merge; an even split renames only the half that gets the new room. `docs/zones/rooms.md`: the invariants of sections 1 to 6, and "only when a change is `entered` or `left`" becomes "or `merged`".

`docs/TEAM-BRIEF.md`, three lines. In "How rooms work", the last bullet from "For now" on:

> For now a room follows the majority of its people: a group that walks off together keeps its chat, and whoever splits off gets a new one. When a room parts into two exact halves, one half, drawn at random, keeps it. When rooms come together the older room survives, whether or not anyone in it has the app open, and the conversations join: everyone keeps what is on their screen and their name, unless someone in the older room already has that name (the owner, 2026-11-14). A person who walks into another room alone, or without most of their own room, is moved: an empty conversation and a new name. A change of room takes about a minute to happen.

Under "Built":

> **Every phone in a room is told who arrived and who left.** When a room joins an older one, its people keep their conversation and are shown "Your room joined an older room."; the people of the older room are shown how many came. A person who is moved any other way is told only that this is their room now.

Under "Open":

> what the room shows its members when people arrive or leave, or when the room splits (the phones are already told; nothing is shown). A merge is shown.

Two smaller touches there: "new in every room" in the names bullet gains "except through a merge", and the table's "The room telling you it just merged with another" is built and needs another example.

**What a person sees today.** In the absorbed room: the header changes to the bigger count and the older start, the member chips grow, the messages stay, and one caption line says "Your room joined an older room."; new messages follow it. In the room that carried on: the chips grow, and one line says "A room of 3 joined yours." In an even split: one pair notices only that two members left.

## 11. Two ways not taken

- **Make a merge one event in the step,** with one hold for the whole absorbed room. Exact counts and one calculation, but it changes when people change room, which is the owner's, and shortens the hold of whoever reports last.
- **Call it a merge when a room ended into this one.** No step change, but the first to cross a spread-out merge is moved, and one person leaving a room of two is merged by an accident of timing.

## 12. The second change: `isMerge` on a member's move

Built later, after Room polls has landed. The first change adds nothing to the offer (the lead): Room polls needs nothing new, since a room that ends with every move out of it at that calculation going to one room is already told by `ended`, `into` and `moves` (`docs/specs/005-room-polls.md` on `t3/room-polls`, default h).

```ts
// apps/server/src/featureRooms.ts
export interface MemberMove {
  readonly memberKey: string;
  readonly from: string | null;
  readonly to: string | null;
  /** Whether this member's change at this calculation was `merged`. It does not say that the room left has ended. */
  readonly isMerge: boolean;
}
```

`apps/server/src/handlers/rooms.ts` hands `offer.calculated` the set of users whose change was `merged`, and `changeOf` in `apps/server/src/rooms/roomsOffer.ts` sets the flag from it. `packages/shared/src/room-moves.ts` is not touched: its header promises it compares two states only. One offer case; one paragraph in `docs/zones/rooms.md`. About 15 lines of code.

What the flag means: this member was sent `merged`, or would have been if connected. So they kept their conversation and, unless it clashed, their name.

Its limits. It does not say the room left has ended, or will: those left behind can keep it. It does not say the rest of that room came, or will come: the first to cross is flagged even if the others turn back. One merge can be several calculations of flagged moves. A member of a merging room can cross unflagged: one who started across after the others had gone. So a feature never ends, carries or follows anything on this flag alone; whether a room ended, and where its people went, is `ended`, `into` and `moves`, as today. The flag is for a feature that wants to treat a merged member differently from a newcomer in what it shows them.

## 13. Open product questions, as they now stand

Each has a default that is built; none blocks the builder.

1. **One person alone is moved, never merged** (the lead's default, for the owner). "Alone" counts people, not open apps: a person whose roommates' phones are in pockets somewhere else is alone and is moved; a room absorbed where it stands is merged, sleepers included (changed by the second design check, 2026-11-14). A lone walker whose sleeping roommates are joined to the walker's group, each being alone within `REACH_LIMIT`, is merged with them, since the whole room then lands in the other room. Flipped by one condition: the two members in `mergingIds`.
2. **Who is renamed on a clash:** the crosser, on a clash with any name ever given in the older room (the lead's default, for Vrishin as spec 004's author). That set never shrinks, and now also takes the released names of every room the older room absorbs, so the longer a room lasts and the more it absorbs, the more often the people who join it are renamed.
3. **Name changes after a merge:** carried, the larger count, a forced rename free (the designer's default, for Vrishin). The other choice is a fresh three.
4. **A message typed for the old room as it merges is refused, as today** (the lead's default, for the owner). The person sees "Not sent" on the line in the kept conversation and types it again. Delivering it to the merged room instead is about 30 lines.
5. **A member of the older room who was not connected sees no line** (the lead's default, put to the owner by the lead). The cure is in section 10.
6. **An even split with halves of one** (a room of two whose members part, or two awake people among closed apps): not drawn, so unchanged (the designer's default, for the owner, from the rule in question 1: otherwise one person could carry a room into a crowd on a coin toss). One condition. **On phones this is narrow:** the halves are of counted members, so a draw needs two open apps on each side for the whole hold. Four friends who part two and two with one app open a side still both lose the room, as today. Counting members of any liveness for the "at least two" of each half, as question 1 now does, would cure it and is not in this change (the lead's default, put to the owner).
7. **A half whose other half is scattered** (four people: two stay together, two go separate ways): the room ends, as today (the designer's default, for the owner: the decision speaks of two halves). The other choice, that the half still together keeps the room, is one condition.
8. **The half that walks away can win the draw,** and then the room goes with it: into the room it walked into, if that one is older, or absorbing that room if not, while the half that stayed where it was starts fresh. That is what "chosen at random" gives under "a room follows its people". For the owner to know; no other default is offered.
9. **A sleeping old room can be picked up.** People who walk into it are merged into it, and if they walk on they are its only counted members and take its age with them. Accept until leaderboards are designed (the designer's default, for the owner).
10. **The rename sentence** in section 4 is the designer's wording. For the owner or the lead.

## 14. Unsure

- Nothing was run. The step's new rules were walked by hand through the cases of section 9 and no further.
- The hash behind the keeper: that each member is equally likely is tested, not proved. **The seed can probably be learnt** (the second design check, suspected, and it depends on the hash written): with 32 bits of state, someone running four browser tabs under ids they chose can record about 40 splits and search the seed offline. The gain is knowing their own score, enough to make an id that is the keeper of one room. Accepted for the hackathon (the lead, 2026-11-14); it goes under "Accepted for now" in spec 002.
- The keeper can change when someone stops or starts being counted during the hold; the split then takes another minute. Not judged worth curing.
- The name the log keeps is the one in the last room action it was given. A change of nickname whose push was lost, and which the phone learnt only from a reply, leaves it stale, and the next merge would then show the longer sentence wrongly. The second design check confirmed the path by reading and found it narrow: the push and the reply are sent in that order on one socket and both must be lost, with no other state pushed for that room before the merge. Accepted, with one line under "Accepted for now" in spec 002. The cure, if wanted, is a log action that stores only the nickname, about 8 lines. Not the cure: adding the nickname to the room effect's dependencies, since a room action for the same room marks refused lines as carried (`apps/mobile/src/lib/messageLog.ts`).
- The limit of 8 on `mergedFrom`.
- That a repeating random source can lay out the clash cases: read from `createRepeatingRandom` and the existing name cases, not tried.

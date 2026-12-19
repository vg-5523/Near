/**
 * What a user is told about the room they are in: the room state, sent as the
 * reply to a report and pushed as `room:state` when it changes
 * (`docs/specs/002-core-loop.md`, rules 3, 6g and 8 to 10).
 *
 * Another user appears here only as a member key, a nickname and whether they
 * are live. A user id never does: a member key's schema is a pattern a user id
 * made by the app does not match, so one passed where a member key belongs is
 * refused before it leaves the server.
 */

import { z } from "zod";
import { countCodePoints } from "../code-points.ts";
import { holdsUnshownCharacter } from "../shown-text.ts";
import { defineEvent, serverCounterIdSchema, timeMsSchema } from "./common.ts";
import { nearbySchema, type NearbyBand } from "./nearby.ts";
import { reachMSchema } from "./reach.ts";

/** The most code points a nickname has. */
export const MAX_NICKNAME_LENGTH = 40;

/**
 * A nickname: 1 to `MAX_NICKNAME_LENGTH` Unicode code points, not only
 * whitespace, with none of the characters `holdsUnshownCharacter` refuses.
 */
export const nicknameSchema = z.string().refine((nickname) => {
  const length = countCodePoints(nickname);
  return (
    length >= 1 &&
    length <= MAX_NICKNAME_LENGTH &&
    nickname.trim() !== "" &&
    !holdsUnshownCharacter(nickname)
  );
});

/** A member key: `m` and digits. The server gives one to each user id it sees, and other users see only this. */
export const memberKeySchema = z.string().regex(/^m[0-9]{1,15}$/u);

/** A room's id: the server's start time and a rising counter, `<startMs>-<counter>`. */
export const roomIdSchema = serverCounterIdSchema;

/** One member of a room, as the other members see them. */
export const memberSchema = z
  .object({
    memberKey: memberKeySchema,
    nickname: nicknameSchema,
    isLive: z.boolean(),
  })
  .readonly();

/** A member of a room, as the other members see them. */
export type RoomMember = z.output<typeof memberSchema>;

/**
 * A room's call sign, a listed word and a number, as "Kilo 7"
 * (`docs/specs/014-room-call-signs.md`): what its people call it, drawn by the
 * server when the room begins and the same for as long as it lasts.
 */
export const callSignSchema = z
  .string()
  .regex(/^[A-Z][A-Za-z-]{1,11} [1-9][0-9]{0,8}$/u);

/** A room: its id, its call sign, when it began in epoch milliseconds, and its members in member-key order. */
export const roomSchema = z
  .object({
    id: roomIdSchema,
    callSign: callSignSchema,
    beganAtMs: timeMsSchema,
    members: z.array(memberSchema).readonly(),
  })
  .readonly();

/** A room as its members see it. */
export type Room = z.output<typeof roomSchema>;

/**
 * Why a room state was sent (rule 8).
 *
 * `reply`: the answer to a report. `entered`: the user's room is a different
 * one than before, or they had none. `merged`: the user crossed into this room
 * by a merge, and keeps their conversation. `members`: the same room, with a
 * changed member list, liveness or nickname. `left`: the user now has no room.
 */
export const ROOM_STATE_REASONS = [
  "reply",
  "entered",
  "merged",
  "members",
  "left",
] as const;

/** One of `ROOM_STATE_REASONS`. */
export type RoomStateReason = (typeof ROOM_STATE_REASONS)[number];

/** The most rooms a room state names in `mergedFrom`: the newest. */
export const MAX_MERGED_FROM = 8;

/** A room whose members are crossing into the reader's room by a merge, and how many of them. */
export const joinedRoomSchema = z
  .object({ fromRoomId: roomIdSchema, count: z.number().int().min(1) })
  .readonly();

/** One room of a room state's `joined`. */
export type JoinedRoom = z.output<typeof joinedRoomSchema>;

/**
 * How often a member may ask for another nickname in their room: `allowed`
 * times in all, and `left` of those still to come.
 */
export const renamesSchema = z
  .object({
    left: z.number().int().min(0),
    allowed: z.number().int().min(0),
  })
  .readonly();

/** The nickname changes a member has in their room. */
export type Renames = z.output<typeof renamesSchema>;

/**
 * What a user is told about where they are.
 *
 * `you` is the member key of the user the state is sent to, in every room
 * state, with a room or with none: it is how the app tells its own messages
 * and its own name in the member list. `room` is `null` when the user has no
 * room. `arrived` and `left` list member keys, and `joined` the rooms whose
 * members crossed into this one by a merge at this calculation (rule 9); all
 * three are empty unless the reason is `members`. `reachM` is how far the room
 * reaches from the reader, by `reach.ts`; like `you` it is the reader's own.
 * So is `renames`, the nickname changes they have left in this room, `null`
 * with no room.
 *
 * `nearby` is roughly how many people are in the reader's part of town
 * (`nearby.ts`), `null` in a room. `silenced` lists the members the reader has
 * silenced, wherever those are now, in member keys and in the order they were
 * silenced (`silenced.ts`); it is never told to anyone else.
 *
 * `mergedFrom` is the reader's own too, in every state: the rooms they were
 * merged out of, oldest first, since they last entered a room any other way,
 * and empty with no room. The app's rule (rule 10): a room id other than the
 * one it holds continues the conversation exactly when the id it holds is in
 * `mergedFrom`.
 */
export const roomStateSchema = z
  .object({
    reason: z.enum(ROOM_STATE_REASONS),
    you: memberKeySchema,
    room: roomSchema.nullable(),
    reachM: reachMSchema,
    renames: renamesSchema.nullable(),
    arrived: z.array(memberKeySchema).readonly(),
    left: z.array(memberKeySchema).readonly(),
    joined: z.array(joinedRoomSchema).readonly(),
    mergedFrom: z.array(roomIdSchema).max(MAX_MERGED_FROM).readonly(),
    nearby: nearbySchema,
    silenced: z.array(memberKeySchema).readonly(),
  })
  .readonly();

/** A room state, as the app receives it. */
export type RoomState = z.output<typeof roomStateSchema>;

/**
 * A room state that tells no change of members: `arrived`, `left` and
 * `joined` empty, `mergedFrom` and `silenced` empty, and `renames` and
 * `nearby` null unless given. Every
 * room state is built through it, so a field added to a room state is added here once.
 */
export function roomStateOf(parts: {
  readonly reason: RoomStateReason;
  readonly you: string;
  readonly room: Room | null;
  readonly reachM: number | null;
  readonly renames?: Renames | null;
  readonly mergedFrom?: readonly string[];
  readonly nearby?: NearbyBand | null;
  readonly silenced?: readonly string[];
}): RoomState {
  return {
    reason: parts.reason,
    you: parts.you,
    room: parts.room,
    reachM: parts.reachM,
    renames: parts.renames ?? null,
    arrived: [],
    left: [],
    joined: [],
    mergedFrom: parts.mergedFrom ?? [],
    nearby: parts.nearby ?? null,
    silenced: parts.silenced ?? [],
  };
}

/** Sent to a connected user whose room, member list or members' liveness changed at a calculation, and to every connected member of a room when a member's nickname changes. */
export const roomStateEvent = defineEvent({
  name: "room:state",
  payload: roomStateSchema,
});

/**
 * Writes the gallery's fixtures, `apps/mobile/src/gallery/scenes.ts`, and
 * what the Lineage mockup drew for each scene,
 * `apps/mobile/src/gallery/sceneVectors.ts`, from the mockup's folder:
 * `node scripts/lineage-scenes.ts <mockup folder>`. With `--check` before the
 * folder it writes nothing, and fails when either committed file is not what
 * the folder gives now.
 *
 * A fixture is one scene of `shared/scenes.js` in the app's own shapes. The
 * translation is written here, field by field, in `fixtureOf` and the
 * functions it calls; each is headed by the row of the translation it
 * makes:
 *
 * | The mockup's scene | The app's shape |
 * |---|---|
 * | `roomState.roomsEndedInto` of 0 | `joined: []` |
 * | `roomsEndedInto` of 1, in `merged-in` | `joined` with one room: the id of the room of five, and `arrived`'s length as its count |
 * | Every room state | `mergedFrom: []`, except in `joined-older` and `joined-older-renamed`: the room before, with the reason `merged` in place of `entered` |
 * | `ui.mergeAfterKey` | A marker line in the log after that line: a room joined, with its count, in `merged-in`; joined an older room, renamed or not, in the other two |
 * | `seenNicknames`, a plain object | What `rememberNicknames` returns |
 * | `anotherName` | `canAsk`, `isAsking`, `result` |
 * | `connection`, a bare state | A snapshot: the state, and a last welcome at the scene's time; none (`null`) in a scene before the first connection |
 * | `droppedBefore` | The log's dropped count |
 * | A line of the reader's own not yet delivered, which names no room | The same line, sent to the log's room; refused in a scene with no room, and before a merge's marker |
 * | `ui.readingOlder` | Where the list stands |
 * | `isKeyboardOpen` | The frame 412 × 615 and a bottom inset of 0 |
 * | The figure numbers, the room's name, the room before and its names, the nearest area, the changes left | Kept apart, under `apart`, as what the app does not hold |
 * | `notHeldToday` | `apart.mockupNotes`, less the notes the app now holds (`NOTES_NOW_HELD`) |
 *
 * The scenes say which room is the room of five only from its own side: in
 * `merged-in` it is the room the arrivals came from, and the scenes that
 * joined an older room name it as the room before. So its id is read from
 * those scenes, and the arrivals are checked to be its members.
 *
 * Every room state written is parsed by the protocol's own schema and must
 * come back unchanged, and every delivered message by its event's schema; a
 * scene that fails either, or holds a field this script does not name, stops
 * the files being written, naming the scene.
 *
 * The vectors are read from the page the frame draws for the scene as it is,
 * with the script's default options, through the readers in
 * `lib/sceneReaders.ts`. Nothing here computes a head, a time or a tick.
 *
 * Both files' headers record the frame's data hash and the SHA-256 of the
 * direction's script and stylesheet: `--check` fails when any of them is not
 * what the folder holds now, even when every fixture still matches. It
 * refuses, and writes nothing, when a scene throws while drawing or the
 * scenes' own check refuses one.
 *
 * Extend: a new field of a scene is named in `SCENE_FIELDS` and given its
 * place in `fixtureOf`, held or under `apart`, and in the fixture's type.
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { format, resolveConfig } from "prettier";
import {
  COMMON_CODES,
  messageDelivered,
  messageSend,
  messageTokenSchema,
  nicknameAnother,
  roomStateSchema,
} from "@proximity/shared/protocol";
import { runTool, WORKTREE_ROOT } from "./lib/cli.ts";
import { ToolError } from "./lib/git.ts";
import {
  APPEARANCE,
  differences,
  headerLines,
  loadMockup,
  need,
  pixels,
  type Mockup,
  type MockupScene,
  type StandInElement,
} from "./lib/mockup.ts";
import {
  LINE_KINDS,
  LINE_STATES,
  readLineKind,
  readMembersCounts,
  readRows,
  readSendLook,
  readStripTone,
  SEND_LOOKS,
  STRIP_TONES,
} from "./lib/sceneReaders.ts";

/** The fixtures' module, relative to the worktree. */
const FIXTURES_OUTPUT = "apps/mobile/src/gallery/scenes.ts";

/** The vectors' module, relative to the worktree. */
const VECTORS_OUTPUT = "apps/mobile/src/gallery/sceneVectors.ts";

/** The screen the frame draws every scene on, in layout units, and its insets, as `shared/frame.js` sets them. */
const SCREEN = { width: 412, height: 915, topInset: 40, bottomInset: 24 };

/** How much of the screen the frame's keyboard takes when a scene has it open, as `shared/frame.js` sets it. */
const KEYBOARD_HEIGHT = 300;

/** The merge a scene shows: the reader's room was joined by another, or the reader's room joined an older one. */
const MERGES = ["joinedYours", "joinedOlder"] as const;

/** Every field of a mockup scene. One this script does not name stops it, so none is dropped unread. */
const SCENE_FIELDS = [
  "name",
  "about",
  "nowMs",
  "connection",
  "report",
  "roomState",
  "seenNicknames",
  "lines",
  "anotherName",
  "draft",
  "isKeyboardOpen",
  "namesBeyondTodaysLists",
  "notHeldToday",
  "ui",
  "merge",
  "droppedBefore",
  "previous",
  "nearest",
  "roomName",
  "cues",
] as const;

const CONNECTION_STATES = [
  "connected",
  "reconnecting",
  "offline",
  "replaced",
  "stopped",
] as const;

/** The position keeper's report kinds a scene may give; `refused` carries a code. */
const REPORT_KINDS = [
  "starting",
  "reported",
  "permissionRefused",
  "unavailable",
  "notDelivered",
  "refused",
  "notConfigured",
  "stopped",
] as const;

type Value = Record<string, unknown>;

/** One scene's fields, read and checked, and the scene's name for every failure. */
interface Reading {
  readonly scene: string;
  readonly at: (field: string) => string;
}

function readingOf(scene: string): Reading {
  return { scene, at: (field) => `${scene}: ${field}` };
}

function record(value: unknown, what: string): Value {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new ToolError(`${what} is not an object`);
  }
  // Checked just above.
  return value as Value;
}

/** `value` as a record holding exactly `fields`, so that a field added to the mockup is never dropped unread. */
function exactly(
  value: unknown,
  fields: readonly string[],
  what: string,
): Value {
  const found = record(value, what);
  const extra = Object.keys(found).filter((key) => !fields.includes(key));
  const missing = fields.filter((key) => !(key in found));
  if (extra.length > 0 || missing.length > 0) {
    throw new ToolError(
      `${what} has the fields ${extra.join(", ") || "none"} this script does not name, and lacks ${missing.join(", ") || "none"}`,
    );
  }
  return found;
}

function list(value: unknown, what: string): readonly unknown[] {
  if (!Array.isArray(value)) {
    throw new ToolError(`${what} is not a list`);
  }
  return value;
}

function text(value: unknown, what: string): string {
  if (typeof value !== "string") {
    throw new ToolError(`${what} is not a string`);
  }
  return value;
}

function textOrNull(value: unknown, what: string): string | null {
  return value === null ? null : text(value, what);
}

function wholeNumber(value: unknown, what: string): number {
  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw new ToolError(`${what} is not a whole number`);
  }
  return value;
}

function truth(value: unknown, what: string): boolean {
  if (typeof value !== "boolean") {
    throw new ToolError(`${what} is not true or false`);
  }
  return value;
}

/** `value` when it is one of `allowed`. */
function oneOf<T extends string>(
  value: unknown,
  allowed: readonly T[],
  what: string,
): T {
  const found = allowed.find((option) => option === value);
  if (found === undefined) {
    throw new ToolError(
      `${what} is ${JSON.stringify(value)}, none of ${allowed.join(", ")}`,
    );
  }
  return found;
}

/** `value` when it is null or one of `allowed`. */
function oneOfOrNull<T extends string>(
  value: unknown,
  allowed: readonly T[],
  what: string,
): T | null {
  return value === null ? null : oneOf(value, allowed, what);
}

/** The room state as the mockup gives it, read and checked; null when it gives none. */
interface MockupRoomState {
  readonly reason: string;
  readonly you: string;
  readonly room: Value | null;
  readonly roomId: string | null;
  readonly reachM: unknown;
  readonly arrived: readonly unknown[];
  readonly left: readonly unknown[];
  readonly roomsEndedInto: number;
}

function mockupRoomState(
  value: unknown,
  reading: Reading,
): MockupRoomState | null {
  if (value === null) {
    return null;
  }
  const state = exactly(
    value,
    ["reason", "you", "room", "arrived", "left", "roomsEndedInto", "reachM"],
    reading.at("roomState"),
  );
  const room =
    state["room"] === null ? null : record(state["room"], reading.at("room"));
  return {
    reason: text(state["reason"], reading.at("roomState.reason")),
    you: text(state["you"], reading.at("roomState.you")),
    room,
    roomId: room === null ? null : text(room["id"], reading.at("room.id")),
    reachM: state["reachM"],
    arrived: list(state["arrived"], reading.at("roomState.arrived")),
    left: list(state["left"], reading.at("roomState.left")),
    roomsEndedInto: wholeNumber(
      state["roomsEndedInto"],
      reading.at("roomState.roomsEndedInto"),
    ),
  };
}

/** The room before, as a scene gives it. */
interface Previous {
  readonly roomId: string;
  readonly readerNickname: string;
  readonly readerCue: number;
  readonly name: string | null;
}

function previousOf(value: unknown, reading: Reading): Previous | null {
  if (value === null) {
    return null;
  }
  const previous = exactly(
    value,
    ["roomId", "readerNickname", "readerCue", "name"],
    reading.at("previous"),
  );
  return {
    roomId: text(previous["roomId"], reading.at("previous.roomId")),
    readerNickname: text(
      previous["readerNickname"],
      reading.at("previous.readerNickname"),
    ),
    readerCue: wholeNumber(
      previous["readerCue"],
      reading.at("previous.readerCue"),
    ),
    name: textOrNull(previous["name"], reading.at("previous.name")),
  };
}

/** A scene's fields, each read and checked. */
interface Scene {
  readonly reading: Reading;
  readonly fields: Value;
  readonly roomState: MockupRoomState | null;
  readonly ui: Value;
  readonly merge: (typeof MERGES)[number] | null;
  readonly previous: Previous | null;
  readonly lines: readonly Value[];
}

function sceneOf(value: unknown, index: number): Scene {
  const name = text(
    record(value, `scene ${String(index + 1)}`)["name"],
    `scene ${String(index + 1)}'s name`,
  );
  const reading = readingOf(name);
  const fields = exactly(value, SCENE_FIELDS, reading.at("the scene"));
  return {
    reading,
    fields,
    roomState: mockupRoomState(fields["roomState"], reading),
    ui: exactly(
      fields["ui"],
      ["step", "open", "readingOlder", "nameJustChanged", "mergeAfterKey"],
      reading.at("ui"),
    ),
    merge: oneOfOrNull(fields["merge"], MERGES, reading.at("merge")),
    previous: previousOf(fields["previous"], reading),
    lines: list(fields["lines"], reading.at("lines")).map((line, i) =>
      record(line, reading.at(`line ${String(i)}`)),
    ),
  };
}

/** The key the mockup's model gives a line, which `ui.mergeAfterKey` names: a delivered message's id, an own line's token. */
function lineKey(line: Value, reading: Reading): string {
  if (line["kind"] === "delivered") {
    return text(
      record(line["message"], reading.at("a message"))["id"],
      reading.at("a message's id"),
    );
  }
  return text(line["token"], reading.at("an own line's token"));
}

/** The room of five: the room the scenes that joined an older room `roomId` name as the room before. */
function joiningRoomId(scenes: readonly Scene[], roomId: string): string {
  const ids = new Set(
    scenes
      .filter(
        (s) =>
          s.merge === "joinedOlder" &&
          s.roomState?.roomId === roomId &&
          s.previous !== null,
      )
      .map((s) => need(s.previous, "room before").roomId),
  );
  const [id] = ids;
  if (id === undefined || ids.size > 1) {
    throw new ToolError(
      `the scenes name ${String(ids.size)} rooms that joined ${roomId}, not one`,
    );
  }
  return id;
}

/** The member keys of the room `roomId`, as the scenes that joined from it show them: the reader and every sender of a line there. */
function membersOfRoom(
  scenes: readonly Scene[],
  roomId: string,
): ReadonlySet<string> {
  const keys = new Set<string>();
  for (const scene of scenes) {
    if (scene.previous?.roomId !== roomId || scene.roomState === null) {
      continue;
    }
    keys.add(scene.roomState.you);
    for (const line of scene.lines) {
      const message =
        line["kind"] === "delivered"
          ? record(line["message"], "message")
          : null;
      if (message !== null && message["roomId"] === roomId) {
        keys.add(text(message["memberKey"], "a message's member key"));
      }
    }
  }
  return keys;
}

/**
 * Row: `roomsEndedInto` of 0 is `joined: []`; of 1, in the scene whose room
 * another joined (`merged-in`), `joined` with one room, the room of five, and
 * `arrived`'s length as its count.
 */
function joinedOf(
  scene: Scene,
  state: MockupRoomState,
  scenes: readonly Scene[],
): readonly Value[] {
  if (state.roomsEndedInto === 0) {
    return [];
  }
  if (
    state.roomsEndedInto !== 1 ||
    scene.merge !== "joinedYours" ||
    state.roomId === null
  ) {
    throw new ToolError(
      scene.reading.at(
        `roomsEndedInto is ${String(state.roomsEndedInto)}, which has a translation only as 1 in a scene whose room another joined`,
      ),
    );
  }
  const fromRoomId = joiningRoomId(scenes, state.roomId);
  const theirs = membersOfRoom(scenes, fromRoomId);
  const strangers = state.arrived.filter(
    (key) => typeof key !== "string" || !theirs.has(key),
  );
  if (strangers.length > 0) {
    throw new ToolError(
      scene.reading.at(
        `arrived holds ${strangers.join(", ")}, who are not of ${fromRoomId}, the room that joined`,
      ),
    );
  }
  return [{ fromRoomId, count: state.arrived.length }];
}

/**
 * Row: every room state has `mergedFrom: []`, except where the reader's room
 * joined an older one (`joined-older`, `joined-older-renamed`): there it is
 * the room before, and the reason `entered` becomes `merged`.
 */
function lineageOf(
  scene: Scene,
  state: MockupRoomState,
): { readonly reason: string; readonly mergedFrom: readonly string[] } {
  if (scene.merge !== "joinedOlder") {
    return { reason: state.reason, mergedFrom: [] };
  }
  const previous = need(
    scene.previous,
    `room before in ${scene.reading.scene}`,
  );
  if (state.reason !== "entered") {
    throw new ToolError(
      scene.reading.at(
        `the reader's room joined an older one, and the reason is ${state.reason}, not entered`,
      ),
    );
  }
  return { reason: "merged", mergedFrom: [previous.roomId] };
}

/** The room with a call sign, which the mockup has none of, after its id. */
function withCallSign(room: Value): Value {
  const { id, ...rest } = room;
  return { id, callSign: "Kilo 7", ...rest };
}

/**
 * The room state in the app's shape, parsed by the protocol's schema.
 *
 * @throws ToolError naming the scene when the schema refuses it or changes it.
 */
function roomStateOf(scene: Scene, scenes: readonly Scene[]): Value | null {
  const state = scene.roomState;
  if (state === null) {
    return null;
  }
  const { reason, mergedFrom } = lineageOf(scene, state);
  const translated = {
    reason,
    you: state.you,
    room: state.room === null ? null : withCallSign(state.room),
    reachM: state.reachM,
    // The mockup has no count of name changes; one of three is used here.
    renames: state.room === null ? null : { left: 2, allowed: 3 },
    arrived: state.arrived,
    left: state.left,
    joined: joinedOf(scene, state, scenes),
    mergedFrom,
    // The mockup draws no room about and no silenced member; these are the plainest values.
    nearby: state.room === null ? "few" : null,
    silenced: [],
  };
  const parsed = roomStateSchema.safeParse(translated);
  if (!parsed.success) {
    throw new ToolError(
      scene.reading.at(
        `the room state fails the protocol's schema: ${parsed.error.message}`,
      ),
    );
  }
  if (JSON.stringify(parsed.data) !== JSON.stringify(translated)) {
    throw new ToolError(
      scene.reading.at("the protocol's schema changes the room state"),
    );
  }
  return translated;
}

const SEND_REFUSAL_CODES = [...messageSend.codes, ...COMMON_CODES];

/**
 * One line of the mockup as a line of the log: the same shapes, checked by
 * the protocol's schemas, a delivered message own exactly when its member key
 * is the reader's, and a line of the reader's own not yet delivered sent to
 * `roomId`, the log's room, since the mockup's own lines name no room. A
 * scene with no room holding such a line is refused: it was sent to no room
 * the scene names.
 */
function logEntryOf(
  line: Value,
  you: string | null,
  roomId: string | null,
  reading: Reading,
): Value {
  const kind = oneOf(
    line["kind"],
    ["delivered", "pending", "sent", "refused", "notDelivered"],
    reading.at("a line's kind"),
  );
  if (kind === "delivered") {
    const entry = exactly(
      line,
      ["kind", "isOwn", "message"],
      reading.at("a line"),
    );
    const parsed = messageDelivered.payload.safeParse(entry["message"]);
    if (!parsed.success) {
      throw new ToolError(
        reading.at(
          `a delivered message fails the protocol's schema: ${parsed.error.message}`,
        ),
      );
    }
    if (JSON.stringify(parsed.data) !== JSON.stringify(entry["message"])) {
      throw new ToolError(
        reading.at(
          `the protocol's schema changes delivered message ${parsed.data.id}`,
        ),
      );
    }
    const isOwn = truth(entry["isOwn"], reading.at("isOwn"));
    if (isOwn !== (parsed.data.memberKey === you)) {
      throw new ToolError(
        reading.at(`message ${parsed.data.id} is own, and not the reader's`),
      );
    }
    return { kind, message: entry["message"], isOwn };
  }
  const entry = exactly(
    line,
    kind === "refused"
      ? ["kind", "token", "text", "code"]
      : ["kind", "token", "text"],
    reading.at("an own line"),
  );
  const token = text(entry["token"], reading.at("an own line's token"));
  if (!messageTokenSchema.safeParse(token).success) {
    throw new ToolError(reading.at(`the token ${token} fails the schema`));
  }
  if (roomId === null) {
    throw new ToolError(
      reading.at(`the own line ${token} stands in a scene with no room`),
    );
  }
  const own = {
    kind,
    token,
    text: text(entry["text"], reading.at("an own line's text")),
    roomId,
  };
  return kind === "refused"
    ? {
        ...own,
        code: oneOf(entry["code"], SEND_REFUSAL_CODES, reading.at("a code")),
      }
    : own;
}

/**
 * Row: `ui.mergeAfterKey` is a marker line after that line, with the log's
 * own key: `joined:<the room that joined>` and its count where another room
 * joined the reader's, `merged:<the room entered>` where the reader's room
 * joined an older one, renamed when the reader's nickname is not the one
 * they had in the room before.
 */
function markerOf(
  scene: Scene,
  roomState: Value | null,
  readerNickname: string | null,
): Value {
  const state = record(roomState, scene.reading.at("room state of a merge"));
  if (scene.merge === "joinedYours") {
    const [joined] = list(state["joined"], "joined");
    const room = record(
      need(joined, `joined room in ${scene.reading.scene}`),
      "joined room",
    );
    return {
      kind: "marker",
      key: `joined:${text(room["fromRoomId"], "fromRoomId")}`,
      marker: { code: "roomJoined", count: room["count"] },
    };
  }
  const previous = need(
    scene.previous,
    `room before in ${scene.reading.scene}`,
  );
  const room = record(state["room"], scene.reading.at("room of a merge"));
  return {
    kind: "marker",
    key: `merged:${text(room["id"], "room id")}`,
    marker: {
      code: "joinedOlder",
      isRenamed: previous.readerNickname !== readerNickname,
    },
  };
}

/** The log's lines: the scene's lines, with a marker after `ui.mergeAfterKey` when the scene shows a merge. */
function entriesOf(
  scene: Scene,
  roomState: Value | null,
  readerNickname: string | null,
): readonly Value[] {
  const you = scene.roomState?.you ?? null;
  const roomId = scene.roomState?.roomId ?? null;
  const entries = scene.lines.map((line) =>
    logEntryOf(line, you, roomId, scene.reading),
  );
  const after = textOrNull(
    scene.ui["mergeAfterKey"],
    scene.reading.at("ui.mergeAfterKey"),
  );
  if ((after === null) !== (scene.merge === null)) {
    throw new ToolError(
      scene.reading.at("a merge and a place for its marker come together"),
    );
  }
  if (after === null) {
    checkPlainRooms(
      scene,
      entries,
      roomState === null
        ? []
        : list(roomState["mergedFrom"], "mergedFrom").map((id) =>
            text(id, "a room merged from"),
          ),
    );
    return entries;
  }
  const at = scene.lines.findIndex(
    (line) => lineKey(line, scene.reading) === after,
  );
  if (at < 0) {
    throw new ToolError(
      scene.reading.at(`ui.mergeAfterKey ${after} is no line's key`),
    );
  }
  // Such a line was sent to the room before the merge, which no own line names.
  if (entries.slice(0, at + 1).some((entry) => entry["kind"] !== "delivered")) {
    throw new ToolError(
      scene.reading.at("an own line not yet delivered stands before a merge"),
    );
  }
  const marker = markerOf(scene, roomState, readerNickname);
  const withMarker = [
    ...entries.slice(0, at + 1),
    marker,
    ...entries.slice(at + 1),
  ];
  checkLineRooms(scene, withMarker);
  return withMarker;
}

/**
 * The fewest members a room that joined the reader's must bring for the log
 * to mark it, as the log's own `MIN_JOINED_SHOWN` in
 * `apps/mobile/src/lib/messageLog.ts`: a scene whose marker the log would not
 * add is refused.
 */
const MIN_JOINED_SHOWN = 2;

/** The room id a delivered entry of the log carries, or null for another kind of entry. */
function roomIdOf(entry: Value): string | null {
  return entry["kind"] === "delivered"
    ? text(record(entry["message"], "message")["roomId"], "a message's room")
    : null;
}

/**
 * Checks the rooms of a merge's lines: every delivered message before its
 * marker carries the room before (the room the reader's room joined into
 * carries on its own id where another joined it), and every one after it the
 * room's own; and a joined room's marker counts enough members for the log
 * to add it.
 *
 * @throws ToolError naming the scene when a line or a marker does not.
 */
function checkLineRooms(scene: Scene, entries: readonly Value[]): void {
  const roomId = need(scene.roomState?.roomId, "room of a merge");
  const beforeId =
    scene.merge === "joinedOlder"
      ? need(scene.previous, "room before").roomId
      : roomId;
  let expected = beforeId;
  for (const entry of entries) {
    if (entry["kind"] === "marker") {
      const marker = record(entry["marker"], "marker");
      if (
        marker["code"] === "roomJoined" &&
        wholeNumber(marker["count"], "a marker's count") < MIN_JOINED_SHOWN
      ) {
        throw new ToolError(
          scene.reading.at(
            `the room that joined brings ${String(marker["count"])}, fewer than the log marks`,
          ),
        );
      }
      expected = roomId;
      continue;
    }
    const carried = roomIdOf(entry);
    if (carried !== null && carried !== expected) {
      throw new ToolError(
        scene.reading.at(
          `a message ${expected === roomId ? "after" : "before"} the marker carries the room ${carried}, not ${expected}`,
        ),
      );
    }
  }
}

/**
 * Checks that every delivered message of a scene with no merge marker
 * belongs to the room or to a room it was merged from, as the log keeps
 * none of another room.
 *
 * @throws ToolError naming the scene when one does not.
 */
function checkPlainRooms(
  scene: Scene,
  entries: readonly Value[],
  mergedFrom: readonly string[],
): void {
  const rooms = new Set([scene.roomState?.roomId ?? null, ...mergedFrom]);
  for (const entry of entries) {
    const carried = roomIdOf(entry);
    if (carried !== null && !rooms.has(carried)) {
      throw new ToolError(
        scene.reading.at(
          `a message carries the room ${carried}, which is not the reader's`,
        ),
      );
    }
  }
}

/**
 * Row: `seenNicknames`, a plain object, is what `rememberNicknames` returns:
 * nothing with no room; otherwise the room now, every id the conversation
 * has had (the room before too, where the reader's room joined an older
 * one), and the names by key.
 */
function seenOf(scene: Scene, room: Value | null): Value {
  const seen = record(
    scene.fields["seenNicknames"],
    scene.reading.at("seenNicknames"),
  );
  const byKey = new Map(
    Object.entries(seen).map(([key, name]) => [
      key,
      text(name, scene.reading.at(`the name seen for ${key}`)),
    ]),
  );
  if (room === null) {
    if (byKey.size > 0) {
      throw new ToolError(
        scene.reading.at("names are seen with no room, which the app forgets"),
      );
    }
    return { roomId: null, roomIds: new Set<string>(), byKey };
  }
  const roomId = text(room["id"], scene.reading.at("room.id"));
  for (const member of list(room["members"], "members")) {
    const { memberKey, nickname } = record(member, "member");
    if (typeof memberKey !== "string" || byKey.get(memberKey) !== nickname) {
      throw new ToolError(
        scene.reading.at(
          `the name seen for ${String(memberKey)} is not their name now`,
        ),
      );
    }
  }
  const before =
    scene.merge === "joinedOlder"
      ? [need(scene.previous, "room before").roomId]
      : [];
  return { roomId, roomIds: new Set([...before, roomId]), byKey };
}

const ANOTHER_RESULTS = [
  "notDelivered",
  ...nicknameAnother.codes,
  ...COMMON_CODES,
];

/**
 * Row: `anotherName` is `canAsk`, `isAsking` and `result`. Its changes left
 * are kept apart; "no more here" is the result `NO_MORE`, so a scene that
 * says one without the other stops the script.
 */
function anotherOf(scene: Scene): {
  readonly held: Value;
  readonly changesLeft: number | null;
} {
  const at = scene.reading.at;
  const another = exactly(
    scene.fields["anotherName"],
    ["mayPress", "asking", "noMoreHere", "lastOutcome", "changesLeft"],
    at("anotherName"),
  );
  const result = oneOfOrNull(
    another["lastOutcome"],
    ANOTHER_RESULTS,
    at("anotherName.lastOutcome"),
  );
  if (
    truth(another["noMoreHere"], at("noMoreHere")) !==
    (result === "NO_MORE")
  ) {
    throw new ToolError(at("noMoreHere and the result NO_MORE disagree"));
  }
  return {
    held: {
      canAsk: truth(another["mayPress"], at("mayPress")),
      isAsking: truth(another["asking"], at("asking")),
      result,
    },
    changesLeft:
      another["changesLeft"] === null
        ? null
        : wholeNumber(another["changesLeft"], at("changesLeft")),
  };
}

/**
 * Row: `connection`, a bare state, is a snapshot: the state, and a last
 * welcome at the scene's time, or none in a scene before the first
 * connection.
 *
 * A scene is before the first connection when it is not connected and has no
 * room state (`finding-position`): every other scene not connected has had a
 * room state, which comes only over a connection that was welcomed.
 */
function connectionOf(scene: Scene, nowMs: number): Value {
  const state = oneOf(
    scene.fields["connection"],
    CONNECTION_STATES,
    scene.reading.at("connection"),
  );
  const isBeforeFirst = state !== "connected" && scene.roomState === null;
  return {
    state,
    lastWelcome: isBeforeFirst
      ? null
      : { serverTimeMs: nowMs, receivedAtMs: nowMs },
  };
}

/** The report's status: the position keeper's own shape, which the scene already has. */
function reportOf(scene: Scene): Value {
  const report = record(scene.fields["report"], scene.reading.at("report"));
  const kind = oneOf(
    report["kind"],
    REPORT_KINDS,
    scene.reading.at("report.kind"),
  );
  if (kind === "refused") {
    exactly(report, ["kind", "code"], scene.reading.at("report"));
    return {
      kind,
      code: text(report["code"], scene.reading.at("report.code")),
    };
  }
  exactly(report, ["kind"], scene.reading.at("report"));
  return { kind };
}

/** Row: `ui.readingOlder` is where the list stands: at the newest, or reading older lines. */
function listPlaceOf(scene: Scene): Value {
  const older = scene.ui["readingOlder"];
  if (older === null) {
    return { kind: "newest" };
  }
  const at = scene.reading.at;
  const place = exactly(
    older,
    ["newBelow", "lastSeenKey", "firstKeyInView", "lastKeyInView"],
    at("ui.readingOlder"),
  );
  return {
    kind: "older",
    newBelow: wholeNumber(place["newBelow"], at("newBelow")),
    lastSeenKey: text(place["lastSeenKey"], at("lastSeenKey")),
    firstKeyInView: text(place["firstKeyInView"], at("firstKeyInView")),
    lastKeyInView: text(place["lastKeyInView"], at("lastKeyInView")),
  };
}

/** Row: `isKeyboardOpen` is the frame 412 × 615 with a bottom inset of 0; closed, the frame's whole screen and its insets. */
function frameOf(scene: Scene): Value {
  const isOpen = truth(
    scene.fields["isKeyboardOpen"],
    scene.reading.at("isKeyboardOpen"),
  );
  return {
    width: SCREEN.width,
    height: SCREEN.height - (isOpen ? KEYBOARD_HEIGHT : 0),
    topInset: SCREEN.topInset,
    bottomInset: isOpen ? 0 : SCREEN.bottomInset,
  };
}

/**
 * The mockup's notes of what the app did not hold that the app now holds, by
 * the note's name, each with what holds it. The fixtures leave them out of
 * `mockupNotes`, which keeps only what the app still does not hold. A name
 * here that no scene's notes carry stops the files being written, so the list
 * never outlives the mockup's notes.
 */
const NOTES_NOW_HELD: Readonly<Record<string, string>> = {
  retry:
    "the Try again key under a failed line of the reader's own (apps/mobile/src/lib/tryAgain.ts)",
  openSettings:
    "the settings key on the refused page, on a phone; the web build has none (apps/mobile/src/lib/openSettings.native.ts)",
};

/** The mockup's notes of `scene`, each read and checked, the app now holding them or not. */
function notesOf(scene: Scene): readonly {
  readonly name: string;
  readonly fact: string;
  readonly wouldTake: string;
}[] {
  const at = scene.reading.at;
  return list(scene.fields["notHeldToday"], at("notHeldToday")).map((item) => {
    const note = exactly(
      item,
      ["name", "fact", "wouldTake"],
      at("a note of notHeldToday"),
    );
    return {
      name: text(note["name"], at("a note's name")),
      fact: text(note["fact"], at("a note's fact")),
      wouldTake: text(note["wouldTake"], at("a note's wouldTake")),
    };
  });
}

/** Refuses a name of `NOTES_NOW_HELD` that no scene's notes carry. */
function checkNotesNowHeld(scenes: readonly Scene[]): void {
  const carried = new Set(
    scenes.flatMap((scene) => notesOf(scene).map((note) => note.name)),
  );
  const stale = Object.keys(NOTES_NOW_HELD).filter(
    (name) => !carried.has(name),
  );
  if (stale.length > 0) {
    throw new ToolError(
      `notes the app is said to hold now that no scene carries: ${stale.join(", ")}`,
    );
  }
}

/**
 * Row: the figure numbers, the room's name, the room before and its names,
 * the nearest area and the changes left are kept apart, as what the app does
 * not hold; with them the scene's other facts the app does not hold (the step
 * before the location question, a name just changed), the names the scene
 * lets past the server's word lists, and the mockup's own notes but those the
 * app now holds (`NOTES_NOW_HELD`).
 */
function apartOf(scene: Scene, changesLeft: number | null): Value {
  const at = scene.reading.at;
  const cues =
    scene.fields["cues"] === null
      ? null
      : Object.fromEntries(
          Object.entries(record(scene.fields["cues"], at("cues"))).map(
            ([key, cue]) => [key, wholeNumber(cue, at(`the cue of ${key}`))],
          ),
        );
  const nearest =
    scene.fields["nearest"] === null
      ? null
      : exactly(
          scene.fields["nearest"],
          ["areaKm", "isNextArea", "roomCount"],
          at("nearest"),
        );
  return {
    figureNumbers: cues,
    roomName: textOrNull(scene.fields["roomName"], at("roomName")),
    previous: scene.previous,
    nearest,
    changesLeft,
    isBeforeLocation:
      oneOfOrNull(scene.ui["step"], ["beforeLocation"], at("ui.step")) !== null,
    isNameJustChanged: truth(
      scene.ui["nameJustChanged"],
      at("ui.nameJustChanged"),
    ),
    namesBeyondTodaysLists: list(
      scene.fields["namesBeyondTodaysLists"],
      at("namesBeyondTodaysLists"),
    ).map((name) => text(name, at("a name beyond today's lists"))),
    mockupNotes: notesOf(scene).filter(
      (note) => !Object.hasOwn(NOTES_NOW_HELD, note.name),
    ),
  };
}

/** One scene as the gallery's fixture, in the app's shapes. */
function fixtureOf(scene: Scene, scenes: readonly Scene[]): Value {
  const at = scene.reading.at;
  const nowMs = wholeNumber(scene.fields["nowMs"], at("nowMs"));
  const roomState = roomStateOf(scene, scenes);
  const room = scene.roomState?.room ?? null;
  const you = scene.roomState?.you ?? null;
  const reader =
    room === null
      ? undefined
      : list(room["members"], "members")
          .map((m) => record(m, "member"))
          .find((m) => m["memberKey"] === you);
  const readerNickname =
    reader === undefined ? null : text(reader["nickname"], at("reader's name"));
  const another = anotherOf(scene);
  return {
    name: scene.reading.scene,
    about: text(scene.fields["about"], at("about")),
    nowMs,
    connection: connectionOf(scene, nowMs),
    report: reportOf(scene),
    roomState,
    // Row: `droppedBefore` is the log's dropped count.
    log: {
      roomId: scene.roomState?.roomId ?? null,
      you,
      entries: entriesOf(scene, roomState, readerNickname),
      droppedBefore: wholeNumber(
        scene.fields["droppedBefore"],
        at("droppedBefore"),
      ),
      mergedFrom: roomState === null ? [] : roomState["mergedFrom"],
      nickname: readerNickname,
    },
    seenNicknames: seenOf(scene, room),
    anotherName: another.held,
    draft: text(scene.fields["draft"], at("draft")),
    open: oneOfOrNull(scene.ui["open"], ["members", "name"], at("ui.open")),
    list: listPlaceOf(scene),
    frame: frameOf(scene),
    apart: apartOf(scene, another.changesLeft),
  };
}

/**
 * Checks the insets the page was drawn with against the fixture's frame,
 * since `SCREEN` and `KEYBOARD_HEIGHT` copy what `shared/frame.js` sets: the
 * top inset is the bar's top padding, or the whole of the bar with no room,
 * or the step before the location question's own top padding; the bottom
 * inset is the composer's bottom padding, or that step's.
 *
 * @throws ToolError naming the scene when either differs, or the page draws
 * neither a bar nor that step.
 */
function checkInsets(name: string, page: StandInElement, frame: Value): void {
  const bar = page.querySelector(".e-bar");
  const isIntro = page.classList.contains("e-intro");
  const top = isIntro
    ? pixels(page, "paddingTop")
    : bar === null
      ? null
      : bar.classList.contains("e-bar-none")
        ? pixels(bar, "height")
        : pixels(bar, "paddingTop");
  const composer = page.querySelector(".e-composer");
  const bottom = isIntro
    ? pixels(page, "paddingBottom")
    : composer === null
      ? null
      : pixels(composer, "paddingBottom");
  if (top !== frame["topInset"] || bottom !== frame["bottomInset"]) {
    throw new ToolError(
      `${name}: the page is drawn with the insets ${String(top)} and ${String(bottom)}, and the fixture's frame has ${String(frame["topInset"])} and ${String(frame["bottomInset"])}`,
    );
  }
}

/** What the script drew for one scene, read through the strict readers. */
function vectorsOf(mockup: Mockup, scene: MockupScene, fixture: Value): Value {
  const drawn = mockup.drawScene(scene);
  if (drawn.page === null) {
    throw new ToolError(`${scene.name} threw while drawing: ${drawn.error}`);
  }
  const page = drawn.page;
  const frame = record(fixture["frame"], "frame");
  const height = pixels(page, "height");
  if (height !== null && height !== frame["height"]) {
    throw new ToolError(
      `${scene.name}: the page is drawn ${String(height)} high, and the fixture's frame is ${String(frame["height"])}`,
    );
  }
  checkInsets(scene.name, page, frame);
  const model = mockup.modelOf(scene);
  const handed = list(model["messages"], `${scene.name}'s messages`).map(
    (m) => {
      const message = record(m, "a message of the model");
      return {
        key: text(message["key"], "a message's key"),
        text: text(message["text"], "a message's text"),
      };
    },
  );
  const markerKeys = list(record(fixture["log"], "log")["entries"], "entries")
    .map((entry) => record(entry, "entry"))
    .filter((entry) => entry["kind"] === "marker")
    .map((entry) => text(entry["key"], "a marker's key"));
  return {
    name: scene.name,
    rows: readRows(page, handed, markerKeys),
    strip: readStripTone(page),
    send: readSendLook(page),
    line: readLineKind(page),
    members: readMembersCounts(page),
  };
}

/** A value as TypeScript source: objects, arrays, sets and maps of strings, numbers, strings, booleans and null. */
function literal(value: unknown): string {
  if (value instanceof Set) {
    return `new Set<string>([${[...value].map(literal).join(", ")}])`;
  }
  if (value instanceof Map) {
    const pairs = [...value].map(([k, v]) => `[${literal(k)}, ${literal(v)}]`);
    return `new Map<string, string>([${pairs.join(", ")}])`;
  }
  if (Array.isArray(value)) {
    return `[${value.map(literal).join(", ")}]`;
  }
  if (typeof value === "object" && value !== null) {
    const fields = Object.entries(value).map(([k, v]) => {
      const key = /^[A-Za-z_$][\w$]*$/u.test(k) ? k : JSON.stringify(k);
      return `${key}: ${literal(v)}`;
    });
    return `{ ${fields.join(", ")} }`;
  }
  if (
    value === undefined ||
    (typeof value === "number" && !Number.isFinite(value))
  ) {
    throw new ToolError(
      `a fixture holds ${String(value)}, which has no source form`,
    );
  }
  return JSON.stringify(value);
}

/** The values of `values` as a TypeScript union of string literals. */
function union(values: readonly string[]): string {
  return values.map((value) => JSON.stringify(value)).join(" | ");
}

/** The header lines both modules share: what they were made from. */
function madeFrom(mockup: Mockup): readonly string[] {
  return [
    " * Made from:",
    ...headerLines({
      dataHash: mockup.dataHash,
      sceneCount: mockup.scenes.length,
      scriptSha256: mockup.scriptSha256,
      styleSha256: mockup.styleSha256,
    }),
  ];
}

const FIXTURE_TYPES = `
import type { RoomState } from "@proximity/shared/protocol";
import type { SeenNicknames } from "../lib/memberList";
import type { MessageLog } from "../lib/messageLog";
import type { AnotherResult } from "../lib/nicknameChoice";
import type { ReportStatus } from "../lib/positionKeeper";
import type { ConnectionSnapshot } from "../lib/socketClient";

/**
 * The log of a scene's room, as the log holds it, without the two token sets
 * it keeps for its own updates: its lines (a marker line among them where the
 * scene shows a merge), the reader, the room's lineage and how many lines
 * were dropped before the first.
 */
export type SceneLog = Omit<
  MessageLog,
  "ownTokens" | "carriedTokens" | "toldPolls"
>;

/** Asking for another nickname, as the page is handed it. */
export interface SceneAnotherName {
  readonly canAsk: boolean;
  /** A request for another nickname is on its way. */
  readonly isAsking: boolean;
  /** The last answer to show in this stay, or null. */
  readonly result: Exclude<AnotherResult, "changed"> | null;
}

/** Where the conversation's list stands: at the newest line, or reading older ones with newer lines below the view. */
export type SceneListPlace =
  | { readonly kind: "newest" }
  | {
      readonly kind: "older";
      /** How many lines lie below the last one seen. */
      readonly newBelow: number;
      /** The id of the last delivered message the reader saw at the newest. */
      readonly lastSeenKey: string;
      /** The key of the first and the last line in view: a message id, or an own line's token. */
      readonly firstKeyInView: string;
      readonly lastKeyInView: string;
    };

/** The screen a scene is drawn on, in layout units. */
export interface SceneFrame {
  readonly width: number;
  /** The height the page is given: the screen less the keyboard, when it is open. */
  readonly height: number;
  readonly topInset: number;
  readonly bottomInset: number;
}

/** The room before, as the scene gives it. */
export interface ScenePreviousRoom {
  readonly roomId: string;
  readonly readerNickname: string;
  /** The reader's figure number in the room before. */
  readonly readerCue: number;
  /** The room before's name; null when it had none. */
  readonly name: string | null;
}

/** What the scene draws that the app does not hold. */
export interface SceneApart {
  /** Each member's figure number, by member key; null with no room. */
  readonly figureNumbers: Readonly<Record<string, number>> | null;
  /** The room's name; null with no room. */
  readonly roomName: string | null;
  /** The room before and the reader's name in it; null when the scene has none. */
  readonly previous: ScenePreviousRoom | null;
  /** The nearest area with people; null when the scene shows none. */
  readonly nearest: {
    readonly areaKm: number;
    readonly isNextArea: boolean;
    readonly roomCount: number;
  } | null;
  /** How many changes of name the reader has left in the room; null with no room. */
  readonly changesLeft: number | null;
  /** The step before the system's location question. */
  readonly isBeforeLocation: boolean;
  /** The reader's name changed at this room state. */
  readonly isNameJustChanged: boolean;
  /** Nicknames the scene holds that the server's word lists do not make, kept to test the layout. */
  readonly namesBeyondTodaysLists: readonly string[];
  /** The mockup's own note of what it says the app does not hold today; not what this fixture leaves out, which holds some of them. */
  readonly mockupNotes: readonly {
    readonly name: string;
    readonly fact: string;
    readonly wouldTake: string;
  }[];
}

/** One scene of the mockup, in the app's own shapes, with what the app does not hold kept apart. */
export interface SceneFixture {
  /** The scene's name in the mockup. */
  readonly name: string;
  /** One sentence on what the scene shows. */
  readonly about: string;
  /** The scene's present, in epoch milliseconds. */
  readonly nowMs: number;
  readonly connection: ConnectionSnapshot;
  readonly report: ReportStatus;
  /** The newest room state; null before any. */
  readonly roomState: RoomState | null;
  readonly log: SceneLog;
  readonly seenNicknames: SeenNicknames;
  readonly anotherName: SceneAnotherName;
  /** What the reader has written and not sent. */
  readonly draft: string;
  /** The sheet open over the page, or null. */
  readonly open: "members" | "name" | null;
  readonly list: SceneListPlace;
  readonly frame: SceneFrame;
  readonly apart: SceneApart;
}
`;

/** The fixtures' module, before it is formatted. */
function fixturesModule(mockup: Mockup, fixtures: readonly Value[]): string {
  return [
    "/**",
    " * The Lineage mockup's scenes in the app's own shapes, for the",
    " * development gallery and its tests: a room state, a log, the names seen",
    " * and the rest the page is handed, each scene's room state checked by the",
    " * protocol's schema. What the mockup draws that the app does not hold is",
    " * kept apart, under `apart`.",
    " *",
    " * For the gallery and tests only: never import this from the app's own",
    " * screens. It is made-up data and large, and would ship to every phone.",
    " *",
    " * Generated by `scripts/lineage-scenes.ts` from the mockup's folder, which",
    " * holds the translation from the mockup's scenes. Do not edit it by hand:",
    " * run that script on the folder again. Run with `--check`, it says whether",
    " * this file is still what the folder gives.",
    " *",
    ...madeFrom(mockup),
    " */",
    FIXTURE_TYPES,
    "/** Every scene of the mockup, in its order. */",
    `export const SCENE_FIXTURES: readonly SceneFixture[] = ${literal(fixtures)};`,
    "",
  ].join("\n");
}

const VECTOR_TYPES = `
/** One row of a scene's conversation, as the mockup drew it. */
export type SceneRowVector =
  | {
      readonly kind: "message";
      /** The line's key: a delivered message's id, an own line's token. */
      readonly key: string;
      /** The row heads a run: it shows the sender. */
      readonly isHead: boolean;
      /** The row's head carries a time. */
      readonly hasTime: boolean;
      readonly isOwn: boolean;
      /** Drawn in the dense form of a room of more than 30. */
      readonly isDense: boolean;
      /** An own line's state, or null on a delivered message. */
      readonly state: ${union(LINE_STATES)} | null;
      /** Drawn as a line of the reader's room before it joined an older one. */
      readonly isBeforeJoin: boolean;
    }
  | {
      readonly kind: "silence";
      readonly ticks: number;
      readonly isBeforeJoin: boolean;
    }
  | {
      /** The moment of a merge that joins. */
      readonly kind: "join";
      /** The key of the marker line in the fixture's log. */
      readonly key: string;
    }
  | {
      /** Who came, who went, the reader moved here, the reader joined here, or no messages yet. */
      readonly kind: "arrived" | "left" | "moved" | "joined" | "none";
    };

/** What the mockup drew for one scene. */
export interface SceneVector {
  /** The scene's name, as in the fixtures. */
  readonly name: string;
  /** The conversation's rows in order; null when the page draws no conversation. The rows below the view, when reading older lines, are not drawn. */
  readonly rows: readonly SceneRowVector[] | null;
  /** The standing strip's tone, or null when none is drawn. */
  readonly strip: ${union(STRIP_TONES)} | null;
  /** Send's look, or null when no composer is drawn. */
  readonly send: ${union(SEND_LOOKS)} | null;
  /** The writing line's kind, or null when no composer is drawn. */
  readonly line: ${union(LINE_KINDS)} | null;
  /** The counts on the members key, or null when none is drawn. */
  readonly members: { readonly here: number; readonly away: number } | null;
}
`;

/** The vectors' module, before it is formatted. */
function vectorsModule(mockup: Mockup, vectors: readonly Value[]): string {
  return [
    "/**",
    " * What the Lineage mockup's own script draws for each of its scenes: the",
    " * conversation's rows in order by kind, which are heads and which carry a",
    " * time, each silence's ticks, the strip's tone, Send's look, the writing",
    " * line's kind and the counts on the members key. The page's model for each",
    " * fixture in `scenes.ts` is tested against them.",
    " *",
    " * For the gallery's tests only: never import this from the app's own",
    " * screens.",
    " *",
    " * Generated by `scripts/lineage-scenes.ts` from the mockup's folder. Do not",
    " * edit it by hand: run that script on the folder again. Run with `--check`,",
    " * it says whether this file is still what the folder gives.",
    " *",
    ...madeFrom(mockup),
    ` * Each scene drawn as it is, in ${APPEARANCE}, with the script's default options.`,
    " *",
    " * Not here: the piles, and anything measured.",
    " */",
    VECTOR_TYPES,
    "/** Every scene of the mockup, in its order, as drawn. */",
    `export const SCENE_VECTORS: readonly SceneVector[] = ${literal(vectors)};`,
    "",
  ].join("\n");
}

/** Formats `source` as the repository's formatter writes the file at `output`. */
async function formatted(output: string, source: string): Promise<string> {
  const path = join(WORKTREE_ROOT, output);
  const config = await resolveConfig(path);
  return format(source, { ...config, filepath: path });
}

/**
 * Loads the folder, refuses it when a scene throws or the scenes' check
 * refuses one, and makes both modules' formatted source.
 *
 * @throws ToolError when the folder is refused or a scene cannot be translated or read.
 */
async function makeModules(
  folder: string,
): Promise<ReadonlyMap<string, string>> {
  const mockup = loadMockup(folder);
  const thrown = mockup.scenes.flatMap((scene) => {
    const drawn = mockup.drawScene(scene);
    return drawn.error === null ? [] : [`${scene.name}: ${drawn.error}`];
  });
  if (thrown.length > 0) {
    throw new ToolError(
      `scenes threw while drawing:\n  ${thrown.join("\n  ")}`,
    );
  }
  if (mockup.checkProblems.length > 0) {
    throw new ToolError(
      `the scenes' own check refuses:\n  ${mockup.checkProblems.join("\n  ")}`,
    );
  }
  const scenes = mockup.scenes.map((scene, i) => sceneOf(scene, i));
  checkNotesNowHeld(scenes);
  const fixtures = scenes.map((scene) => fixtureOf(scene, scenes));
  const vectors = mockup.scenes.map((scene, i) =>
    vectorsOf(mockup, scene, need(fixtures[i], `fixture of ${scene.name}`)),
  );
  return new Map([
    [
      FIXTURES_OUTPUT,
      await formatted(FIXTURES_OUTPUT, fixturesModule(mockup, fixtures)),
    ],
    [
      VECTORS_OUTPUT,
      await formatted(VECTORS_OUTPUT, vectorsModule(mockup, vectors)),
    ],
  ]);
}

function readCommitted(path: string): string | null {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return null;
  }
}

void runTool("lineage-scenes", async () => {
  const args = process.argv.slice(2);
  const isCheck = args[0] === "--check";
  const [folder, ...extra] = isCheck ? args.slice(1) : args;
  if (folder === undefined || extra.length > 0) {
    throw new ToolError(
      "give the mockup's folder: node scripts/lineage-scenes.ts [--check] <folder>",
    );
  }
  const modules = await makeModules(folder);
  let isSame = true;
  for (const [output, fresh] of modules) {
    const path = join(WORKTREE_ROOT, output);
    if (!isCheck) {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, fresh);
      console.log(`${output}: written from ${folder}`);
      continue;
    }
    const found = differences(readCommitted(path), fresh);
    if (found.length === 0) {
      console.log(`${output} is what ${folder} gives`);
    } else {
      console.error(
        `${output} is not what ${folder} gives:\n  ${found.join("\n  ")}`,
      );
      isSame = false;
    }
  }
  return isSame;
});

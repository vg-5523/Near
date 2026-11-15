/**
 * Tests that the room page's model of each of the mockup's scenes is what the
 * mockup drew for it, by the scene vectors: the conversation's rows in order,
 * which head a run and which carry a time, each silence's ticks, the strip's
 * tone, Send's look, the writing line's kind and the counts on the members
 * key; and that the gallery loads every scene, refuses a fixture that fails
 * the protocol's schema, and draws a scene as the mockup has it with only the
 * figures and the room's name changed.
 *
 * Each scene is drawn as the gallery draws it held: from what the app holds,
 * through `sceneInputs`, with text shown as it is.
 *
 * What is left out of the comparison, each named with its reason in
 * `LEFT_OUT` and `isLeftOutRow`, is what the model has no form for yet, the
 * owner's answer where it differs from the drawing, and what no vector holds:
 * the piles, and anything a component measures. A difference between the
 * model and the mockup that is the model's to cure is held in `MISMATCHES`,
 * and its own test fails once the model agrees, so the entry goes with the
 * cure.
 */

import { describe, expect, it } from "vitest";
import { SHOW_EVERYTHING } from "../lib/cussFilter";
import { memberCue } from "../lib/memberCue";
import { roomPageModel, type RoomPageModel } from "../lib/roomPage";
import {
  asTheMockupHasIt,
  loadScenes,
  sceneInputs,
  sceneStart,
} from "./galleryScenes";
import { SCENE_FIXTURES, type SceneFixture } from "./scenes";
import {
  SCENE_VECTORS,
  type SceneRowVector,
  type SceneVector,
} from "./sceneVectors";

/** A row as the model draws it: a row the mockup can draw, or a not-heard stretch, which it never does. */
type DrawnRow = SceneRowVector | { readonly kind: "notHeard" };

/** What the model draws for a scene, in the vectors' shape. */
interface Drawn extends Omit<SceneVector, "rows"> {
  readonly rows: readonly DrawnRow[] | null;
}

/** A field of the vectors a scene is not compared on, and why. */
interface LeftOut {
  readonly scene: string;
  /** The whole scene, or the fields of it left out. */
  readonly what: "scene" | readonly ("send" | "line")[];
  readonly reason: string;
}

/** A row field on which the model differs from the mockup, in one row of one scene: the model's to cure. */
interface Mismatch {
  readonly scene: string;
  /** The row's key: a message's id. */
  readonly key: string;
  readonly field: "hasTime";
  readonly model: boolean;
  readonly mockup: boolean;
  readonly reason: string;
}

/** The scenes and fields left out of the comparison. */
const LEFT_OUT: readonly LeftOut[] = [
  {
    scene: "before-location",
    what: "scene",
    reason:
      "The first screen, before the location question, has no form in the model yet (`intro` is null), and the mockup draws no composer there.",
  },
  {
    scene: "reconnecting",
    what: ["send", "line"],
    reason:
      "By the owner's answer Send works and the writing line is whole for the first ten seconds of a drop; the mockup still draws Send off and the line dashed.",
  },
];

const DENSE_TIME =
  "In a room of more than 30 the mockup draws every row in the dense form, its name inline and no time; the model marks the first message's time as shown.";

/** Where the model differs from the mockup. */
const MISMATCHES: readonly Mismatch[] = [
  {
    scene: "two-hundred",
    key: "1794387600000-434",
    field: "hasTime",
    model: true,
    mockup: false,
    reason: DENSE_TIME,
  },
  {
    scene: "reading-older",
    key: "1794387600000-434",
    field: "hasTime",
    model: true,
    mockup: false,
    reason: DENSE_TIME,
  },
  {
    scene: "members-open",
    key: "1794387600000-434",
    field: "hasTime",
    model: true,
    mockup: false,
    reason: DENSE_TIME,
  },
];

/**
 * Whether a row the mockup drew is left out of the comparison: who came and
 * went, the reader moved or joined here. A change of room is told by a card
 * and quiet rows that have no form in the model yet (`quiet`, `card`).
 */
function isLeftOutRow(row: SceneRowVector): boolean {
  switch (row.kind) {
    case "arrived":
    case "left":
    case "moved":
    case "joined":
      return true;
    case "message":
    case "silence":
    case "join":
    case "none":
      return false;
  }
}

/**
 * A row as the vectors hold it, without whether it stands above a join: the
 * rows before a join are not marked in the model yet (`beforeJoin` is null),
 * so the comparison leaves the mark out on both sides.
 */
function withoutJoinMark(row: DrawnRow): DrawnRow {
  return row.kind === "message" || row.kind === "silence"
    ? { ...row, isBeforeJoin: false }
    : row;
}

/** Whether a row's mark above a join stands; it has no form yet, so it never does. */
function isMarked(beforeJoin: unknown): boolean {
  return beforeJoin !== null;
}

/** The model's conversation as rows: its rows, then the quiet to the present, then the sentence of a conversation with no message. */
function drawnRows(
  model: RoomPageModel,
  fixture: SceneFixture,
): readonly DrawnRow[] | null {
  const transcript = model.transcript;
  if (transcript === null) {
    return null;
  }
  let rows: DrawnRow[] = transcript.rows.map((row): DrawnRow => {
    switch (row.kind) {
      case "message":
        return {
          kind: "message",
          key: row.key,
          isHead: row.isHead,
          hasTime: row.isTimeShown,
          isOwn: row.isOwn,
          isDense: row.isDense,
          state: row.state,
          isBeforeJoin: isMarked(row.beforeJoin),
        };
      case "silence":
        return {
          kind: "silence",
          ticks: row.ticks,
          isBeforeJoin: isMarked(row.beforeJoin),
        };
      case "notHeard":
        return { kind: "notHeard" };
      case "marker":
        return { kind: "join", key: row.key };
    }
  });
  const place = fixture.list;
  if (place.kind === "older") {
    // The mockup draws nothing below the last line in view, the quiet to
    // the present included; the first slice's list always follows the newest.
    const last = rows.findIndex(
      (row) => row.kind === "message" && row.key === place.lastKeyInView,
    );
    expect(last).toBeGreaterThanOrEqual(0);
    rows = rows.slice(0, last + 1);
  } else if (transcript.tail !== null) {
    rows.push(
      transcript.tail.kind === "silence"
        ? { kind: "silence", ticks: transcript.tail.ticks, isBeforeJoin: false }
        : { kind: "notHeard" },
    );
  }
  if (transcript.emptySentence !== null) {
    rows.push({ kind: "none" });
  }
  return rows;
}

/** The fields of the scene `name` left out of the comparison. */
function fieldsLeftOut(name: string): readonly ("send" | "line")[] {
  const leftOut = LEFT_OUT.find((each) => each.scene === name);
  return leftOut === undefined || leftOut.what === "scene" ? [] : leftOut.what;
}

/** What `model` draws for `fixture`, in the vectors' shape, without what is left out. */
function drawnOf(model: RoomPageModel, fixture: SceneFixture): Drawn {
  const membersKey = model.bar?.membersKey ?? null;
  const fields = fieldsLeftOut(fixture.name);
  return {
    name: fixture.name,
    rows: drawnRows(model, fixture)?.map(withoutJoinMark) ?? null,
    strip: model.strip?.tone ?? null,
    send: fields.includes("send") ? null : model.composer.send,
    line: fields.includes("line") ? null : model.composer.line,
    members:
      membersKey === null
        ? null
        : { here: membersKey.hereCount, away: membersKey.awayCount ?? 0 },
  };
}

/** What the mockup drew for `vector`'s scene, without what is left out, and with the model's value where a mismatch is held. */
function expectedOf(vector: SceneVector): Drawn {
  const fields = fieldsLeftOut(vector.name);
  const mismatches = MISMATCHES.filter((each) => each.scene === vector.name);
  return {
    ...vector,
    rows:
      vector.rows
        ?.filter((row) => !isLeftOutRow(row))
        .map((row) => {
          const mismatch =
            row.kind === "message"
              ? mismatches.find((each) => each.key === row.key)
              : undefined;
          return withoutJoinMark(
            mismatch === undefined || row.kind !== "message"
              ? row
              : { ...row, [mismatch.field]: mismatch.model },
          );
        }) ?? null,
    send: fields.includes("send") ? null : vector.send,
    line: fields.includes("line") ? null : vector.line,
  };
}

/** The model of `fixture`, held, as the gallery first draws it. */
function heldModel(fixture: SceneFixture): RoomPageModel {
  return roomPageModel(
    sceneInputs(fixture, sceneStart(fixture, SHOW_EVERYTHING)),
  );
}

function vectorOf(name: string): SceneVector {
  const vector = SCENE_VECTORS.find((each) => each.name === name);
  if (vector === undefined) {
    throw new Error(`no vector for the scene ${name}`);
  }
  return vector;
}

function fixtureOf(name: string): SceneFixture {
  const fixture = SCENE_FIXTURES.find((each) => each.name === name);
  if (fixture === undefined) {
    throw new Error(`no fixture for the scene ${name}`);
  }
  return fixture;
}

const COMPARED = SCENE_FIXTURES.filter(
  (fixture) =>
    !LEFT_OUT.some(
      (each) => each.scene === fixture.name && each.what === "scene",
    ),
);

describe("the room page's model of each scene, against what the mockup drew", () => {
  it("has a vector for every fixture, in the same order", () => {
    expect(SCENE_VECTORS.map((vector) => vector.name)).toEqual(
      SCENE_FIXTURES.map((fixture) => fixture.name),
    );
    expect(SCENE_FIXTURES.length).toBeGreaterThan(0);
  });

  it("names only scenes there are among those left out and mismatched", () => {
    const names = SCENE_FIXTURES.map((fixture) => fixture.name);
    for (const each of [...LEFT_OUT, ...MISMATCHES]) {
      expect(names).toContain(each.scene);
    }
  });

  it.each(COMPARED.map((fixture) => fixture.name))("%s", (name) => {
    const fixture = fixtureOf(name);
    expect(drawnOf(heldModel(fixture), fixture)).toEqual(
      expectedOf(vectorOf(name)),
    );
  });

  it.each(MISMATCHES.map((each) => [each.scene, each.key, each]))(
    "still differs from the mockup in %s at %s",
    (_scene, _key, mismatch) => {
      const fixture = fixtureOf(mismatch.scene);
      const modelRow = drawnRows(heldModel(fixture), fixture)?.find(
        (row) => row.kind === "message" && row.key === mismatch.key,
      );
      const mockupRow = vectorOf(mismatch.scene).rows?.find(
        (row) => row.kind === "message" && row.key === mismatch.key,
      );
      expect(modelRow).toMatchObject({ [mismatch.field]: mismatch.model });
      expect(mockupRow).toMatchObject({ [mismatch.field]: mismatch.mockup });
    },
  );

  it("leaves the reconnecting scene's Send and line out only while they differ", () => {
    const fixture = fixtureOf("reconnecting");
    const model = heldModel(fixture);
    const vector = vectorOf("reconnecting");
    expect([model.composer.send, model.composer.line]).not.toEqual([
      vector.send,
      vector.line,
    ]);
  });
});

describe("the gallery's scenes", () => {
  it("load every fixture and refuse none", () => {
    const loaded = loadScenes(SCENE_FIXTURES);
    expect(loaded.refused).toEqual([]);
    expect(loaded.scenes.map((scene) => scene.fixture.name)).toEqual(
      SCENE_FIXTURES.map((fixture) => fixture.name),
    );
  });

  it("refuse a room state that fails the protocol's schema", () => {
    const good = fixtureOf("busy-twelve");
    const room = good.roomState?.room;
    if (good.roomState === null || room === undefined || room === null) {
      throw new Error("busy-twelve has a room");
    }
    const bad: SceneFixture = {
      ...good,
      roomState: {
        ...good.roomState,
        room: {
          ...room,
          members: [
            ...room.members,
            { memberKey: "x1", nickname: "Odd Key", isLive: true },
          ],
        },
      },
    };
    const loaded = loadScenes([bad]);
    expect(loaded.scenes).toEqual([]);
    expect(loaded.refused).toHaveLength(1);
    expect(loaded.refused[0]?.reason).toMatch(/room state fails/u);
  });

  it("refuse a delivered message that fails the protocol's schema", () => {
    const good = fixtureOf("busy-twelve");
    const bad: SceneFixture = {
      ...good,
      log: {
        ...good.log,
        entries: good.log.entries.map((entry) =>
          entry.kind === "delivered"
            ? { ...entry, message: { ...entry.message, sentAtMs: -1 } }
            : entry,
        ),
      },
    };
    const loaded = loadScenes([bad]);
    expect(loaded.scenes).toEqual([]);
    expect(loaded.refused[0]?.reason).toMatch(/delivered message .* fails/u);
  });

  it("refuse a frame that is none of the gallery's, and a name taken", () => {
    const good = fixtureOf("busy-twelve");
    const odd: SceneFixture = {
      ...good,
      name: "odd-frame",
      frame: { ...good.frame, width: 400 },
    };
    const loaded = loadScenes([good, good, odd]);
    expect(loaded.scenes.map((scene) => scene.fixture.name)).toEqual([
      "busy-twelve",
    ]);
    expect(loaded.refused.map((each) => each.name)).toEqual([
      "busy-twelve",
      "odd-frame",
    ]);
  });

  it("draw a scene held with the stand-in figures, and no room's name", () => {
    const fixture = fixtureOf("busy-twelve");
    const model = heldModel(fixture);
    const roomId = fixture.roomState?.room?.id ?? "";
    const you = fixture.roomState?.you ?? "";
    expect(model.bar?.roomName).toBeNull();
    expect(model.bar?.nameKey.figure).toBe(memberCue(roomId, you));
  });

  it("draw a scene as the mockup has it with its figure numbers and room name, and nothing else changed", () => {
    const fixture = fixtureOf("busy-twelve");
    const numbers = fixture.apart.figureNumbers ?? {};
    const you = fixture.roomState?.you ?? "";
    const held = heldModel(fixture);
    const mock = asTheMockupHasIt(held, fixture);
    expect(mock.bar?.roomName).toBe(fixture.apart.roomName);
    expect(mock.bar?.nameKey.figure).toBe(numbers[you]);
    expect(mock.name?.figure).toBe(numbers[you]);
    for (const member of mock.members?.members ?? []) {
      expect(member.figure).toBe(numbers[member.memberKey]);
    }
    const senders = new Map(
      fixture.log.entries.map((entry) => {
        switch (entry.kind) {
          case "delivered":
            return [
              entry.message.id,
              entry.isOwn ? you : entry.message.memberKey,
            ] as const;
          case "marker":
            return [entry.key, ""] as const;
          case "pending":
          case "sent":
          case "notDelivered":
          case "refused":
            return [entry.token, you] as const;
        }
      }),
    );
    const messageRows = (mock.transcript?.rows ?? []).filter(
      (row) => row.kind === "message",
    );
    expect(messageRows.length).toBeGreaterThan(0);
    for (const row of messageRows) {
      expect(row.figure).toBe(numbers[senders.get(row.key) ?? ""]);
    }
    // Every figure is the fixture's, so the members key's are among them.
    for (const figure of mock.bar?.membersKey.figures ?? []) {
      expect(Object.values(numbers)).toContain(figure);
    }
    const withoutFigures = (model: RoomPageModel) => ({
      ...model,
      bar: model.bar && {
        ...model.bar,
        roomName: null,
        nameKey: { ...model.bar.nameKey, figure: 0 },
        membersKey: { ...model.bar.membersKey, figures: [] },
      },
      members: model.members && {
        ...model.members,
        members: model.members.members.map((member) => ({
          ...member,
          figure: 0,
        })),
      },
      name: model.name && { ...model.name, figure: 0 },
      transcript: model.transcript && {
        ...model.transcript,
        rows: model.transcript.rows.map((row) =>
          row.kind === "message" ? { ...row, figure: 0 } : row,
        ),
      },
    });
    expect(withoutFigures(mock)).toEqual(withoutFigures(held));
  });

  it("draw a scene with no room the same held and as the mockup has it", () => {
    const fixture = fixtureOf("no-room");
    const held = heldModel(fixture);
    expect(asTheMockupHasIt(held, fixture)).toBe(held);
  });
});

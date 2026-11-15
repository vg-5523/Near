/**
 * Tests that the room page's model of each of the mockup's scenes is what the
 * mockup drew for it, by the scene vectors: the conversation's rows in order,
 * which head a run and which carry a time, each silence's ticks, the strip's
 * tone, Send's look, the writing line's kind and the counts on the members
 * key; and that the gallery loads every scene, refuses a fixture that fails
 * the protocol's schema, keeps its model's rows across keystrokes, and draws
 * a scene as the mockup has it with only the figures and the room's name
 * changed.
 *
 * Each scene is drawn from the inputs the gallery hands the model held, but
 * with text shown as it is, where the gallery draws held text through the
 * cuss filter: no vector holds a text.
 *
 * What is left out of the comparison is named with its reason: a whole scene
 * the model has no form for yet (`LEFT_OUT`); rows that tell a change of room
 * (`isLeftOutRow`) and the mark above a join (`withoutJoinMark`), each tied
 * by `hasForm` to the field of the model it waits on, so the day a task gives
 * that field a form this file stops compiling until the rule goes; and, where
 * the owner's answer differs from the drawing, the owner's values in place of
 * the drawing's (`OWNERS_ANSWERS`). No vector holds the piles or anything a
 * component measures. A difference that is the model's to cure is held in
 * `MISMATCHES`, and its own test fails once the model agrees, so the entry
 * goes with the cure.
 */

import { describe, expect, it } from "vitest";
import { SHOW_EVERYTHING } from "../lib/cussFilter";
import { memberCue } from "../lib/memberCue";
import { memberChips } from "../lib/memberList";
import {
  nextRoomPage,
  roomPageModel,
  type RoomPageModel,
  type TranscriptPart,
} from "../lib/roomPage";
import { canPressSend, chooseSend } from "../lib/sendChoice";
import { OFFLINE_AFTER_MS } from "../lib/socketClient";
import type { MessageRow, SilenceRow } from "../lib/transcriptRows";
import type { SceneData } from "./galleryControls";
import { loadScenes, sceneInputs, sceneStart } from "./galleryScenes";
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

/** A scene left out of the comparison, and why. */
interface LeftOut {
  readonly scene: string;
  readonly reason: string;
}

/** The owner's answer for a scene where it differs from the drawing: the values the model is held to in place of the drawing's. */
interface OwnersAnswer {
  readonly scene: string;
  readonly send: NonNullable<SceneVector["send"]>;
  readonly line: NonNullable<SceneVector["line"]>;
  readonly reason: string;
}

/** A row field on which the model differs from the mockup, in one row of one scene: the model's to cure. */
interface Mismatch {
  readonly scene: string;
  /** The row's key: a message's id. */
  readonly key: string;
  readonly field: "hasTime" | "isHead";
  readonly model: boolean;
  readonly mockup: boolean;
  readonly reason: string;
}

/** The scenes left out of the comparison: none. */
const LEFT_OUT: readonly LeftOut[] = [];

/** Where the owner's answer stands in place of the drawing. */
const OWNERS_ANSWERS: readonly OwnersAnswer[] = [
  {
    scene: "reconnecting",
    send: "quiet",
    line: "room",
    reason:
      "By the owner's answer Send works and the writing line is whole for the first ten seconds of a drop: with this scene's empty draft Send is quiet. The mockup draws Send off and the line dashed.",
  },
];

/** Where the model differs from the mockup: none known. */
const MISMATCHES: readonly Mismatch[] = [];

/**
 * Whether a field of the model that has no form yet stands: never. It is
 * typed `null`, so the day a task gives the field a form this call stops
 * compiling, and what the comparison leaves out while it waits must go.
 */
function hasForm(field: null): boolean {
  return Boolean(field);
}

/**
 * Whether a row the mockup drew is left out of the comparison: who came and
 * went, the reader moved or joined here, the rows that tell a change of room,
 * left out while the model's quiet rows have no form.
 */
function isLeftOutRow(
  row: SceneRowVector,
  transcript: TranscriptPart | null,
): boolean {
  switch (row.kind) {
    case "arrived":
    case "left":
    case "moved":
    case "joined":
      return transcript === null || !hasForm(transcript.quiet);
    case "message":
    case "silence":
    case "join":
    case "none":
      return false;
  }
}

/**
 * A row as the mockup drew it, without whether it stands above a join while
 * the model's mark for it, `beforeJoin`, has no form.
 */
function withoutJoinMark(
  row: SceneRowVector,
  beforeJoin: (MessageRow | SilenceRow)["beforeJoin"],
): SceneRowVector {
  return !hasForm(beforeJoin) &&
    (row.kind === "message" || row.kind === "silence")
    ? { ...row, isBeforeJoin: false }
    : row;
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
          isBeforeJoin: hasForm(row.beforeJoin),
        };
      case "silence":
        return {
          kind: "silence",
          ticks: row.ticks,
          isBeforeJoin: hasForm(row.beforeJoin),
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

/** What `model` draws for `fixture`, in the vectors' shape: under the first screen, which lies over the whole page, no composer shows. */
function drawnOf(model: RoomPageModel, fixture: SceneFixture): Drawn {
  const membersKey = model.bar?.membersKey ?? null;
  const isUnderIntro = model.intro !== null;
  return {
    name: fixture.name,
    rows: drawnRows(model, fixture),
    strip: model.strip?.tone ?? null,
    send: isUnderIntro ? null : model.composer.send,
    line: isUnderIntro ? null : model.composer.line,
    members:
      membersKey === null
        ? null
        : { here: membersKey.hereCount, away: membersKey.awayCount ?? 0 },
  };
}

/**
 * What the mockup drew for `vector`'s scene, without the rows left out while
 * `model`'s parts wait for a form, with the owner's values where they stand
 * in place of the drawing's, and with the model's value where a mismatch is
 * held.
 */
function expectedOf(vector: SceneVector, model: RoomPageModel): Drawn {
  const owners = OWNERS_ANSWERS.find((each) => each.scene === vector.name);
  const mismatches = MISMATCHES.filter((each) => each.scene === vector.name);
  return {
    ...vector,
    rows:
      vector.rows
        ?.filter((row) => !isLeftOutRow(row, model.transcript))
        .map((row) => {
          const mismatch =
            row.kind === "message"
              ? mismatches.find((each) => each.key === row.key)
              : undefined;
          return withoutJoinMark(
            mismatch === undefined || row.kind !== "message"
              ? row
              : { ...row, [mismatch.field]: mismatch.model },
            null,
          );
        }) ?? null,
    send: owners?.send ?? vector.send,
    line: owners?.line ?? vector.line,
  };
}

/** The model of `fixture` as the gallery first draws it, with text shown as it is. */
function modelOf(fixture: SceneFixture, data: SceneData): RoomPageModel {
  return roomPageModel(
    sceneInputs(fixture, sceneStart(fixture, SHOW_EVERYTHING), data),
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
  (fixture) => !LEFT_OUT.some((each) => each.scene === fixture.name),
);

describe("the room page's model of each scene, against what the mockup drew", () => {
  it("has a vector for every fixture, in the same order", () => {
    expect(SCENE_VECTORS.map((vector) => vector.name)).toEqual(
      SCENE_FIXTURES.map((fixture) => fixture.name),
    );
    expect(SCENE_FIXTURES.length).toBeGreaterThan(0);
  });

  it("stands the first screen in the scene before the location question, and in no other", () => {
    for (const data of ["held", "mock"] as const) {
      expect(
        SCENE_FIXTURES.filter(
          (fixture) => modelOf(fixture, data).intro !== null,
        ).map((fixture) => fixture.name),
      ).toEqual(["before-location"]);
    }
  });

  it("names only scenes there are among those left out, answered and mismatched", () => {
    const names = SCENE_FIXTURES.map((fixture) => fixture.name);
    for (const each of [...LEFT_OUT, ...OWNERS_ANSWERS, ...MISMATCHES]) {
      expect(names).toContain(each.scene);
    }
  });

  it.each(COMPARED.map((fixture) => fixture.name))("%s", (name) => {
    const fixture = fixtureOf(name);
    const model = modelOf(fixture, "held");
    expect(drawnOf(model, fixture)).toEqual(expectedOf(vectorOf(name), model));
  });

  for (const mismatch of MISMATCHES) {
    it(`still differs from the mockup in ${mismatch.scene} at ${mismatch.key}`, () => {
      const fixture = fixtureOf(mismatch.scene);
      const modelRow = drawnRows(modelOf(fixture, "held"), fixture)?.find(
        (row) => row.kind === "message" && row.key === mismatch.key,
      );
      const mockupRow = vectorOf(mismatch.scene).rows?.find(
        (row) => row.kind === "message" && row.key === mismatch.key,
      );
      expect(modelRow).toMatchObject({ [mismatch.field]: mismatch.model });
      expect(mockupRow).toMatchObject({ [mismatch.field]: mismatch.mockup });
    });
  }

  for (const answer of OWNERS_ANSWERS) {
    it(`holds ${answer.scene} to the owner's answer only while each field differs from the drawing`, () => {
      const vector = vectorOf(answer.scene);
      expect(answer.send).not.toBe(vector.send);
      expect(answer.line).not.toBe(vector.line);
    });
  }

  it("holds reconnecting's Send to what chooseSend gives for its draft", () => {
    const fixture = fixtureOf("reconnecting");
    const choice = chooseSend({
      text: fixture.draft,
      roomId: fixture.roomState?.room?.id ?? null,
      connectionState: fixture.connection.state,
    });
    expect(choice).toBe("empty");
    expect(canPressSend(choice)).toBe(false);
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

  it("give a scene whose connection is down a stretch still open, begun after its last line and before its present", () => {
    for (const name of ["reconnecting", "offline", "replaced"]) {
      const fixture = fixtureOf(name);
      const { listening } = sceneStart(fixture, SHOW_EVERYTHING);
      const lastAtMs = Math.max(
        ...fixture.log.entries.map((entry) =>
          entry.kind === "delivered" ? entry.message.sentAtMs : 0,
        ),
      );
      expect(listening.hasConnected).toBe(true);
      expect(listening.stretches).toHaveLength(1);
      const [stretch] = listening.stretches;
      expect(stretch?.toMs).toBeNull();
      expect(stretch?.fromMs).toBeGreaterThan(lastAtMs);
      expect(stretch?.fromMs).toBeLessThan(fixture.nowMs);
    }
    const reconnecting = fixtureOf("reconnecting");
    const [drop] = sceneStart(reconnecting, SHOW_EVERYTHING).listening
      .stretches;
    expect(reconnecting.nowMs - (drop?.fromMs ?? 0)).toBeLessThan(
      OFFLINE_AFTER_MS,
    );
    expect(
      sceneStart(fixtureOf("busy-twelve"), SHOW_EVERYTHING).listening,
    ).toEqual({ hasConnected: true, stretches: [] });
    expect(
      sceneStart(fixtureOf("finding-position"), SHOW_EVERYTHING).listening
        .hasConnected,
    ).toBe(false);
  });

  it("keep the model's rows when only the draft changes, as the page keeps them", () => {
    const fixture = fixtureOf("busy-twelve");
    // Rows made again are handed back as the same objects when equal, so
    // only the calls of the rule for text show whether they were made again.
    const asked = { count: 0 };
    const start = sceneStart(fixture, (text) => {
      asked.count += 1;
      return text;
    });
    const first = nextRoomPage(null, sceneInputs(fixture, start, "held"));
    const madeFirst = asked.count;
    expect(madeFirst).toBeGreaterThan(0);
    const typed = nextRoomPage(
      first,
      sceneInputs(fixture, { ...start, draft: "hello" }, "held"),
    );
    expect(asked.count).toBe(madeFirst);
    expect(typed.model.transcript?.rows).toBe(first.model.transcript?.rows);
    expect(typed.model.transcript).toBe(first.model.transcript);
    expect(typed.model.composer).not.toBe(first.model.composer);
  });

  it("draw a scene held with the stand-in figures, and no room's name", () => {
    const fixture = fixtureOf("busy-twelve");
    const model = modelOf(fixture, "held");
    const roomId = fixture.roomState?.room?.id ?? "";
    const you = fixture.roomState?.you ?? "";
    expect(model.bar?.roomName).toBeNull();
    expect(model.bar?.nameKey.figure).toBe(memberCue(roomId, you));
  });

  it("draw a scene as the mockup has it with its figure numbers and room name, and nothing else changed", () => {
    const fixture = fixtureOf("busy-twelve");
    const numbers = fixture.apart.figureNumbers ?? {};
    const room = fixture.roomState?.room ?? null;
    const you = fixture.roomState?.you ?? "";
    const held = modelOf(fixture, "held");
    const mock = modelOf(fixture, "mock");
    expect(mock.bar?.roomName).toBe(fixture.apart.roomName);
    expect(mock.bar?.nameKey.figure).toBe(numbers[you]);
    expect(mock.name?.figure).toBe(numbers[you]);
    for (const member of mock.members?.members ?? []) {
      expect(member.figure).toBe(numbers[member.memberKey]);
    }
    // The members key's figures, place by place: the others here, in the
    // room's order.
    const othersHere = (room === null ? [] : memberChips(room, you)).filter(
      (chip) => !chip.isReader && !chip.isAway,
    );
    const figures = mock.bar?.membersKey.figures ?? [];
    expect(figures.length).toBeGreaterThan(0);
    figures.forEach((figure, i) => {
      expect(figure).toBe(numbers[othersHere[i]?.memberKey ?? ""]);
    });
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
    expect(modelOf(fixture, "mock")).toEqual(modelOf(fixture, "held"));
  });
});

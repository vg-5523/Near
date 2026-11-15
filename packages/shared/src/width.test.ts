/**
 * Tests of rule C, `whoStays`, on one part of a room: the order people are
 * put out in, the taking back, the one left staying, the take width for the
 * held, and the second pass for open apps with its proviso.
 *
 * Every case runs in two worlds, at its own limit and margin and with every
 * distance a quarter longer. Places are metres east of the origin at the
 * first world's scale, built due east or west with `positionAt`, and stay at
 * least 1 m from every threshold. A part's members are everyone in the case,
 * by id; the room's counted members are its members not held with the app
 * open, or all not held when none is.
 */

import { describe, expect, it } from "vitest";
import type { EligibleUser } from "./eligibility.ts";
import { distanceBetweenUsers, pairDistances } from "./pair-distances.ts";
import { positionAt, type Position } from "./position.ts";
import { compareUserIds } from "./user-order.ts";
import { whoStays } from "./width.ts";

const ORIGIN: Position = { lat: 0, lng: 0 };
const SCALES = [1, 1.25] as const;

/** One member of a part, at `m` metres east (west when negative). */
interface Person {
  readonly id: string;
  readonly m: number;
  /** Metres beyond `m` that are not scaled with the world. */
  readonly unscaledM?: number;
  readonly isHeld?: boolean;
  readonly isOnWayOut?: boolean;
  readonly isAsleep?: boolean;
  readonly score?: number;
}

/** What `whoStays` gives, in ids. */
interface Stays {
  readonly kept: readonly string[];
  readonly leftAlone: string | null;
  readonly putOut: readonly string[];
  /** How many distances the table was asked for. */
  readonly asked: number;
}

/** Runs rule C over `people` as one part of one room, at `limitM` and `marginM`, every distance times `k`. */
function stays(
  people: readonly Person[],
  k: number,
  limits: { readonly limitM: number; readonly marginM: number } = {
    limitM: 1000,
    marginM: 100,
  },
): Stays {
  const ordered = [...people].sort((a, b) => compareUserIds(a.id, b.id));
  const users: EligibleUser[] = ordered.map((person) => {
    const metres = person.m * k + (person.unscaledM ?? 0);
    return {
      userId: person.id,
      position: positionAt(ORIGIN, Math.abs(metres), metres >= 0 ? 90 : 270),
    };
  });
  const indices = (keep: (person: Person) => boolean) =>
    new Set(ordered.flatMap((person, i) => (keep(person) ? [i] : [])));
  const held = indices((person) => person.isHeld === true);
  const live = indices((person) => person.isAsleep !== true);
  const notHeld = ordered.filter((person) => person.isHeld !== true);
  const liveNotHeld = notHeld.filter((person) => person.isAsleep !== true);
  const hasScores = ordered.some((person) => person.score !== undefined);
  const distances = pairDistances(users, distanceBetweenUsers);
  const ids = ordered.map((person) => person.id);
  const result = whoStays(
    {
      memberIndices: ordered.map((_, i) => i),
      heldIndices: held,
      onWayOutIndices: indices((person) => person.isOnWayOut === true),
      liveIndices: live,
      drawScores: hasScores
        ? new Map(
            ordered.flatMap((person, i) =>
              person.score === undefined ? [] : [[i, person.score] as const],
            ),
          )
        : null,
      roomCounted: liveNotHeld.length > 0 ? liveNotHeld.length : notHeld.length,
      roomHasLive: liveNotHeld.length > 0,
    },
    ids,
    {
      limitM: limits.limitM * k,
      takeWidthM: (limits.limitM - limits.marginM) * k,
    },
    distances,
  );
  const idOf = (index: number) => ids[index] ?? "?";
  return {
    kept: result.kept.map(idOf),
    leftAlone: result.leftAlone === null ? null : idOf(result.leftAlone),
    putOut: result.putOut.map(idOf),
    asked: distances.asked,
  };
}

/** Runs `body` in both worlds. */
function inBothWorlds(name: string, body: (k: number) => void): void {
  for (const k of SCALES) {
    it(`${name} (distances × ${String(k)})`, () => {
      body(k);
    });
  }
}

const sorted = (list: readonly string[]) => [...list].sort(compareUserIds);

/** `count` people from `fromM`, `stepM` apart, ids `<prefix>00` on, with `extra` on each. */
function row(
  prefix: string,
  count: number,
  fromM: number,
  stepM: number,
  extra: Partial<Person> = {},
): Person[] {
  return Array.from({ length: count }, (_, i) => ({
    ...extra,
    id: `${prefix}${String(i).padStart(2, "0")}`,
    m: fromM + i * stepM,
  }));
}

describe("whoStays: the order", () => {
  inBothWorlds("farthest before most conflicts", (k) => {
    const west = [
      { id: "w0", m: 0 },
      { id: "w2", m: 2 },
    ];
    const result = stays(
      [...west, ...row("t", 20, 960, 2), { id: "E", m: 1005 }],
      k,
    );
    expect(result.putOut).toStrictEqual(["w0", "w2"]);
  });

  inBothWorlds("the farther of one pair", (k) => {
    // Without the total, the draw would put out the other end.
    const five = [0, 4, 8, 12, 16].map((m, i) => ({
      id: i === 0 ? "a0" : `b${String(i)}`,
      m,
      score: i === 0 ? 9 : 1,
    }));
    const chain = row("c", 24, 40, 40, { score: 1 });
    expect(
      stays([...five, ...chain, { id: "zE", m: 1002, score: 0 }], k).putOut,
    ).toStrictEqual(["zE"]);
    const mirrored = [
      ...five.map((person) => ({ ...person, m: 1002 - person.m })),
      ...chain.map((person) => ({ ...person, m: 1002 - person.m })),
      { id: "zE", m: 0, score: 0 },
    ];
    expect(stays(mirrored, k).putOut).toStrictEqual(["zE"]);
  });

  inBothWorlds("picked first stays picked", (k) => {
    const people = [
      { id: "A", m: 0 },
      { id: "B", m: 1005, isHeld: true },
      { id: "m", m: 480 },
      { id: "n", m: 529 },
    ];
    expect(stays(people, k).putOut).toStrictEqual(["B"]);
  });

  inBothWorlds("whole metres, then the draw", (k) => {
    // B is 0.4 m from A at every scale, so every total is the same whole metre.
    const at = (scores: Readonly<Record<string, number>>): Person[] => [
      { id: "A", m: 0, score: scores["A"] ?? 0 },
      { id: "B", m: 0, unscaledM: 0.4, score: scores["B"] ?? 0 },
      { id: "C", m: 1050, score: scores["C"] ?? 0 },
      { id: "D", m: 1050, score: scores["D"] ?? 0 },
    ];
    expect(sorted(stays(at({ C: 9, A: 5 }), k).putOut)).toStrictEqual([
      "C",
      "D",
    ]);
    expect(sorted(stays(at({ A: 9, C: 5 }), k).putOut)).toStrictEqual([
      "A",
      "B",
    ]);
  });

  inBothWorlds("conflicts before the draw", (k) => {
    const people = [
      { id: "zX", m: 0, score: 1 },
      { id: "aY", m: 2000, score: 9 },
      { id: "A", m: 1001, score: 0 },
      { id: "B", m: 1001, score: 0 },
      { id: "C", m: 998, score: 0 },
    ];
    expect(stays(people, k).putOut[0]).toBe("zX");
  });

  inBothWorlds("on their way out goes first", (k) => {
    const people = [
      { id: "w0", m: 0 },
      { id: "w3", m: 3 },
      { id: "e126", m: 126, isOnWayOut: true },
      { id: "e129", m: 129, isOnWayOut: true },
      { id: "s132", m: 132, isOnWayOut: true, isAsleep: true },
    ];
    expect(
      sorted(stays(people, k, { limitM: 120, marginM: 15 }).putOut),
    ).toStrictEqual(["e126", "e129", "s132"]);
  });
});

describe("whoStays: the taking back and the one left", () => {
  inBothWorlds("taken back", (k) => {
    const people = [
      ...row("t", 10, 0, 0.3),
      { id: "e0", m: 1004.5 },
      { id: "e1", m: 1005 },
      { id: "e2", m: 1005.5 },
      { id: "X", m: -700 },
    ];
    const result = stays(people, k);
    expect(sorted(result.putOut)).toStrictEqual(["e0", "e1", "e2"]);
    expect(result.kept).toContain("X");
  });

  inBothWorlds("one left staying", (k) => {
    const result = stays(
      [
        { id: "a", m: 0, score: 9 },
        { id: "b", m: 1010, score: 1 },
      ],
      k,
    );
    expect(result).toMatchObject({ kept: [], leftAlone: "b", putOut: ["a"] });
  });

  inBothWorlds("held: cleared only within the take width", (k) => {
    const at = (bM: number) => [
      { id: "A", m: 0 },
      { id: "m", m: 480 },
      { id: "B", m: bM, isHeld: true },
    ];
    expect(stays(at(985), k)).toMatchObject({
      kept: ["A", "m"],
      putOut: ["B"],
    });
    expect(stays(at(899), k)).toMatchObject({
      kept: ["A", "B", "m"],
      putOut: [],
    });
  });
});

describe("whoStays: open apps", () => {
  /** A awake and ten asleep within 30 m of 0. */
  const westSide: Person[] = [
    { id: "A", m: 0 },
    ...Array.from({ length: 10 }, (_, i) => ({
      id: `s${String(i)}`,
      m: 3 * (i + 1),
      isAsleep: true,
    })),
  ];
  const westIds = westSide.map((person) => person.id);

  inBothWorlds("open apps keep the room", (k) => {
    const people = [
      ...westSide,
      { id: "E1", m: 1050 },
      { id: "E2", m: 1052 },
      { id: "E3", m: 1054 },
    ];
    expect(sorted(stays(people, k).putOut)).toStrictEqual(sorted(westIds));
  });

  inBothWorlds("not when it is half or fewer", (k) => {
    const twenty = [
      5,
      6,
      7,
      8,
      9,
      ...Array.from({ length: 15 }, (_, i) => 12 + 2 * i),
    ];
    const people = [
      { id: "F", m: 0 },
      ...twenty.map((m, i) => ({
        id: `p${String(i).padStart(2, "0")}`,
        m,
        isAsleep: true,
      })),
      { id: "L", m: -990 },
    ];
    expect(stays(people, k).putOut).toStrictEqual(["L"]);
  });

  inBothWorlds("the held are left out of it", (k) => {
    const people = [
      ...westSide,
      { id: "E1", m: 1050, isHeld: true },
      { id: "E2", m: 1052, isHeld: true },
      { id: "E3", m: 1054, isHeld: true },
      { id: "E4", m: 1052 },
    ];
    const result = stays(people, k);
    expect(sorted(result.putOut)).toStrictEqual(["E1", "E2", "E3", "E4"]);
    expect(result.kept).toStrictEqual(sorted(westIds));
  });

  inBothWorlds("three sides: the proviso", (k) => {
    const people = [
      { id: "X", m: 0 },
      { id: "Y1", m: 1050 },
      { id: "Y2", m: 1053, isAsleep: true },
      { id: "Z", m: 2100 },
    ];
    expect(sorted(stays(people, k).putOut)).toStrictEqual(["X", "Z"]);
  });
});

describe("whoStays: the work", () => {
  inBothWorlds("counted once", (k) => {
    const west = row("w", 100, 0, 0.3);
    const east = row("x", 100, 1050, 0.05);
    const result = stays([...west, ...east], k);
    expect(result.putOut).toHaveLength(100);
    expect(result.asked).toBeLessThanOrEqual(3 * 200 ** 2);
  });
});

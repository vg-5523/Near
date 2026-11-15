/**
 * Tests of calculation 2's room width limit: spec 001's cases 8 and 13 as the
 * limit changes them, and its width cases from 8a on.
 *
 * Every case runs in two worlds: at the starting values (link 50 m, reach,
 * limit 1,000 m, margin 100 m) and with every distance a quarter longer, so
 * that the limit and the margin are each tested at two values. A place on a
 * line is in metres east of the origin at the starting values, negative for
 * west, built due east or west with `positionAt`. Every fixture stays at least
 * 1 m from every threshold it is compared with. "Cold" means no rooms are
 * handed in; a room's rank is its place in the list of rooms handed in, the
 * oldest first. Expected values are worked by hand from the spec, never read
 * from the code under test.
 */

import { describe, expect, it } from "vitest";
import type { EligibleUser } from "./eligibility.ts";
import { farthestPair, partedPairs } from "./group-views.ts";
import {
  formGroups,
  formGroupsWith,
  type GroupParameters,
  type GroupsResult,
  type Member,
  type RoomsNow,
} from "./groups.ts";
import { distanceM, positionAt, type Position } from "./position.ts";
import { InvalidParameterError } from "./refusal.ts";

const ORIGIN: Position = { lat: 0, lng: 0 };
const NORTH = 0;
const EAST = 90;
const WEST = 270;

/** The two worlds every case runs in: the starting values, and every distance a quarter longer. */
const SCALES = [1, 1.25] as const;

/** One world: every distance of a case is multiplied by `k`. */
interface World {
  readonly k: number;
  /** The position `m` metres east of `from` (the origin when not given), or west when negative. */
  at(m: number, from?: Position): Position;
  /** The position `m` metres north of `from`, or south when negative. */
  north(from: Position, m: number): Position;
  /** The parameters, at the starting values unless `over` says otherwise, all scaled. */
  parameters(over?: {
    readonly limitM?: number;
    readonly marginM?: number;
    readonly reachM?: number;
  }): GroupParameters;
  /** A distance of the case, scaled. */
  m(metres: number): number;
}

function world(k: number): World {
  return {
    k,
    at: (m, from = ORIGIN) =>
      positionAt(from, Math.abs(m) * k, m >= 0 ? EAST : WEST),
    north: (from, m) => positionAt(from, Math.abs(m) * k, m >= 0 ? NORTH : 180),
    parameters: (over = {}) => ({
      minRoomSize: 2,
      linkDistanceM: 50 * k,
      reachLimitM: (over.reachM ?? 1000) * k,
      widenFactor: 2,
      roomWidthLimitM: (over.limitM ?? 1000) * k,
      roomWidthMarginM: (over.marginM ?? 100) * k,
    }),
    m: (metres) => metres * k,
  };
}

/** Runs `body` once in each world, naming the world in the test. */
function inBothWorlds(name: string, body: (w: World) => void): void {
  for (const k of SCALES) {
    it(`${name} (distances × ${String(k)})`, () => {
      body(world(k));
    });
  }
}

function user(userId: string, position: Position): EligibleUser {
  return { userId, position };
}

/** Users along a line due east from `startM`, `spacingM` apart, with ids `<prefix>00` on. */
function line(
  w: World,
  prefix: string,
  count: number,
  startM: number,
  spacingM: number,
  from: Position = ORIGIN,
): EligibleUser[] {
  return Array.from({ length: count }, (_, i) =>
    user(
      `${prefix}${String(i).padStart(2, "0")}`,
      w.at(startM + i * spacingM, from),
    ),
  );
}

const ids = (users: readonly EligibleUser[]): string[] =>
  users.map((each) => each.userId);

/** What a test hands in about the rooms: each room's members, the oldest first. */
interface RoomsSpec {
  readonly rooms: readonly (readonly string[])[];
  readonly held?: readonly string[];
  readonly onWayOut?: readonly string[];
  readonly asleep?: readonly string[];
  readonly scores?: Readonly<Record<string, number>>;
}

/** The rooms of `spec` over `users`: everyone live but the asleep, each room ranked by its place. */
function roomsNow(users: readonly EligibleUser[], spec: RoomsSpec): RoomsNow {
  const roomRankOf = new Map<string, number>();
  spec.rooms.forEach((members, rank) => {
    for (const userId of members) {
      roomRankOf.set(userId, rank);
    }
  });
  const held = spec.held ?? [];
  const asleep = new Set(spec.asleep ?? []);
  const rooms: RoomsNow = {
    roomRankOf,
    heldForWidthIds: new Set(held),
    heldIds: new Set([...held, ...(spec.onWayOut ?? [])]),
    liveIds: new Set(ids(users).filter((userId) => !asleep.has(userId))),
  };
  return spec.scores === undefined
    ? rooms
    : { ...rooms, drawScoreOf: new Map(Object.entries(spec.scores)) };
}

const founding = (userId: string): Member => ({
  userId,
  isFoundingMember: true,
  joinDistanceM: null,
});
const joined = (userId: string, joinDistanceM: number): Member => ({
  userId,
  isFoundingMember: false,
  joinDistanceM,
});

/** The members of the group holding `userId`, or null when they are in none. */
function groupOf(
  result: GroupsResult,
  userId: string,
): { formationDistanceM: number; members: readonly Member[] } | null {
  return (
    result.groups.find((group) =>
      group.members.some((member) => member.userId === userId),
    ) ?? null
  );
}

/** The ids of the group holding `userId`, by id, or an empty list. */
function idsWith(result: GroupsResult, userId: string): string[] {
  return (groupOf(result, userId)?.members ?? []).map(
    (member) => member.userId,
  );
}

/** Every group's ids, in the result's order. */
function allGroups(result: GroupsResult): string[][] {
  return result.groups.map((group) =>
    group.members.map((member) => member.userId),
  );
}

/** Every pair of `users` more than `widthM` apart, by our own measure. */
function widestM(users: readonly EligibleUser[]): number {
  return farthestPair(users)?.widthM ?? 0;
}

/** The users of a group of `result`, by id lookup in `users`. */
function usersOf(
  result: GroupsResult,
  index: number,
  users: readonly EligibleUser[],
): EligibleUser[] {
  const byId = new Map(users.map((each) => [each.userId, each]));
  return (result.groups[index]?.members ?? []).flatMap((member) => {
    const found = byId.get(member.userId);
    return found === undefined ? [] : [found];
  });
}

/** A line 1,200 m long, 40 m apart, 5 km north, under ids that sort after every other id here: cold, it is two groups, 0 to 880 and 920 to 1,200. */
function farLine(w: World): EligibleUser[] {
  return line(w, "zz", 31, 0, 40, w.north(ORIGIN, 5_000));
}

/** Asserts that the far line came out as its two groups. */
function expectFarLineGroups(w: World, result: GroupsResult): void {
  const lineIds = ids(farLine(w));
  expect(idsWith(result, "zz00")).toStrictEqual(lineIds.slice(0, 23));
  expect(idsWith(result, "zz30")).toStrictEqual(lineIds.slice(23));
}

describe("calculation 2: the room width limit, spec 001's changed cases", () => {
  inBothWorlds("spec 001 case 8: the last pass", (w) => {
    const result = formGroups(
      [user("a", w.at(0)), user("b", w.at(880))],
      w.parameters(),
    );
    expect(result).toStrictEqual({
      groups: [
        {
          formationDistanceM: w.m(1000),
          members: [founding("a"), founding("b")],
        },
      ],
      unplacedUserIds: [],
      outForWidthUserIds: [],
    });
  });

  inBothWorlds(
    "spec 001 case 8a: between the take width and the limit",
    (w) => {
      const users = [user("a", w.at(0)), user("b", w.at(950))];
      expect(formGroups(users, w.parameters())).toStrictEqual({
        groups: [],
        unplacedUserIds: ["a", "b"],
        outForWidthUserIds: [],
      });
      expect(formGroups(users, w.parameters({ marginM: 0 }))).toStrictEqual({
        groups: [
          {
            formationDistanceM: w.m(1000),
            members: [founding("a"), founding("b")],
          },
        ],
        unplacedUserIds: [],
        outForWidthUserIds: [],
      });
    },
  );

  /** Case 13's chain: 51 users 40 m apart, whose ids sort against the sweep (the westernmost has the highest). */
  function chain(w: World, from: Position = ORIGIN): EligibleUser[] {
    return Array.from({ length: 51 }, (_, i) =>
      user(`u${String(50 - i).padStart(3, "0")}`, w.at(40 * i, from)),
    );
  }

  /** The ids of chain members `from` to `to`, by place on the line, sorted by id. */
  function chainIds(from: number, to: number): string[] {
    return Array.from(
      { length: to - from + 1 },
      (_, i) => `u${String(50 - (from + i)).padStart(3, "0")}`,
    ).sort();
  }

  inBothWorlds("spec 001 case 13: chain", (w) => {
    const users = chain(w);
    expect(
      distanceM(users[0]?.position ?? ORIGIN, users[50]?.position ?? ORIGIN),
    ).toBeCloseTo(w.m(2000), 3);
    const result = formGroups(users, w.parameters());
    // Listed by lowest founding member: the eastern end holds the lowest ids.
    expect(allGroups(result)).toStrictEqual([
      chainIds(46, 50),
      chainIds(23, 45),
      chainIds(0, 22),
    ]);
    for (const group of result.groups) {
      expect(group.formationDistanceM).toBe(w.m(50));
      expect(group.members.every((member) => member.isFoundingMember)).toBe(
        true,
      );
    }
    expect(result.unplacedUserIds).toStrictEqual([]);

    const wideMargin = formGroups(users, w.parameters({ marginM: 300 }));
    expect(idsWith(wideMargin, "u050")).toStrictEqual(chainIds(0, 17));

    const wide = formGroups(
      users,
      w.parameters({ limitM: 2500, reachM: 2500 }),
    );
    expect(allGroups(wide)).toStrictEqual([chainIds(0, 50)]);
  });
});

describe("calculation 2: who a room takes", () => {
  inBothWorlds(
    "spec 001 case 20: a newcomer does not displace a far-out member",
    (w) => {
      const users = [
        user("pA", w.at(0)),
        user("pB", w.at(10)),
        user("pC", w.at(-700)),
        user("aD", w.at(390)),
      ];
      const rooms = roomsNow(users, { rooms: [["pA", "pB", "pC"]] });
      expect(formGroups(users, w.parameters(), rooms)).toStrictEqual({
        groups: [
          {
            formationDistanceM: w.m(50),
            members: [founding("pA"), founding("pB"), joined("pC", w.m(800))],
          },
        ],
        unplacedUserIds: ["aD"],
        outForWidthUserIds: [],
      });
      expect(
        formGroups(users, w.parameters({ limitM: 1300, reachM: 1300 }), rooms),
      ).toStrictEqual({
        groups: [
          {
            formationDistanceM: w.m(50),
            members: [
              joined("aD", w.m(400)),
              founding("pA"),
              founding("pB"),
              joined("pC", w.m(800)),
            ],
          },
        ],
        unplacedUserIds: [],
        outForWidthUserIds: [],
      });
    },
  );

  inBothWorlds("spec 001 case 21: a newcomer does not end a room", (w) => {
    const users = [
      user("C", w.at(0)),
      user("B", w.at(950)),
      user("A", w.at(1250)),
    ];
    const rooms = roomsNow(users, { rooms: [["B", "C"]] });
    expect(formGroups(users, w.parameters(), rooms)).toStrictEqual({
      groups: [
        {
          formationDistanceM: w.m(1000),
          members: [founding("B"), founding("C")],
        },
      ],
      unplacedUserIds: ["A"],
      outForWidthUserIds: [],
    });
    expect(formGroups(users, w.parameters())).toStrictEqual({
      groups: [
        {
          formationDistanceM: w.m(400),
          members: [founding("A"), founding("B")],
        },
      ],
      unplacedUserIds: ["C"],
      outForWidthUserIds: [],
    });
  });

  describe("spec 001 case 22: a crowd that grows on one side", () => {
    function crowd(w: World): EligibleUser[] {
      return [...line(w, "r", 8, 0, 40), user("rF", w.at(-600))];
    }
    const crowdIds = (w: World) => ids(crowd(w));

    inBothWorlds("(a) one arrives at the room's edge", (w) => {
      const users = [...crowd(w), user("n0", w.at(295))];
      const result = formGroups(
        users,
        w.parameters(),
        roomsNow(users, { rooms: [crowdIds(w)] }),
      );
      expect(allGroups(result)).toStrictEqual([[...crowdIds(w), "n0"].sort()]);
      expect(groupOf(result, "rF")?.members).toContainEqual(
        joined("rF", w.m(800)),
      );
      expect(result.outForWidthUserIds).toStrictEqual([]);
    });

    inBothWorlds("(b) two more arrive beyond the first", (w) => {
      const users = [
        ...crowd(w),
        user("n0", w.at(295)),
        user("n1", w.at(325)),
        user("n2", w.at(360)),
      ];
      const result = formGroups(
        users,
        w.parameters(),
        roomsNow(users, { rooms: [[...crowdIds(w), "n0"]] }),
      );
      expect(widestM(users)).toBeGreaterThan(w.m(901));
      expect(idsWith(result, "n1")).toStrictEqual(["n1", "n2"]);
      expect(idsWith(result, "r00")).toStrictEqual(
        [...crowdIds(w), "n0"].sort(),
      );
      expect(groupOf(result, "rF")?.members).toContainEqual(
        joined("rF", w.m(800)),
      );
    });

    inBothWorlds("(c) all three arrive at once", (w) => {
      const users = [
        ...crowd(w),
        user("n0", w.at(295)),
        user("n1", w.at(325)),
        user("n2", w.at(360)),
      ];
      const result = formGroups(
        users,
        w.parameters(),
        roomsNow(users, { rooms: [crowdIds(w)] }),
      );
      expect(idsWith(result, "n0")).toStrictEqual(["n0", "n1", "n2"]);
      expect(idsWith(result, "r00")).toStrictEqual([...crowdIds(w)].sort());
    });
  });

  inBothWorlds("spec 001 case 23: two who cannot both join", (w) => {
    const users = [
      user("F1", w.at(0)),
      user("F2", w.at(-40)),
      user("P", w.at(700)),
      user("Q", w.at(-500)),
    ];
    expect(formGroups(users, w.parameters())).toStrictEqual({
      groups: [
        {
          formationDistanceM: w.m(50),
          members: [founding("F1"), founding("F2"), joined("P", w.m(800))],
        },
      ],
      unplacedUserIds: ["Q"],
      outForWidthUserIds: [],
    });
    expect(
      formGroups(
        users,
        w.parameters(),
        roomsNow(users, { rooms: [["F1", "F2", "Q"]] }),
      ),
    ).toStrictEqual({
      groups: [
        {
          formationDistanceM: w.m(50),
          members: [founding("F1"), founding("F2"), joined("Q", w.m(800))],
        },
      ],
      unplacedUserIds: ["P"],
      outForWidthUserIds: [],
    });
  });

  inBothWorlds(
    "spec 001 case 23a: in a room before in none, in the joining step",
    (w) => {
      const users = [
        user("a0", w.at(0)),
        user("a1", w.at(10)),
        user("y", w.at(500)),
        user("n", w.at(-450)),
      ];
      const result = formGroups(
        users,
        w.parameters(),
        roomsNow(users, { rooms: [["a0", "a1"], ["y"]] }),
      );
      expect(result).toStrictEqual({
        groups: [
          {
            formationDistanceM: w.m(50),
            members: [founding("a0"), founding("a1"), joined("y", w.m(800))],
          },
        ],
        unplacedUserIds: ["n"],
        outForWidthUserIds: [],
      });
    },
  );

  inBothWorlds("spec 001 case 24: the next group", (w) => {
    const users = [
      user("U", w.at(0)),
      ...line(w, "L", 21, 300, 40),
      user("P1", w.at(-350)),
      user("P2", w.at(-360)),
    ];
    const result = formGroups(users, w.parameters());
    expect(groupOf(result, "U")).toStrictEqual({
      formationDistanceM: w.m(50),
      members: [founding("P1"), founding("P2"), joined("U", w.m(400))],
    });
    expect(idsWith(result, "L00")).toHaveLength(21);
    expect(result.unplacedUserIds).toStrictEqual([]);
  });
});

describe("calculation 2: a member alone of their room in another group", () => {
  /** Room 2, a line of 23 from `startM`, 40 m apart. */
  const room2 = (w: World, startM: number) => line(w, "L", 23, startM, 40);

  inBothWorlds(
    "spec 001 case 25: a member the widening search sent elsewhere",
    (w) => {
      const users = [
        user("p", w.at(0)),
        user("q", w.at(10)),
        user("r", w.at(700)),
        ...room2(w, 1000),
        user("n", w.at(-250)),
      ];
      const rooms = roomsNow(users, {
        rooms: [["p", "q", "r"], ids(room2(w, 1000))],
      });
      const result = formGroups(users, w.parameters(), rooms);
      expect(groupOf(result, "p")).toStrictEqual({
        formationDistanceM: w.m(50),
        members: [founding("p"), founding("q"), joined("r", w.m(800))],
      });
      expect(result.unplacedUserIds).toStrictEqual(["n"]);
      expect(result.outForWidthUserIds).toStrictEqual([]);
    },
  );

  inBothWorlds(
    "spec 001 case 25a: a member linked to a crowd that cannot take them",
    (w) => {
      const users = [
        user("p", w.at(0)),
        user("q", w.at(10)),
        user("r", w.at(955)),
        ...room2(w, 1000),
        user("n", w.at(-250)),
      ];
      const rooms = roomsNow(users, {
        rooms: [["p", "q", "r"], ids(room2(w, 1000))],
      });
      const result = formGroups(users, w.parameters(), rooms);
      expect(groupOf(result, "p")).toStrictEqual({
        formationDistanceM: w.m(50),
        members: [founding("p"), founding("q"), joined("r", w.m(1000))],
      });
      expect(result.unplacedUserIds).toStrictEqual(["n"]);
      expect(result.outForWidthUserIds).toStrictEqual([]);
    },
  );

  inBothWorlds("spec 001 case 25b: not counted back from too far", (w) => {
    const users = [
      user("p", w.at(0)),
      user("q", w.at(10)),
      user("r", w.at(1045)),
      ...room2(w, 1090),
    ];
    const rooms = roomsNow(users, {
      rooms: [["p", "q", "r"], ids(room2(w, 1090))],
    });
    const result = formGroups(users, w.parameters(), rooms);
    expect(result.outForWidthUserIds).toStrictEqual([]);
    expect(result.unplacedUserIds).toStrictEqual(["r"]);
    expect(idsWith(result, "p")).toStrictEqual(["p", "q"]);
  });

  inBothWorlds("spec 001 case 25c: the nearest placed room-mate", (w) => {
    const r = w.at(210);
    const users = [
      user("r", r),
      user("u", w.at(-290)),
      user("p", w.north(r, 950)),
      user("q", w.north(r, 960)),
      ...room2(w, 1000),
    ];
    const rooms = roomsNow(users, {
      rooms: [["r", "u", "p", "q"], ids(room2(w, 1000))],
    });
    const result = formGroups(users, w.parameters(), rooms);
    expect(groupOf(result, "p")).toStrictEqual({
      formationDistanceM: w.m(50),
      members: [founding("p"), founding("q"), joined("r", w.m(1000))],
    });
    expect(result.unplacedUserIds).toStrictEqual(["u"]);
    expect(result.outForWidthUserIds).toStrictEqual([]);
  });

  /** People with no room in a line running north from `from`, 40 m apart from 40 to 960 m: a crowd that cannot take whoever stands at `from`. */
  function crowdNorth(
    w: World,
    prefix: string,
    from: Position,
  ): EligibleUser[] {
    return Array.from({ length: 24 }, (_, i) =>
      user(
        `${prefix}${String(i).padStart(2, "0")}`,
        w.north(from, 40 * (i + 1)),
      ),
    );
  }

  inBothWorlds(
    "spec 001 case 25d: a chain of excepted members joins a part only within the limit of all of it",
    (w) => {
      // p and q stand together; fa, fb, fc and fd, all of their room, stand
      // along the line, each the only one of it in a crowd that cannot take
      // them, each nearest to the one before.
      const places: Record<string, number> = {
        fa: 900,
        fb: 1791,
        fc: 2683,
        fd: 3576,
      };
      const chain = Object.entries(places).map(([userId, m]) =>
        user(userId, w.at(m)),
      );
      const users = [
        user("p", w.at(0)),
        user("q", w.at(10)),
        ...chain,
        ...chain.flatMap((each, i) =>
          crowdNorth(w, `z${String(i)}`, each.position),
        ),
      ];
      const result = formGroups(
        users,
        w.parameters(),
        roomsNow(users, { rooms: [["p", "q", ...ids(chain)]] }),
      );
      expect(result.outForWidthUserIds).toStrictEqual(["fd"]);
      expect(groupOf(result, "p")).toStrictEqual({
        formationDistanceM: w.m(50),
        members: [joined("fa", w.m(1000)), founding("p"), founding("q")],
      });
      expect(idsWith(result, "fb")).toStrictEqual(["fb", "fc"]);
    },
  );

  inBothWorlds(
    "spec 001 case 25e: two excepted room-mates are one part",
    (w) => {
      // e1 and e2, the only two of their room, 950 m apart, each linked into
      // a crowd that runs 960 m away from them along a line 30 m north.
      const crowdA = Array.from({ length: 25 }, (_, i) =>
        user(`a${String(i).padStart(2, "0")}`, w.north(w.at(-40 * i), 30)),
      );
      const crowdB = Array.from({ length: 25 }, (_, i) =>
        user(`b${String(i).padStart(2, "0")}`, w.north(w.at(950 + 40 * i), 30)),
      );
      const users = [
        user("e1", w.at(0)),
        user("e2", w.at(950)),
        ...crowdA,
        ...crowdB,
      ];
      const result = formGroups(
        users,
        w.parameters(),
        roomsNow(users, { rooms: [["e1", "e2"]] }),
      );
      expect(groupOf(result, "e1")).toStrictEqual({
        formationDistanceM: w.m(1000),
        members: [founding("e1"), founding("e2")],
      });
      expect(result.outForWidthUserIds).toStrictEqual([]);
    },
  );

  inBothWorlds(
    "spec 001 case 26: a member among another room's people is moved",
    (w) => {
      const roomX = [
        user("x1", w.at(0)),
        user("x2", w.at(10)),
        user("x3", w.at(20)),
      ];
      const roomY = line(w, "y", 5, 840, 40);
      const x4 = user("x4", w.at(980));
      const users = [...roomX, ...roomY, x4, ...farLine(w)];
      const result = formGroups(
        users,
        w.parameters(),
        roomsNow(users, { rooms: [[...ids(roomX), "x4"], ids(roomY)] }),
      );
      expect(idsWith(result, "x1")).toStrictEqual(["x1", "x2", "x3"]);
      expect(groupOf(result, "x4")?.members).toStrictEqual(
        [...ids(roomY), "x4"].sort().map(founding),
      );
      expectFarLineGroups(w, result);

      const x5 = user("x5", w.at(940));
      const withX5 = [...users, x5];
      const both = formGroups(
        withX5,
        w.parameters(),
        roomsNow(withX5, {
          rooms: [[...ids(roomX), "x4", "x5"], ids(roomY)],
        }),
      );
      expect(groupOf(both, "x4")?.members).toStrictEqual(
        [...ids(roomY), "x4", "x5"].sort().map(founding),
      );
      expect(idsWith(both, "x1")).toStrictEqual(["x1", "x2", "x3"]);
    },
  );

  inBothWorlds(
    "spec 001 case 26a: the same inside a room wider than the take width",
    (w) => {
      const roomX = [
        user("x1", w.at(1000)),
        user("x2", w.at(1010)),
        user("x3", w.at(1020)),
      ];
      const roomY = line(w, "y", 25, 1500, 40);
      const users = [...roomX, ...roomY, user("x4", w.at(1990))];
      const result = formGroups(
        users,
        w.parameters(),
        roomsNow(users, { rooms: [[...ids(roomX), "x4"], ids(roomY)] }),
      );
      expect(widestM(roomY)).toBeGreaterThan(w.m(901));
      expect(groupOf(result, "x4")?.members).toStrictEqual(
        [...ids(roomY), "x4"].sort().map(founding),
      );
      expect(idsWith(result, "x1")).toStrictEqual(["x1", "x2", "x3"]);
    },
  );
});

describe("calculation 2: rooms that meet", () => {
  inBothWorlds(
    "spec 001 case 27: rooms too wide together stay two, and the person between is named",
    (w) => {
      const room1 = line(w, "a", 15, 0, 40);
      const room2 = line(w, "b", 15, 600, 40);
      const users = [...room1, ...room2, user("V", w.at(580))];
      const older1 = formGroups(
        users,
        w.parameters(),
        roomsNow(users, { rooms: [ids(room1), ids(room2)] }),
      );
      expect(allGroups(older1)).toStrictEqual([
        ["V", ...ids(room1)],
        ids(room2),
      ]);
      const older2 = formGroups(
        users,
        w.parameters(),
        roomsNow(users, { rooms: [ids(room2), ids(room1)] }),
      );
      expect(allGroups(older2)).toStrictEqual([
        ["V", ...ids(room2)],
        ids(room1),
      ]);
    },
  );

  inBothWorlds("spec 001 case 27a: three rooms meet, the oldest first", (w) => {
    const x = line(w, "x", 8, 0, 40);
    const y = line(w, "y", 8, 320, 40);
    const z = line(w, "z", 8, 640, 40);
    const users = [...x, ...y, ...z];
    expect(widestM(users)).toBeGreaterThan(w.m(901));
    const oldestX = formGroups(
      users,
      w.parameters(),
      roomsNow(users, { rooms: [ids(x), ids(y), ids(z)] }),
    );
    expect(allGroups(oldestX)).toStrictEqual([[...ids(x), ...ids(y)], ids(z)]);
    const oldestZ = formGroups(
      users,
      w.parameters(),
      roomsNow(users, { rooms: [ids(z), ids(y), ids(x)] }),
    );
    expect(allGroups(oldestZ)).toStrictEqual([ids(x), [...ids(y), ...ids(z)]]);
  });

  inBothWorlds("spec 001 case 28: rooms that fit become one", (w) => {
    const one = line(w, "a", 6, 0, 40);
    const two = line(w, "b", 6, 240, 40);
    const users = [...one, ...two];
    const rooms = roomsNow(users, { rooms: [ids(one), ids(two)] });
    expect(allGroups(formGroups(users, w.parameters(), rooms))).toStrictEqual([
      [...ids(one), ...ids(two)],
    ]);
    expect(
      allGroups(formGroups(users, w.parameters({ marginM: 600 }), rooms)),
    ).toStrictEqual([ids(one), ids(two)]);
  });

  inBothWorlds(
    "spec 001 case 29: a room past the take width takes nobody",
    (w) => {
      const room = line(w, "r", 23, 0, 40);
      const one = [...room, user("n1", w.at(-40))];
      const result = formGroups(
        one,
        w.parameters(),
        roomsNow(one, { rooms: [ids(room)] }),
      );
      expect(allGroups(result)).toStrictEqual([ids(room)]);
      expect(result.unplacedUserIds).toStrictEqual(["n1"]);
      const two = [...one, user("n2", w.at(-80))];
      expect(
        allGroups(
          formGroups(
            two,
            w.parameters(),
            roomsNow(two, { rooms: [ids(room)] }),
          ),
        ),
      ).toStrictEqual([["n1", "n2"], ids(room)]);
    },
  );

  inBothWorlds(
    "spec 001 case 29a: the last to cross is asked before a newcomer",
    (w) => {
      const room = [
        ...line(w, "r", 22, 0, 40),
        user("r87", w.at(870)),
        user("r88", w.at(880)),
      ];
      const users = [...room, user("y3", w.at(899)), user("n", w.at(-5))];
      const result = formGroups(
        users,
        w.parameters(),
        roomsNow(users, { rooms: [ids(room), ["y3"]] }),
      );
      expect(allGroups(result)).toStrictEqual([[...ids(room), "y3"]]);
      expect(result.unplacedUserIds).toStrictEqual(["n"]);
    },
  );

  inBothWorlds(
    "spec 001 case 29b: in a room before in none, between two who are not kept",
    (w) => {
      const users = [
        user("x", w.at(0)),
        user("r", w.at(700)),
        user("s", w.north(w.at(700), 5_000)),
        user("n", w.at(-700)),
      ];
      // The free run is one group at 800, 1,400 m wide.
      expect(
        widestM(users.filter((each) => each.userId !== "s")),
      ).toBeGreaterThan(w.m(1399));
      const result = formGroups(
        users,
        w.parameters(),
        roomsNow(users, { rooms: [["r", "s"]] }),
      );
      expect(result).toStrictEqual({
        groups: [
          {
            formationDistanceM: w.m(800),
            members: [founding("r"), founding("x")],
          },
        ],
        unplacedUserIds: ["n", "s"],
        outForWidthUserIds: [],
      });
    },
  );
});

describe("calculation 2: who is put out", () => {
  inBothWorlds(
    "spec 001 case 30: the farthest out leaves, though still linked",
    (w) => {
      const room = [...line(w, "u", 49, 0, 20), user("zE", w.at(1005))];
      const result = formGroups(
        room,
        w.parameters(),
        roomsNow(room, {
          rooms: [ids(room)],
          scores: { u00: 2, zE: 1 },
        }),
      );
      expect(result.outForWidthUserIds).toStrictEqual(["zE"]);
      expect(result.unplacedUserIds).toStrictEqual(["zE"]);
      expect(allGroups(result)).toStrictEqual([ids(room).slice(0, 49)]);
    },
  );

  inBothWorlds("spec 001 case 30a: one left staying", (w) => {
    const users = [
      user("a", w.at(0)),
      user("b", w.at(1005)),
      ...line(w, "s", 24, 40, 40),
    ];
    const result = formGroups(
      users,
      w.parameters(),
      roomsNow(users, { rooms: [["a", "b"]], scores: { a: 9, b: 1 } }),
    );
    expect(result.outForWidthUserIds).toStrictEqual(["a"]);
  });

  inBothWorlds("spec 001 case 30b: picked first stays picked", (w) => {
    const users = [
      user("A", w.at(0)),
      user("B", w.at(1005)),
      user("m", w.at(480)),
      user("n", w.at(529)),
    ];
    const spec = { rooms: [["A", "B", "m", "n"]] };
    const held = formGroups(
      users,
      w.parameters(),
      roomsNow(users, { ...spec, held: ["B"] }),
    );
    expect(held.outForWidthUserIds).toStrictEqual(["B"]);
    const notHeld = formGroups(users, w.parameters(), roomsNow(users, spec));
    expect(notHeld.outForWidthUserIds).toStrictEqual(["A"]);
  });

  inBothWorlds(
    "spec 001 case 30c: put out, then taken by another part of their room",
    (w) => {
      const b = w.at(1001);
      const strangers = line(w, "s", 23, 40, 40);
      const room = [
        user("A", w.at(0)),
        user("A2", w.at(5)),
        user("B", b),
        user("C", w.north(b, 95)),
        user("D", w.north(b, 105)),
        user("E", w.north(b, 115)),
      ];
      const users = [...room, ...strangers];
      const result = formGroups(
        users,
        w.parameters(),
        roomsNow(users, { rooms: [ids(room)] }),
      );
      expect(result.outForWidthUserIds).toStrictEqual(["B"]);
      expect(groupOf(result, "B")).toStrictEqual({
        formationDistanceM: w.m(50),
        members: [
          joined("B", w.m(100)),
          founding("C"),
          founding("D"),
          founding("E"),
        ],
      });
      expect(idsWith(result, "A")).toStrictEqual(["A", "A2"]);
      expect(idsWith(result, "s00")).toStrictEqual(ids(strangers));
    },
  );

  inBothWorlds(
    "spec 001 case 30d: held, cleared only within the take width",
    (w) => {
      const at985 = [
        user("A", w.at(0)),
        user("m", w.at(480)),
        user("B", w.at(985)),
      ];
      const spec = { rooms: [["A", "m", "B"]], held: ["B"] };
      expect(
        formGroups(at985, w.parameters(), roomsNow(at985, spec)),
      ).toStrictEqual({
        groups: [
          {
            formationDistanceM: w.m(800),
            members: [founding("A"), founding("m")],
          },
        ],
        unplacedUserIds: ["B"],
        outForWidthUserIds: ["B"],
      });
      const at899 = [...at985.slice(0, 2), user("B", w.at(899))];
      const back = formGroups(at899, w.parameters(), roomsNow(at899, spec));
      expect(back.outForWidthUserIds).toStrictEqual([]);
      expect(allGroups(back)).toStrictEqual([["A", "B", "m"]]);
    },
  );

  inBothWorlds("spec 001 case 30e: walked out of reach, still out", (w) => {
    const users = [
      user("A", w.at(0)),
      user("m", w.at(480)),
      user("B", w.north(ORIGIN, 3_000)),
    ];
    const spec = { rooms: [["A", "m", "B"]] };
    const held = formGroups(
      users,
      w.parameters(),
      roomsNow(users, { ...spec, held: ["B"] }),
    );
    expect(held.unplacedUserIds).toStrictEqual(["B"]);
    expect(held.outForWidthUserIds).toStrictEqual(["B"]);
    expect(
      formGroups(users, w.parameters(), roomsNow(users, spec))
        .outForWidthUserIds,
    ).toStrictEqual([]);
  });

  inBothWorlds(
    "spec 001 case 30f: put out together, stepped out together",
    (w) => {
      const awake = [0, 3, 6, 9].map((m) => user(`a${String(m)}`, w.at(m)));
      const east = w.at(2_000);
      const pair = [user("e1", east), user("e2", w.at(3, east))];
      const users = [...awake, ...pair];
      const spec = { rooms: [[...ids(awake), "e1", "e2"]], held: ["e1", "e2"] };
      const alone = formGroups(users, w.parameters(), roomsNow(users, spec));
      expect(alone.outForWidthUserIds).toStrictEqual(["e1", "e2"]);
      const withLine = [...users, ...farLine(w)];
      const second = formGroups(
        withLine,
        w.parameters(),
        roomsNow(withLine, spec),
      );
      expectFarLineGroups(w, second);
      expect(second.outForWidthUserIds).toStrictEqual(["e1", "e2"]);
    },
  );
});

describe("calculation 2: the result is the same whatever the order", () => {
  /** One fixed shuffle: every third user from the first, then from the second, then from the third. */
  function shuffled<T>(items: readonly T[]): T[] {
    return [0, 1, 2].flatMap((start) =>
      items.filter((_, i) => i % 3 === start),
    );
  }

  inBothWorlds("spec 001 case 31: same input, same output", (w) => {
    const layouts: Record<string, { users: EligibleUser[]; rooms: RoomsSpec }> =
      {
        "case 13": {
          users: Array.from({ length: 51 }, (_, i) =>
            user(`u${String(50 - i).padStart(3, "0")}`, w.at(40 * i)),
          ),
          rooms: { rooms: [] },
        },
        "case 20": {
          users: [
            user("pA", w.at(0)),
            user("pB", w.at(10)),
            user("pC", w.at(-700)),
            user("aD", w.at(390)),
          ],
          rooms: { rooms: [["pA", "pB", "pC"]] },
        },
        "case 22": {
          users: [
            ...line(w, "r", 8, 0, 40),
            user("rF", w.at(-600)),
            user("n0", w.at(295)),
            user("n1", w.at(325)),
            user("n2", w.at(360)),
          ],
          rooms: { rooms: [[...ids(line(w, "r", 8, 0, 40)), "rF", "n0"]] },
        },
        "case 25a": {
          users: [
            user("p", w.at(0)),
            user("q", w.at(10)),
            user("r", w.at(955)),
            ...line(w, "L", 23, 1000, 40),
            user("n", w.at(-250)),
          ],
          rooms: {
            rooms: [["p", "q", "r"], ids(line(w, "L", 23, 1000, 40))],
          },
        },
        "case 27": {
          users: [
            ...line(w, "a", 15, 0, 40),
            ...line(w, "b", 15, 600, 40),
            user("V", w.at(580)),
          ],
          rooms: {
            rooms: [
              ids(line(w, "a", 15, 0, 40)),
              ids(line(w, "b", 15, 600, 40)),
            ],
          },
        },
        "case 27a": {
          users: [
            ...line(w, "x", 8, 0, 40),
            ...line(w, "y", 8, 320, 40),
            ...line(w, "z", 8, 640, 40),
          ],
          rooms: {
            rooms: [
              ids(line(w, "z", 8, 640, 40)),
              ids(line(w, "y", 8, 320, 40)),
              ids(line(w, "x", 8, 0, 40)),
            ],
          },
        },
        "case 29a": {
          users: [
            ...line(w, "r", 22, 0, 40),
            user("r87", w.at(870)),
            user("r88", w.at(880)),
            user("y3", w.at(899)),
            user("n", w.at(-5)),
          ],
          rooms: {
            rooms: [[...ids(line(w, "r", 22, 0, 40)), "r87", "r88"], ["y3"]],
          },
        },
        "case 29b": {
          users: [
            user("x", w.at(0)),
            user("r", w.at(700)),
            user("s", w.north(w.at(700), 5_000)),
            user("n", w.at(-700)),
          ],
          rooms: { rooms: [["r", "s"]] },
        },
        "case 30c": {
          users: [
            user("A", w.at(0)),
            user("A2", w.at(5)),
            user("B", w.at(1001)),
            user("C", w.north(w.at(1001), 95)),
            user("D", w.north(w.at(1001), 105)),
            user("E", w.north(w.at(1001), 115)),
            ...line(w, "s", 23, 40, 40),
          ],
          rooms: { rooms: [["A", "A2", "B", "C", "D", "E"]] },
        },
      };
    for (const [name, { users, rooms }] of Object.entries(layouts)) {
      for (const handed of [roomsNow(users, rooms), undefined]) {
        const given = formGroups(users, w.parameters(), handed);
        const reversed = formGroups(
          [...users].reverse(),
          w.parameters(),
          handed,
        );
        const mixed = formGroups(shuffled(users), w.parameters(), handed);
        expect(reversed, name).toStrictEqual(given);
        expect(mixed, name).toStrictEqual(given);
      }
    }
  });
});

describe("calculation 2: the width parameters", () => {
  const two = [user("a", ORIGIN), user("b", positionAt(ORIGIN, 600, EAST))];
  const START = world(1).parameters();

  function expectRefused(parameters: GroupParameters): void {
    expect(() => formGroups([], parameters)).toThrow(InvalidParameterError);
    expect(() => formGroups(two, parameters)).toThrow(InvalidParameterError);
  }

  it("spec 001 case 32: refused, and ignored", () => {
    expectRefused({ ...START, roomWidthLimitM: 49 });
    expectRefused({ ...START, roomWidthLimitM: 1001 });
    expectRefused({ ...START, roomWidthLimitM: Number.NaN });
    expectRefused({
      ...START,
      reachLimitM: Number.POSITIVE_INFINITY,
      roomWidthLimitM: Number.POSITIVE_INFINITY,
    });
    expectRefused({ ...START, roomWidthLimitM: Number.POSITIVE_INFINITY });
    expectRefused({ ...START, roomWidthMarginM: -1 });
    expectRefused({ ...START, roomWidthMarginM: Number.NaN });
    expectRefused({ ...START, roomWidthMarginM: Number.POSITIVE_INFINITY });
    expectRefused({ ...START, roomWidthMarginM: 951 });
    expect(() =>
      formGroups(two, { ...START, roomWidthLimitM: 50, roomWidthMarginM: 0 }),
    ).not.toThrow();
    expect(() =>
      formGroups(two, { ...START, roomWidthMarginM: 950 }),
    ).not.toThrow();

    // The layout of "open apps keep the room", where a room's count of open
    // apps decides: two more open apps counted in it would change who goes.
    const w = world(1);
    const west = [
      user("A", w.at(0)),
      ...Array.from({ length: 10 }, (_, i) =>
        user(`s${String(i)}`, w.at(3 * (i + 1))),
      ),
    ];
    const eastIds = ["E1", "E2", "E3"];
    const eastUsers = eastIds.map((userId, i) =>
      user(userId, w.at(1050 + 2 * i)),
    );
    const between = line(w, "t", 25, 70, 40);
    const users = [...west, ...eastUsers, ...between];
    const spec: RoomsSpec = {
      rooms: [[...ids(west), ...eastIds]],
      asleep: ids(west).slice(1),
    };
    const plain = formGroups(users, w.parameters(), roomsNow(users, spec));
    expect(plain.outForWidthUserIds).toStrictEqual(ids(west).sort());
    const plainRooms = roomsNow(users, spec);
    const ghosts = ["ghost1", "ghost2"];
    const haunted: RoomsNow = {
      roomRankOf: new Map([
        ...plainRooms.roomRankOf,
        ...ghosts.map((ghost) => [ghost, 0] as const),
        ["ghost3", 7] as const,
      ]),
      heldForWidthIds: new Set(["ghost1", "ghost4"]),
      heldIds: new Set(["ghost1", "ghost2", "ghost4"]),
      liveIds: new Set([...plainRooms.liveIds, ...ghosts, "ghost3"]),
      drawScoreOf: new Map([
        ["ghost1", 1],
        ["ghost3", 2],
      ]),
    };
    expect(formGroups(users, w.parameters(), haunted)).toStrictEqual(plain);
  });

  it("spec 001 case 33: other places", () => {
    const w = world(1);
    const at60 = { lat: 60, lng: 0 };
    const chainAt60 = Array.from({ length: 51 }, (_, i) =>
      user(`u${String(50 - i).padStart(3, "0")}`, w.at(40 * i, at60)),
    );
    const result = formGroups(chainAt60, w.parameters());
    const groupIds = (from: number, to: number) =>
      Array.from(
        { length: to - from + 1 },
        (_, i) => `u${String(50 - (from + i)).padStart(3, "0")}`,
      ).sort();
    expect(allGroups(result)).toStrictEqual([
      groupIds(46, 50),
      groupIds(23, 45),
      groupIds(0, 22),
    ]);

    for (const start of [
      { lat: 0, lng: 179.99 },
      { lat: 89.99, lng: 0 },
    ]) {
      const users = Array.from({ length: 51 }, (_, i) =>
        user(`v${String(i).padStart(3, "0")}`, positionAt(start, 40 * i, EAST)),
      );
      const placed = formGroups(users, w.parameters());
      placed.groups.forEach((_, index) => {
        expect(widestM(usersOf(placed, index, users))).toBeLessThanOrEqual(900);
      });
    }
  });
});

/** A source of numbers from 0 to 1 that is the same at every run. */
function numbers(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;
    return state / 2 ** 32;
  };
}

/** `count` users at places drawn in a square 3 km across, their ids in the order of their longitude. */
function scattered(count: number, seed: number): EligibleUser[] {
  const next = numbers(seed);
  const places = Array.from({ length: count }, () =>
    positionAt(positionAt(ORIGIN, 3_000 * next(), EAST), 3_000 * next(), NORTH),
  );
  return places
    .map((position, i) => ({ position, i }))
    .sort((a, b) => a.position.lng - b.position.lng || a.i - b.i)
    .map(({ position }, rank) =>
      user(`w${String(rank).padStart(3, "0")}`, position),
    );
}

/** The rooms a result makes when handed back: each group a room, ranked by its place; every tenth user asleep. */
function roomsFrom(
  result: GroupsResult,
  users: readonly EligibleUser[],
): RoomsNow {
  return roomsNow(users, {
    rooms: allGroups(result),
    asleep: ids(users).filter((_, i) => i % 10 === 0),
  });
}

/** `users` with a tenth of them, those whose place is `round` modulo ten, moved up to 60 m. */
function moved(
  users: readonly EligibleUser[],
  round: number,
  next: () => number,
): EligibleUser[] {
  return users.map((each, i) =>
    i % 10 === round % 10
      ? user(each.userId, positionAt(each.position, 60 * next(), 360 * next()))
      : each,
  );
}

/**
 * The two limits and margins case 34 runs at. At the narrower, the generator
 * seeds chosen for the case put someone out in its rounds, so rule C is
 * reached; at the starting values nobody's walk of 60 m stretches a room past
 * 1 km, and the rounds reach the companies only.
 */
const SETTINGS = [
  { limitM: 1000, marginM: 100, isAnyonePutOut: false },
  { limitM: 300, marginM: 50, isAnyonePutOut: true },
] as const;

/** The generator seeds of case 34's places and of its walks. */
const PLACES_SEED = 14;
const WALKS_SEED = 18;

/** The parameters at the starting values but for the limit and margin of `setting`. */
function withLimit(setting: {
  readonly limitM: number;
  readonly marginM: number;
}): GroupParameters {
  return world(1).parameters(setting);
}

describe("calculation 2: never too wide", () => {
  for (const setting of SETTINGS) {
    it(`spec 001 case 34: never too wide, at ${String(setting.limitM)} and ${String(setting.marginM)}`, () => {
      const parameters = withLimit(setting);
      const takeWidthM = setting.limitM - setting.marginM;
      let users = scattered(400, PLACES_SEED);
      let result = formGroups(users, parameters);
      result.groups.forEach((_, index) => {
        expect(widestM(usersOf(result, index, users))).toBeLessThanOrEqual(
          takeWidthM,
        );
      });
      const next = numbers(WALKS_SEED);
      let outCount = 0;
      for (let round = 1; round <= 5; round += 1) {
        const rooms = roomsFrom(result, users);
        users = moved(users, round, next);
        result = formGroups(users, parameters, rooms);
        outCount += result.outForWidthUserIds.length;
        result.groups.forEach((group, index) => {
          const members = usersOf(result, index, users);
          expect(widestM(members)).toBeLessThanOrEqual(setting.limitM);
          for (const member of group.members) {
            const rank = rooms.roomRankOf.get(member.userId);
            const sharesARoom = group.members.some(
              (other) =>
                other.userId !== member.userId &&
                rank !== undefined &&
                rooms.roomRankOf.get(other.userId) === rank,
            );
            if (!sharesARoom) {
              const at = members.find((each) => each.userId === member.userId);
              for (const other of members) {
                expect(
                  distanceM(at?.position ?? ORIGIN, other.position),
                ).toBeLessThanOrEqual(takeWidthM);
              }
            }
          }
        });
      }
      expect(outCount > 0).toBe(setting.isAnyonePutOut);
    });

    it(`spec 001 case 35: a cold result handed back gives itself, at ${String(setting.limitM)} and ${String(setting.marginM)}`, () => {
      const parameters = withLimit(setting);
      const users = scattered(400, PLACES_SEED);
      const cold = formGroups(users, parameters);
      const again = formGroups(users, parameters, roomsFrom(cold, users));
      expect(again.groups).toStrictEqual(cold.groups);
      expect(again.unplacedUserIds).toStrictEqual(cold.unplacedUserIds);
      expect(again.outForWidthUserIds).toStrictEqual([]);
    });
  }
});

describe("calculation 2: newcomers at a seam", () => {
  inBothWorlds(
    "spec 001 case 36: two newcomers at a seam stay together",
    (w) => {
      const room1 = line(w, "a", 23, -320, 40);
      const room2 = line(w, "b", 23, 600, 40);
      const users = [
        ...room1,
        ...room2,
        user("N1", w.at(575)),
        user("N2", w.at(585)),
      ];
      const result = formGroups(
        users,
        w.parameters(),
        roomsNow(users, { rooms: [ids(room1), ids(room2)] }),
      );
      expect(allGroups(result)).toStrictEqual([
        ["N1", "N2"],
        ids(room1),
        ids(room2),
      ]);
    },
  );
});

describe("calculation 2: today's result where nothing is refused", () => {
  /** A crowd of 200 on a grid 20 wide and 10 deep, 40 m apart, from the origin. */
  function crowdOf200(w: World): EligibleUser[] {
    const users: EligibleUser[] = [];
    for (let col = 0; col < 20; col++) {
      for (let row = 0; row < 10; row++) {
        users.push(
          user(
            `c${String(col * 10 + row).padStart(3, "0")}`,
            w.north(w.at(col * 40), row * 40),
          ),
        );
      }
    }
    return users;
  }

  /** Spec 001's group cases, each with its users and its expected groups and unplaced users. */
  function specCases(w: World): Record<
    string,
    {
      readonly users: EligibleUser[];
      readonly parameters?: GroupParameters;
      readonly groups: readonly {
        formationDistanceM: number;
        members: Member[];
      }[];
      readonly unplaced: readonly string[];
    }
  > {
    const crowd = crowdOf200(w);
    const crowdGroup = {
      formationDistanceM: w.m(50),
      members: ids(crowd).sort().map(founding),
    };
    const gathering = line(w, "g", 30, 1060, 20);
    const friendsAt = 1160;
    const friends = [
      user("f0", w.at(friendsAt)),
      user("f1", w.at(friendsAt + 25)),
      user("f2", w.north(w.at(friendsAt), 25)),
      user("f3", w.north(w.at(friendsAt + 25), 25)),
    ];
    const north = (m: number, bearing: number) =>
      positionAt(ORIGIN, m * w.k, bearing);
    return {
      "case 1": { users: crowd, groups: [crowdGroup], unplaced: [] },
      "case 2": {
        users: [...gathering, ...crowd],
        groups: [
          crowdGroup,
          {
            formationDistanceM: w.m(50),
            members: ids(gathering).map(founding),
          },
        ],
        unplaced: [],
      },
      "case 3": {
        users: [...crowd, ...friends],
        groups: [
          crowdGroup,
          { formationDistanceM: w.m(50), members: ids(friends).map(founding) },
        ],
        unplaced: [],
      },
      "case 4": {
        users: [
          user("F", w.at(0)),
          user("F2", w.at(-40)),
          user("L1", w.at(80)),
          user("L2", w.at(380)),
        ],
        groups: [
          {
            formationDistanceM: w.m(50),
            members: [
              founding("F"),
              founding("F2"),
              joined("L1", w.m(100)),
              joined("L2", w.m(400)),
            ],
          },
        ],
        unplaced: [],
      },
      "case 5": {
        users: [
          user("9", w.at(0)),
          user("10", w.at(10)),
          user("L1", w.at(90)),
          user("L2", w.at(270)),
          user("B1", w.at(510)),
          user("B2", w.at(520)),
        ],
        groups: [
          {
            formationDistanceM: w.m(50),
            members: [founding("10"), founding("9"), joined("L1", w.m(100))],
          },
          {
            formationDistanceM: w.m(50),
            members: [founding("B1"), founding("B2"), joined("L2", w.m(400))],
          },
        ],
        unplaced: [],
      },
      "case 6": {
        users: [
          user("G", ORIGIN),
          user("G2", north(40, 180)),
          user("M", north(180, 24.6)),
          user("N", north(180, 335.4)),
        ],
        groups: [
          {
            formationDistanceM: w.m(50),
            members: [
              founding("G"),
              founding("G2"),
              joined("M", w.m(200)),
              joined("N", w.m(200)),
            ],
          },
        ],
        unplaced: [],
      },
      "case 7": {
        users: [user("a", w.at(0)), user("b", w.at(600))],
        groups: [
          {
            formationDistanceM: w.m(800),
            members: [founding("a"), founding("b")],
          },
        ],
        unplaced: [],
      },
      "case 8": {
        users: [user("a", w.at(0)), user("b", w.at(880))],
        groups: [
          {
            formationDistanceM: w.m(1000),
            members: [founding("a"), founding("b")],
          },
        ],
        unplaced: [],
      },
      "case 9": {
        users: [user("a", w.at(0)), user("b", w.at(1100))],
        groups: [],
        unplaced: ["a", "b"],
      },
      "case 10": { users: [user("a", ORIGIN)], groups: [], unplaced: ["a"] },
      "case 11": {
        users: [user("P", w.at(0)), user("Q", w.at(150)), user("R", w.at(850))],
        groups: [
          {
            formationDistanceM: w.m(200),
            members: [founding("P"), founding("Q"), joined("R", w.m(800))],
          },
        ],
        unplaced: [],
      },
      "case 12": {
        users: [
          user("x0", w.at(0)),
          user("x1", w.at(-40)),
          user("x2", w.at(-80)),
          user("y0", w.at(80)),
          user("y1", w.at(120)),
          user("y2", w.at(160)),
          user("b", w.at(40)),
        ],
        groups: [
          {
            formationDistanceM: w.m(50),
            members: ["b", "x0", "x1", "x2", "y0", "y1", "y2"].map(founding),
          },
        ],
        unplaced: [],
      },
      "case 14": {
        users: [
          user("0", ORIGIN),
          user("9", w.at(-220)),
          user("1", w.at(-260)),
          user("2", w.at(220)),
          user("3", w.at(260)),
        ],
        groups: [
          {
            formationDistanceM: w.m(50),
            members: [founding("1"), founding("9")],
          },
          {
            formationDistanceM: w.m(50),
            members: [joined("0", w.m(400)), founding("2"), founding("3")],
          },
        ],
        unplaced: [],
      },
      "MIN_ROOM_SIZE 3": {
        users: [user("a", w.at(0)), user("b", w.at(40)), user("c", w.at(190))],
        parameters: { ...w.parameters(), minRoomSize: 3 },
        groups: [
          {
            formationDistanceM: w.m(200),
            members: [founding("a"), founding("b"), founding("c")],
          },
        ],
        unplaced: [],
      },
      "WIDEN_FACTOR 3": {
        users: [user("a", w.at(0)), user("b", w.at(300))],
        parameters: { ...w.parameters(), widenFactor: 3 },
        groups: [
          {
            formationDistanceM: w.m(450),
            members: [founding("a"), founding("b")],
          },
        ],
        unplaced: [],
      },
    };
  }

  /** The result without the far line's users. */
  function withoutFarLine(result: GroupsResult): {
    groups: readonly {
      formationDistanceM: number;
      members: readonly Member[];
    }[];
    unplaced: readonly string[];
  } {
    const isLine = (userId: string) => userId.startsWith("zz");
    return {
      groups: result.groups.filter(
        (group) => !group.members.some((member) => isLine(member.userId)),
      ),
      unplaced: result.unplacedUserIds.filter((userId) => !isLine(userId)),
    };
  }

  inBothWorlds(
    "spec 001 case 37: today's result where nothing is refused",
    (w) => {
      for (const [name, each] of Object.entries(specCases(w))) {
        const parameters = each.parameters ?? w.parameters();
        const users = [...each.users, ...farLine(w)];
        const cold = formGroups(users, parameters);
        expectFarLineGroups(w, cold);
        expect(withoutFarLine(cold), name).toStrictEqual({
          groups: each.groups,
          unplaced: each.unplaced,
        });
        expect(cold.outForWidthUserIds, name).toStrictEqual([]);

        const rooms = roomsNow(users, {
          rooms: each.groups.map((group) =>
            group.members.map((member) => member.userId),
          ),
        });
        const warm = formGroups(users, parameters, rooms);
        expectFarLineGroups(w, warm);
        expect(withoutFarLine(warm), `${name} with its rooms`).toStrictEqual({
          groups: each.groups,
          unplaced: each.unplaced,
        });
        expect(warm.outForWidthUserIds, name).toStrictEqual([]);
      }
    },
  );
});

describe("calculation 2: every distance measured once, and only by the table", () => {
  it("spec 001 case 38: every distance measured once, and only by the table", () => {
    const parameters = withLimit({ limitM: 300, marginM: 50 });
    // Ids sort west to east where the users stand in the warm round, so the
    // sweep is the same whether it reads their places or their ids.
    // Seed 81's first warm round is one where someone is put out and a pair
    // within the link distance is refused.
    const before = scattered(300, 81);
    const after = moved(before, 1, numbers(85));
    const order = after
      .map((each, i) => ({ lng: each.position.lng, i }))
      .sort((a, b) => a.lng - b.lng || a.i - b.i);
    const idOf = new Map(
      order.map(({ i }, rank) => [i, `w${String(rank).padStart(3, "0")}`]),
    );
    const renamed = (list: readonly EligibleUser[]) =>
      list.map((each, i) => user(idOf.get(i) ?? "", each.position));
    const start = renamed(before);
    const users = renamed(after);
    const rooms = roomsFrom(formGroups(start, parameters), start);
    const real = formGroups(users, parameters, rooms);
    // The round reaches the code it is about: someone is put out, and two
    // users within the link distance are refused each other.
    expect(real.outForWidthUserIds.length).toBeGreaterThan(0);
    expect(
      partedPairs(users, real, parameters.linkDistanceM).length,
    ).toBeGreaterThan(0);

    const realAt = new Map(users.map((each) => [each.userId, each.position]));
    const asked = new Set<string>();
    let askedTwice = 0;
    const atOneSpot = users.map((each) => user(each.userId, ORIGIN));
    const measured = formGroupsWith(atOneSpot, parameters, rooms, (a, b) => {
      const key = [a.userId, b.userId].sort().join("|");
      if (asked.has(key)) {
        askedTwice += 1;
      }
      asked.add(key);
      return distanceM(
        realAt.get(a.userId) ?? ORIGIN,
        realAt.get(b.userId) ?? ORIGIN,
      );
    });
    expect(measured).toStrictEqual(real);
    expect(askedTwice).toBe(0);
  });
});

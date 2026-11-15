/**
 * Tests of calculation 2, the groups: spec 001's group and parameter cases, and the
 * refusal of calculation 1's parameter from case 16. Cases 8 and 13, which the
 * room width limit changes, and the width's own cases are in
 * `groups.width.test.ts`.
 *
 * Every fixture lies near latitude 0, longitude 0, placed with `positionAt`, and
 * every distance in it stays at least 1 m from any threshold it is compared with.
 * Expected values are the spec's numbers, never read from the code under test.
 */

import { describe, expect, it } from "vitest";
import { eligibleUsers, type EligibleUser } from "./eligibility.ts";
import {
  STARTING_GROUP_PARAMETERS,
  formGroups,
  type GroupParameters,
  type GroupsResult,
} from "./groups.ts";
import { distanceM, positionAt, type Position } from "./position.ts";
import { InvalidParameterError, RepeatedUserError } from "./refusal.ts";

const ORIGIN: Position = { lat: 0, lng: 0 };
const NORTH = 0;
const EAST = 90;
const SOUTH = 180;
const WEST = 270;

/** Spec 001's starting values, written out so that no test reads them from the code. */
const SPEC_PARAMETERS: GroupParameters = {
  minRoomSize: 2,
  linkDistanceM: 50,
  reachLimitM: 1000,
  widenFactor: 2,
  roomWidthLimitM: 1000,
  roomWidthMarginM: 100,
};

/** The position `m` metres east of the origin along the equator, or west when `m` is negative. */
function onLine(m: number): Position {
  return positionAt(ORIGIN, Math.abs(m), m >= 0 ? EAST : WEST);
}

function user(userId: string, position: Position): EligibleUser {
  return { userId, position };
}

/** Users along the equator from `startM` eastward, `spacingM` apart, with ids `<prefix>000` on. */
function lineOfUsers(
  prefix: string,
  count: number,
  startM: number,
  spacingM: number,
): EligibleUser[] {
  return Array.from({ length: count }, (_, i) =>
    user(
      `${prefix}${String(i).padStart(3, "0")}`,
      onLine(startM + i * spacingM),
    ),
  );
}

/**
 * A crowd of 200 on a grid 20 wide (east) and 10 deep (north), 40 m apart, its
 * south-west corner at the origin and its south-east corner 760 m east. The
 * diagonal neighbours are 56.6 m apart, so only the 40 m links join it.
 */
function crowdOf200(): EligibleUser[] {
  const users: EligibleUser[] = [];
  for (let col = 0; col < 20; col++) {
    for (let row = 0; row < 10; row++) {
      const id = `c${String(col * 10 + row).padStart(3, "0")}`;
      users.push(user(id, positionAt(onLine(col * 40), row * 40, NORTH)));
    }
  }
  return users;
}

const CROWD_EAST_EDGE_M = 760;

function idsOf(result: GroupsResult, groupIndex: number): string[] {
  return (result.groups[groupIndex]?.members ?? []).map(
    (member) => member.userId,
  );
}

function expectAllFounding(result: GroupsResult): void {
  for (const group of result.groups) {
    for (const member of group.members) {
      expect(member.isFoundingMember).toBe(true);
      expect(member.joinDistanceM).toBeNull();
    }
  }
}

const founding = (userId: string) =>
  ({ userId, isFoundingMember: true, joinDistanceM: null }) as const;
const joined = (userId: string, joinDistanceM: number) =>
  ({ userId, isFoundingMember: false, joinDistanceM }) as const;

/** Case 5's users: group A's founding members are `"9"` and `"10"`. */
function case5Users(): EligibleUser[] {
  return [
    user("9", onLine(0)),
    user("10", onLine(10)),
    user("L1", onLine(90)),
    user("L2", onLine(270)),
    user("B1", onLine(510)),
    user("B2", onLine(520)),
  ];
}

/** Case 6's users: the group's nearest founding member `"G"`, the other on the far side. */
function case6Users(): EligibleUser[] {
  return [
    user("G", ORIGIN),
    user("G2", positionAt(ORIGIN, 40, SOUTH)),
    user("M", positionAt(ORIGIN, 180, 24.6)),
    user("N", positionAt(ORIGIN, 180, 335.4)),
  ];
}

function case11Users(): EligibleUser[] {
  return [user("P", onLine(0)), user("Q", onLine(150)), user("R", onLine(850))];
}

function case14Users(): EligibleUser[] {
  return [
    user("0", ORIGIN),
    user("9", positionAt(ORIGIN, 220, WEST)),
    user("1", positionAt(ORIGIN, 260, WEST)),
    user("2", positionAt(ORIGIN, 220, EAST)),
    user("3", positionAt(ORIGIN, 260, EAST)),
  ];
}

describe("calculation 2: the groups", () => {
  it("spec 001 case 1: crowd", () => {
    const result = formGroups(crowdOf200(), SPEC_PARAMETERS);
    expect(result.groups).toHaveLength(1);
    expect(result.groups[0]?.members).toHaveLength(200);
    expect(result.groups[0]?.formationDistanceM).toBe(50);
    expectAllFounding(result);
    expect(result.unplacedUserIds).toStrictEqual([]);
  });

  it("spec 001 case 2: two gatherings", () => {
    const crowd = crowdOf200();
    // 20 m apart, so the line of 30 is 580 m long and within the take width.
    const gathering = lineOfUsers("g", 30, CROWD_EAST_EDGE_M + 300, 20);
    const result = formGroups([...gathering, ...crowd], SPEC_PARAMETERS);
    expect(result.groups).toHaveLength(2);
    expect(idsOf(result, 0)).toStrictEqual(crowd.map((u) => u.userId).sort());
    expect(idsOf(result, 1)).toStrictEqual(gathering.map((u) => u.userId));
    expect(result.groups[0]?.formationDistanceM).toBe(50);
    expect(result.groups[1]?.formationDistanceM).toBe(50);
    expectAllFounding(result);
    expect(result.unplacedUserIds).toStrictEqual([]);
  });

  it("spec 001 case 3: friends near a crowd", () => {
    const crowd = crowdOf200();
    const friendsWestM = CROWD_EAST_EDGE_M + 400;
    // A 25 m square: every pair within 40 m (the diagonal is 35.4 m).
    const friends = [
      user("f0", onLine(friendsWestM)),
      user("f1", onLine(friendsWestM + 25)),
      user("f2", positionAt(onLine(friendsWestM), 25, NORTH)),
      user("f3", positionAt(onLine(friendsWestM + 25), 25, NORTH)),
    ];
    const result = formGroups([...crowd, ...friends], SPEC_PARAMETERS);
    expect(result.groups).toHaveLength(2);
    expect(idsOf(result, 0)).toHaveLength(200);
    expect(idsOf(result, 1)).toStrictEqual(["f0", "f1", "f2", "f3"]);
    expect(result.groups[0]?.formationDistanceM).toBe(50);
    expect(result.groups[1]?.formationDistanceM).toBe(50);
    expectAllFounding(result);
    expect(result.unplacedUserIds).toStrictEqual([]);
  });

  it("spec 001 case 4: straggler", () => {
    const result = formGroups(
      [
        user("F", onLine(0)),
        user("F2", onLine(-40)),
        user("L1", onLine(80)),
        user("L2", onLine(380)),
      ],
      SPEC_PARAMETERS,
    );
    expect(result).toStrictEqual({
      groups: [
        {
          formationDistanceM: 50,
          members: [
            founding("F"),
            founding("F2"),
            joined("L1", 100),
            joined("L2", 400),
          ],
        },
      ],
      unplacedUserIds: [],
      outForWidthUserIds: [],
    });
  });

  it("spec 001 case 5: founding members only", () => {
    const result = formGroups(case5Users(), SPEC_PARAMETERS);
    expect(result).toStrictEqual({
      groups: [
        {
          formationDistanceM: 50,
          members: [founding("10"), founding("9"), joined("L1", 100)],
        },
        {
          formationDistanceM: 50,
          members: [founding("B1"), founding("B2"), joined("L2", 400)],
        },
      ],
      unplacedUserIds: [],
      outForWidthUserIds: [],
    });
  });

  it("spec 001 case 6: existing groups first", () => {
    const users = case6Users();
    const [, , m, n] = users;
    if (m === undefined || n === undefined) {
      throw new Error("broken fixture: case 6 needs both lone users");
    }
    const apartM = distanceM(m.position, n.position);
    expect(
      apartM,
      "broken fixture: the lone users are about 150 m apart",
    ).toBeGreaterThan(101);
    expect(
      apartM,
      "broken fixture: the lone users are about 150 m apart",
    ).toBeLessThan(199);

    const result = formGroups(users, SPEC_PARAMETERS);
    expect(result).toStrictEqual({
      groups: [
        {
          formationDistanceM: 50,
          members: [
            founding("G"),
            founding("G2"),
            joined("M", 200),
            joined("N", 200),
          ],
        },
      ],
      unplacedUserIds: [],
      outForWidthUserIds: [],
    });
  });

  it("spec 001 case 7: two lone users", () => {
    const result = formGroups(
      [user("a", onLine(0)), user("b", onLine(600))],
      SPEC_PARAMETERS,
    );
    expect(result).toStrictEqual({
      groups: [
        { formationDistanceM: 800, members: [founding("a"), founding("b")] },
      ],
      unplacedUserIds: [],
      outForWidthUserIds: [],
    });
  });

  it("spec 001 case 9: out of reach", () => {
    const result = formGroups(
      [user("a", onLine(0)), user("b", onLine(1100))],
      SPEC_PARAMETERS,
    );
    expect(result).toStrictEqual({
      groups: [],
      unplacedUserIds: ["a", "b"],
      outForWidthUserIds: [],
    });
  });

  // Not a numbered case: unplaced users are listed by id whatever the input order.
  it("lists unplaced users by id when the input is in reverse", () => {
    const result = formGroups(
      [user("b", onLine(1100)), user("a", onLine(0))],
      SPEC_PARAMETERS,
    );
    expect(result).toStrictEqual({
      groups: [],
      unplacedUserIds: ["a", "b"],
      outForWidthUserIds: [],
    });
  });

  it("spec 001 case 10: alone", () => {
    const result = formGroups([user("a", ORIGIN)], SPEC_PARAMETERS);
    expect(result).toStrictEqual({
      groups: [],
      unplacedUserIds: ["a"],
      outForWidthUserIds: [],
    });
  });

  it("spec 001 case 11: joining a group formed while widening", () => {
    const result = formGroups(case11Users(), SPEC_PARAMETERS);
    expect(result).toStrictEqual({
      groups: [
        {
          formationDistanceM: 200,
          members: [founding("P"), founding("Q"), joined("R", 800)],
        },
      ],
      unplacedUserIds: [],
      outForWidthUserIds: [],
    });
  });

  it("spec 001 case 12: bridge", () => {
    const west = [
      user("x0", onLine(0)),
      user("x1", onLine(-40)),
      user("x2", onLine(-80)),
    ];
    const east = [
      user("y0", onLine(80)),
      user("y1", onLine(120)),
      user("y2", onLine(160)),
    ];
    const bridge = user("b", onLine(40));

    const withoutBridge = formGroups([...west, ...east], SPEC_PARAMETERS);
    expect(
      withoutBridge.groups.map((group) => group.formationDistanceM),
      "broken fixture: without the bridge the two sets are two groups",
    ).toStrictEqual([50, 50]);

    const result = formGroups([...west, bridge, ...east], SPEC_PARAMETERS);
    expect(result.groups).toHaveLength(1);
    expect(idsOf(result, 0)).toStrictEqual([
      "b",
      "x0",
      "x1",
      "x2",
      "y0",
      "y1",
      "y2",
    ]);
    expect(result.groups[0]?.formationDistanceM).toBe(50);
    expectAllFounding(result);
    expect(result.unplacedUserIds).toStrictEqual([]);
  });

  it("spec 001 case 14: tie", () => {
    const users = case14Users();
    const at = (userId: string): Position => {
      const found = users.find((u) => u.userId === userId);
      if (found === undefined) {
        throw new Error(`broken fixture: case 14 has no user ${userId}`);
      }
      return found.position;
    };
    const toWestM = distanceM(at("0"), at("9"));
    const toEastM = distanceM(at("0"), at("2"));
    expect(
      toWestM,
      "broken fixture: the two 220 m distances must be the identical number",
    ).toBe(toEastM);

    const result = formGroups(users, SPEC_PARAMETERS);
    expect(result).toStrictEqual({
      groups: [
        { formationDistanceM: 50, members: [founding("1"), founding("9")] },
        {
          formationDistanceM: 50,
          members: [joined("0", 400), founding("2"), founding("3")],
        },
      ],
      unplacedUserIds: [],
      outForWidthUserIds: [],
    });
  });

  it("spec 001 case 15: same input, same output", () => {
    const inputs = {
      "case 5": case5Users(),
      "case 6": case6Users(),
      "case 11": case11Users(),
      "case 14": case14Users(),
    };
    for (const [name, users] of Object.entries(inputs)) {
      const given = formGroups(users, SPEC_PARAMETERS);
      const reversed = formGroups([...users].reverse(), SPEC_PARAMETERS);
      expect(reversed, name).toStrictEqual(given);
    }
    const case5 = formGroups(case5Users(), SPEC_PARAMETERS);
    expect(idsOf(case5, 0).slice(0, 2)).toStrictEqual(["10", "9"]);
  });
});

describe("calculation 2: parameters", () => {
  const twoUsers = [user("a", onLine(0)), user("b", onLine(600))];

  /**
   * Asserts a refusal on an empty input, which shows the check comes before the
   * users are read, and then on two users. A calculation that skipped the check
   * would loop while building its search distances for two of case 16's values,
   * `WIDEN_FACTOR` 1 and `LINK_DISTANCE` 0, and the test would hang. For the other
   * four it would return normally, and the first assertion would fail.
   */
  function expectRefused(parameters: GroupParameters): void {
    expect(() => formGroups([], parameters)).toThrow(InvalidParameterError);
    expect(() => formGroups(twoUsers, parameters)).toThrow(
      InvalidParameterError,
    );
  }

  it("spec 001 case 16: refused", () => {
    expectRefused({ ...SPEC_PARAMETERS, widenFactor: 1 });
    expectRefused({ ...SPEC_PARAMETERS, widenFactor: Number.NaN });
    expectRefused({ ...SPEC_PARAMETERS, linkDistanceM: 0 });
    expectRefused({ ...SPEC_PARAMETERS, reachLimitM: 49 });
    expectRefused({ ...SPEC_PARAMETERS, minRoomSize: 1 });
    expectRefused({ ...SPEC_PARAMETERS, minRoomSize: 2.5 });

    expect(() => eligibleUsers([], 0, 0)).toThrow(InvalidParameterError);
    expect(() =>
      eligibleUsers([{ userId: "a", position: ORIGIN, receivedAtMs: 0 }], 0, 0),
    ).toThrow(InvalidParameterError);

    expect(() =>
      formGroups(
        [user("a", ORIGIN), user("b", onLine(10)), user("a", onLine(20))],
        SPEC_PARAMETERS,
      ),
    ).toThrow(RepeatedUserError);
  });

  // Not a numbered case: a user id is kept out of an error's message (docs/CONVENTIONS.md, section 6).
  it("keeps the repeated user id out of the message and in the field", () => {
    const secretId = "user-id-7f3a";
    let caught: unknown = null;
    try {
      formGroups(
        [user(secretId, ORIGIN), user(secretId, onLine(10))],
        SPEC_PARAMETERS,
      );
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(RepeatedUserError);
    if (caught instanceof RepeatedUserError) {
      expect(caught.message).not.toContain(secretId);
      expect(caught.userId).toBe(secretId);
    }
  });

  it("spec 001 case 17: first search capped", () => {
    // The width limit may be no more than the reach, so it is lowered with it.
    const capped: GroupParameters = {
      minRoomSize: 2,
      linkDistanceM: 50,
      reachLimitM: 80,
      widenFactor: 2,
      roomWidthLimitM: 80,
      roomWidthMarginM: 5,
    };
    expect(
      formGroups([user("a", onLine(0)), user("b", onLine(70))], capped),
    ).toStrictEqual({
      groups: [
        { formationDistanceM: 80, members: [founding("a"), founding("b")] },
      ],
      unplacedUserIds: [],
      outForWidthUserIds: [],
    });
    expect(
      formGroups([user("a", onLine(0)), user("b", onLine(90))], capped),
    ).toStrictEqual({
      groups: [],
      unplacedUserIds: ["a", "b"],
      outForWidthUserIds: [],
    });
  });

  // Not a numbered case: the spec requires every parameter to be finite. Without
  // the check an infinite reach limit would still finish, but only after about a
  // thousand passes, when the doubling search distance overflows to infinity.
  it("refuses a parameter that is not finite", () => {
    expectRefused({
      ...SPEC_PARAMETERS,
      reachLimitM: Number.POSITIVE_INFINITY,
    });
    expectRefused({
      ...SPEC_PARAMETERS,
      linkDistanceM: Number.POSITIVE_INFINITY,
      reachLimitM: Number.POSITIVE_INFINITY,
    });
    expectRefused({
      ...SPEC_PARAMETERS,
      widenFactor: Number.POSITIVE_INFINITY,
    });
    expectRefused({
      ...SPEC_PARAMETERS,
      minRoomSize: Number.POSITIVE_INFINITY,
    });
    expect(() => eligibleUsers([], 0, Number.POSITIVE_INFINITY)).toThrow(
      InvalidParameterError,
    );
  });

  // Not a numbered case: "within d" counts equal, and every case keeps 1 m away from a threshold.
  it("counts a distance exactly equal to the link distance as within it", () => {
    const a = user("a", ORIGIN);
    const b = user("b", positionAt(ORIGIN, 60, 30));
    const exactM = distanceM(a.position, b.position);
    const result = formGroups([a, b], {
      ...SPEC_PARAMETERS,
      linkDistanceM: exactM,
    });
    expect(result.groups[0]?.formationDistanceM).toBe(exactM);
    expect(result.unplacedUserIds).toStrictEqual([]);
  });

  // Not a numbered case: "within d" counts equal when a user joins a group, too.
  // The reach limit is set to the measured distance, so the first search distance
  // is exactly that number: min(50 × 2, it). The width limit may be no more than
  // the reach, so it is set to the same number with no margin, and F2 stands on
  // F's own spot, so that the group is exactly that wide and no wider.
  it("counts a founding member exactly at the search distance as within it", () => {
    const foundingMember = user("F", ORIGIN);
    const other = user("F2", ORIGIN);
    const joiner = user("J", positionAt(ORIGIN, 80, 30));
    const exactM = distanceM(joiner.position, foundingMember.position);
    expect(
      distanceM(joiner.position, other.position),
      "broken fixture: F and F2 are the same distance from J",
    ).toBe(exactM);
    const result = formGroups([foundingMember, other, joiner], {
      ...SPEC_PARAMETERS,
      reachLimitM: exactM,
      roomWidthLimitM: exactM,
      roomWidthMarginM: 0,
    });
    expect(result).toStrictEqual({
      groups: [
        {
          formationDistanceM: 50,
          members: [founding("F"), founding("F2"), joined("J", exactM)],
        },
      ],
      unplacedUserIds: [],
      outForWidthUserIds: [],
    });
  });

  // Not a numbered case: the starting values the server and the sandbox use are the spec's.
  it("starts from spec 001's values", () => {
    expect(STARTING_GROUP_PARAMETERS).toStrictEqual(SPEC_PARAMETERS);
  });

  // Not a numbered case: every case runs MIN_ROOM_SIZE 2, so this one shows the
  // parameter is read. By hand: no pair of 0, 40 and 190 m is a group of 3 at 50
  // (only 0 and 40 link) or at 100; at 200 all three link.
  it("forms a group only when it reaches MIN_ROOM_SIZE", () => {
    const result = formGroups(
      [user("a", onLine(0)), user("b", onLine(40)), user("c", onLine(190))],
      { ...SPEC_PARAMETERS, minRoomSize: 3 },
    );
    expect(result).toStrictEqual({
      groups: [
        {
          formationDistanceM: 200,
          members: [founding("a"), founding("b"), founding("c")],
        },
      ],
      unplacedUserIds: [],
      outForWidthUserIds: [],
    });
  });

  // Not a numbered case: every case runs WIDEN_FACTOR 2, so this one shows the
  // parameter is read. By hand: the search distances are 150, 450 and 1000, and
  // two users 300 m apart first link at 450.
  it("widens the search by WIDEN_FACTOR", () => {
    const result = formGroups([user("a", onLine(0)), user("b", onLine(300))], {
      ...SPEC_PARAMETERS,
      widenFactor: 3,
    });
    expect(result).toStrictEqual({
      groups: [
        { formationDistanceM: 450, members: [founding("a"), founding("b")] },
      ],
      unplacedUserIds: [],
      outForWidthUserIds: [],
    });
  });

  // Not a numbered case: the output is immutable.
  it("returns a frozen result", () => {
    const result = formGroups(case5Users(), SPEC_PARAMETERS);
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.groups)).toBe(true);
    expect(Object.isFrozen(result.groups[0])).toBe(true);
    expect(Object.isFrozen(result.groups[0]?.members)).toBe(true);
    expect(Object.isFrozen(result.groups[0]?.members[0])).toBe(true);
    expect(Object.isFrozen(result.unplacedUserIds)).toBe(true);
  });
});

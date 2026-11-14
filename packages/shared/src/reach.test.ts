/**
 * Tests of the room's reach: its settings, the privacy grid, rounding up to a
 * step, and the reach from one member over the others' squares.
 */

import { describe, expect, it } from "vitest";
import { distanceM, positionAt, type Position } from "./position.ts";
import {
  cellCentre,
  checkReachSettings,
  roomReachM,
  roundUpToStep,
  type ReachSettings,
} from "./reach.ts";
import { InvalidParameterError } from "./refusal.ts";

const HERE: Position = { lat: 48.8566, lng: 2.3522 };

const SETTINGS: ReachSettings = {
  reachStepM: 50,
  privacyCellM: 100,
  reachCapM: 1_000,
};

/** The positions the grid is tested at: the equator, a mid latitude, the far south, and beside the antimeridian in the north. */
const GRID_SPOTS: readonly (readonly [string, Position])[] = [
  ["the equator", { lat: 0, lng: 0 }],
  ["a mid latitude", HERE],
  ["the far south", { lat: -66.5, lng: -70.1 }],
  ["beside the antimeridian", { lat: 64.2, lng: 179.9999 }],
];

describe("checkReachSettings", () => {
  it("takes the starting settings and the bounds", () => {
    expect(() => {
      checkReachSettings(SETTINGS);
    }).not.toThrow();
    expect(() => {
      checkReachSettings({ reachStepM: 1, privacyCellM: 1, reachCapM: 1_000 });
    }).not.toThrow();
    expect(() => {
      checkReachSettings({
        reachStepM: 1_000,
        privacyCellM: 1_000,
        reachCapM: 1_000,
      });
    }).not.toThrow();
  });

  it.each([
    ["a step of 0", { reachStepM: 0 }, "REACH_STEP_M", "0"],
    ["a negative step", { reachStepM: -50 }, "REACH_STEP_M", "-50"],
    ["a fractional step", { reachStepM: 2.5 }, "REACH_STEP_M", "2.5"],
    [
      "a step above the largest safe whole number",
      { reachStepM: 2 ** 53 },
      "REACH_STEP_M",
      "9007199254740992",
    ],
    [
      "a step that is not a number",
      { reachStepM: NaN },
      "REACH_STEP_M",
      "not a number",
    ],
    ["a square of 0", { privacyCellM: 0 }, "PRIVACY_CELL_M", "0"],
    ["a fractional square", { privacyCellM: 12.5 }, "PRIVACY_CELL_M", "12.5"],
    [
      "a square above the largest safe whole number",
      { privacyCellM: 2 ** 53 },
      "PRIVACY_CELL_M",
      "9007199254740992",
    ],
    [
      "a step that does not divide the cap",
      { reachStepM: 300 },
      "REACH_STEP_M",
      "300",
    ],
    [
      "a square larger than the cap",
      { privacyCellM: 1_001 },
      "PRIVACY_CELL_M",
      "1001",
    ],
    [
      "a step above the largest safe whole number that divides a cap as large",
      { reachStepM: 2 ** 53, privacyCellM: 1, reachCapM: 2 ** 54 },
      "REACH_STEP_M",
      "9007199254740992",
    ],
    [
      "a square above the largest safe whole number under a cap as large",
      { reachStepM: 1, privacyCellM: 2 ** 53, reachCapM: 2 ** 54 },
      "PRIVACY_CELL_M",
      "9007199254740992",
    ],
  ])("refuses %s, naming it and its value", (_label, change, name, value) => {
    const settings = { ...SETTINGS, ...change };
    expect(() => {
      checkReachSettings(settings);
    }).toThrow(InvalidParameterError);
    expect(() => {
      checkReachSettings(settings);
    }).toThrow(new RegExp(`^${name}.*${value}`, "u"));
  });
});

describe("cellCentre", () => {
  it.each(GRID_SPOTS)(
    "at %s, is within half a square's diagonal of the position, and is its own square's centre",
    (_label, position) => {
      for (const cellM of [100, 250]) {
        const centre = cellCentre(position, cellM);
        expect(distanceM(position, centre)).toBeLessThanOrEqual(
          (cellM * Math.SQRT2) / 2 + 1,
        );
        expect(cellCentre(centre, cellM)).toEqual(centre);
      }
    },
  );

  it.each(GRID_SPOTS)(
    "at %s, gives one centre for every position in one square, and another for the next square",
    (_label, position) => {
      const centre = cellCentre(position, 100);
      // A square is at least 100 m wide at its middle, so 45 m east or west
      // of its centre is still in it.
      const inside = [
        ...[0, 45, 90, 135, 180, 225, 270, 315].map((bearing) =>
          positionAt(centre, 30, bearing),
        ),
        positionAt(centre, 45, 90),
        positionAt(centre, 45, 270),
      ];
      for (const near of inside) {
        expect(cellCentre(near, 100)).toEqual(centre);
      }
      expect(cellCentre(positionAt(centre, 100, 0), 100)).not.toEqual(centre);
      expect(cellCentre(positionAt(centre, 100, 90), 100)).not.toEqual(centre);
    },
  );

  it("gives a different square for a different square size", () => {
    expect(cellCentre(HERE, 100)).not.toEqual(cellCentre(HERE, 1_000));
  });

  it.each([10, 23])(
    "puts longitude 180 in the same square as -180 at latitude %d",
    (lat) => {
      expect(cellCentre({ lat, lng: 180 }, 100)).toEqual(
        cellCentre({ lat, lng: -180 }, 100),
      );
    },
  );

  it("gives a centre on the earth at either pole", () => {
    for (const lat of [90, -90]) {
      const centre = cellCentre({ lat, lng: 0 }, 100);
      expect(Math.abs(centre.lat)).toBeLessThanOrEqual(90);
      expect(Math.abs(centre.lng)).toBeLessThanOrEqual(180);
      expect(distanceM({ lat, lng: 0 }, centre)).toBeLessThan(100);
    }
  });

  it("gives a centre on the earth, within its row, at the north pole's partial row of 1,000 m squares", () => {
    // That row is shorter than a square, so its centre is held under 90 by
    // the latitude's bound, and it is less than a square round, so it is cut
    // into one square by the least column count.
    for (const lng of [0, 179.9, -180]) {
      const centre = cellCentre({ lat: 90, lng }, 1_000);
      expect(centre.lat).toBeLessThanOrEqual(90);
      expect(Number.isFinite(centre.lng)).toBe(true);
      expect(distanceM({ lat: 90, lng }, centre)).toBeLessThan(1_000);
    }
  });
});

describe("roundUpToStep", () => {
  it.each([
    [99.9, 100],
    [100, 100],
    [100.1, 150],
  ])("rounds %d m up to %d m at a step's boundary", (distance, expected) => {
    expect(roundUpToStep(distance, 50, 1_000)).toBe(expected);
  });

  it.each([
    [0, 50],
    [0.1, 50],
    [49.9, 50],
  ])("never gives less than one step: %d m is %d m", (distance, expected) => {
    expect(roundUpToStep(distance, 50, 1_000)).toBe(expected);
  });

  it.each([
    [999.9, 1_000],
    [1_000, 1_000],
    [1_000.1, 1_000],
    [40_000, 1_000],
  ])("never gives more than the cap: %d m is %d m", (distance, expected) => {
    expect(roundUpToStep(distance, 50, 1_000)).toBe(expected);
  });

  it("follows the step it is given", () => {
    expect(roundUpToStep(70, 50, 1_000)).toBe(100);
    expect(roundUpToStep(70, 25, 1_000)).toBe(75);
  });
});

describe("roomReachM", () => {
  it("is null with no other member", () => {
    expect(roomReachM(HERE, [], SETTINGS)).toBeNull();
  });

  it("in a room of 2, measures to the other's square centre, not to the other", () => {
    const other = positionAt(HERE, 120, 90);
    const toCentre = distanceM(HERE, cellCentre(other, 100));
    // The layout is one where the two measures round differently.
    expect(roundUpToStep(distanceM(HERE, other), 50, 1_000)).toBe(150);
    expect(roundUpToStep(toCentre, 50, 1_000)).toBe(200);
    expect(roomReachM(HERE, [other], SETTINGS)).toBe(200);
  });

  it("takes the largest distance to a centre, not the centre of the truly farthest member", () => {
    const truly = positionAt(HERE, 65, 45);
    const nearer = positionAt(HERE, 60, 0);
    expect(distanceM(HERE, truly)).toBeGreaterThan(distanceM(HERE, nearer));
    // The nearer member's square is the farther one: choosing the member
    // first would be told 100 m.
    expect(
      roundUpToStep(distanceM(HERE, cellCentre(truly, 100)), 50, 1_000),
    ).toBe(100);
    expect(roomReachM(HERE, [truly, nearer], SETTINGS)).toBe(150);
    expect(roomReachM(HERE, [nearer, truly], SETTINGS)).toBe(150);
  });

  it("measures from the reader it is given", () => {
    const reader = positionAt(HERE, 500, 200);
    const other = positionAt(reader, 120, 90);
    expect(roomReachM(reader, [other], SETTINGS)).toBe(150);
  });

  it("takes the farthest of a list of 200, in any order", () => {
    const others = Array.from({ length: 200 }, (_, i) =>
      positionAt(HERE, 2 * i, (i * 37) % 360),
    );
    const farthest = Math.max(
      ...others.map((other) => distanceM(HERE, cellCentre(other, 100))),
    );
    const expected = roundUpToStep(farthest, 50, 1_000);
    expect(expected).toBeGreaterThan(300);
    expect(roomReachM(HERE, others, SETTINGS)).toBe(expected);
    expect(roomReachM(HERE, [...others].reverse(), SETTINGS)).toBe(expected);
  });

  it("is one step for two members at one spot, never zero", () => {
    const centre = cellCentre(HERE, 100);
    expect(roomReachM(centre, [centre], SETTINGS)).toBe(50);
  });

  it("follows the step and the square size it is given", () => {
    const other = positionAt(HERE, 120, 90);
    expect(roomReachM(HERE, [other], { ...SETTINGS, reachStepM: 25 })).toBe(
      175,
    );
    expect(
      roomReachM(HERE, [other], { ...SETTINGS, privacyCellM: 1_000 }),
    ).toBe(550);
  });

  it("stops at the cap", () => {
    expect(roomReachM(HERE, [positionAt(HERE, 5_000, 0)], SETTINGS)).toBe(
      1_000,
    );
    expect(
      roomReachM(HERE, [positionAt(HERE, 5_000, 0)], {
        ...SETTINGS,
        reachCapM: 2_000,
      }),
    ).toBe(2_000);
  });
});

/**
 * Tests of the room's reach: the privacy grid, rounding up to a step, and the
 * reach from one member over the others' squares.
 */

import { describe, expect, it } from "vitest";
import { distanceM, positionAt, type Position } from "./position.ts";
import {
  cellCentre,
  roomReachM,
  roundUpToStep,
  type ReachSettings,
} from "./reach.ts";

const HERE: Position = { lat: 48.8566, lng: 2.3522 };

const SETTINGS: ReachSettings = {
  reachStepM: 50,
  privacyCellM: 100,
  reachCapM: 1_000,
};

describe("cellCentre", () => {
  it.each([
    ["the equator", { lat: 0, lng: 0 }],
    ["a mid latitude", HERE],
    ["the far south", { lat: -66.5, lng: -70.1 }],
    ["beside the antimeridian", { lat: 64.2, lng: 179.9999 }],
  ])(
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

  it("gives one centre for every position in one square, and another for the next square", () => {
    const centre = cellCentre(HERE, 100);
    const inside = [0, 45, 90, 135, 180, 225, 270, 315].map((bearing) =>
      positionAt(centre, 30, bearing),
    );
    for (const position of inside) {
      expect(cellCentre(position, 100)).toEqual(centre);
    }
    expect(cellCentre(positionAt(centre, 100, 0), 100)).not.toEqual(centre);
    expect(cellCentre(positionAt(centre, 100, 90), 100)).not.toEqual(centre);
  });

  it("gives a different square for a different square size", () => {
    expect(cellCentre(HERE, 100)).not.toEqual(cellCentre(HERE, 1_000));
  });

  it("puts longitude 180 in the same square as -180", () => {
    expect(cellCentre({ lat: 10, lng: 180 }, 100)).toEqual(
      cellCentre({ lat: 10, lng: -180 }, 100),
    );
  });

  it("gives a centre on the earth at either pole", () => {
    for (const lat of [90, -90]) {
      const centre = cellCentre({ lat, lng: 0 }, 100);
      expect(Math.abs(centre.lat)).toBeLessThanOrEqual(90);
      expect(Math.abs(centre.lng)).toBeLessThanOrEqual(180);
      expect(distanceM({ lat, lng: 0 }, centre)).toBeLessThan(100);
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

/**
 * Tests of the distance function and of the fixture helper built on it.
 */

import { describe, expect, it } from "vitest";
import {
  EARTH_RADIUS_M,
  distanceM,
  positionAt,
  type Position,
} from "./position.ts";

const NULL_ISLAND: Position = { lat: 0, lng: 0 };

/**
 * The largest round-trip error allowed, in metres.
 *
 * Measured over exactly the set the round-trip test runs: 7 origins (one beside
 * the antimeridian), 16 distances from 1 m to 2.5 km, and 48 bearings every 7.5°.
 * The worst error was 7.7e-9 m, 1,100 m from the origin beside the antimeridian.
 * The tolerance sits two orders above that and six below the 1 m margin spec 001
 * keeps between every fixture and any threshold.
 */
const ROUND_TRIP_TOLERANCE_M = 1e-6;

describe("EARTH_RADIUS_M", () => {
  it("is 6,371,000 m, as spec 001 defines distance", () => {
    expect(EARTH_RADIUS_M).toBe(6_371_000);
  });
});

describe("distanceM", () => {
  it("is zero between a position and itself", () => {
    expect(
      distanceM({ lat: 51.5, lng: -0.12 }, { lat: 51.5, lng: -0.12 }),
    ).toBe(0);
  });

  it("measures one degree of latitude as 111,194.9266 m", () => {
    expect(distanceM(NULL_ISLAND, { lat: 1, lng: 0 })).toBeCloseTo(
      111_194.9266,
      4,
    );
    expect(distanceM({ lat: 40, lng: 7 }, { lat: 41, lng: 7 })).toBeCloseTo(
      111_194.9266,
      4,
    );
  });

  it("measures a quarter of the equator as 10,007,543.398 m", () => {
    expect(distanceM(NULL_ISLAND, { lat: 0, lng: 90 })).toBeCloseTo(
      10_007_543.398,
      3,
    );
    expect(distanceM(NULL_ISLAND, { lat: 90, lng: 0 })).toBeCloseTo(
      10_007_543.398,
      3,
    );
  });

  it("is symmetric", () => {
    const a = { lat: 48.8566, lng: 2.3522 };
    const b = { lat: 48.8606, lng: 2.3376 };
    expect(distanceM(a, b)).toBe(distanceM(b, a));
  });
});

describe("positionAt", () => {
  const origins: readonly Position[] = [
    NULL_ISLAND,
    { lat: 30, lng: 10 },
    { lat: 51.5, lng: -0.12 },
    { lat: -45, lng: 170 },
    { lat: 60, lng: 25 },
    { lat: 80, lng: -60 },
    { lat: 0, lng: 179.999 },
  ];
  const distances = [
    1, 2, 5, 10, 40, 50, 80, 100, 150, 220, 400, 800, 1000, 1100, 2000, 2500,
  ];
  const bearings = Array.from({ length: 48 }, (_, i) => i * 7.5);

  it(`reads back within ${String(ROUND_TRIP_TOLERANCE_M)} m of the distance asked for`, () => {
    let worstErrorM = 0;
    for (const origin of origins) {
      for (const d of distances) {
        for (const bearing of bearings) {
          const errorM = Math.abs(
            distanceM(origin, positionAt(origin, d, bearing)) - d,
          );
          worstErrorM = Math.max(worstErrorM, errorM);
        }
      }
    }
    expect(worstErrorM).toBeLessThan(ROUND_TRIP_TOLERANCE_M);
  });

  it("goes north at bearing 0: a higher latitude, the same longitude", () => {
    const placed = positionAt(NULL_ISLAND, 100, 0);
    expect(placed.lat).toBeGreaterThan(0);
    expect(placed.lng).toBe(0);
  });

  it("goes east at bearing 90: a higher longitude", () => {
    expect(positionAt(NULL_ISLAND, 100, 90).lng).toBeGreaterThan(0);
  });

  it("goes south at bearing 180: a lower latitude", () => {
    expect(positionAt(NULL_ISLAND, 100, 180).lat).toBeLessThan(0);
  });

  it("goes west at bearing 270: a lower longitude", () => {
    expect(positionAt(NULL_ISLAND, 100, 270).lng).toBeLessThan(0);
  });

  it("places 220 m due east and due west of latitude 0, longitude 0 at the identical distance", () => {
    const east = distanceM(NULL_ISLAND, positionAt(NULL_ISLAND, 220, 90));
    const west = distanceM(NULL_ISLAND, positionAt(NULL_ISLAND, 220, 270));
    expect(east).toBe(west);
  });
});

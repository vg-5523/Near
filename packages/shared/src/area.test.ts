import { describe, expect, it } from "vitest";
import { areaOf, nearbyBandOf } from "./area.ts";
import { positionAt } from "./position.ts";
import { NEARBY_AREA_M } from "./protocol/nearby.ts";
import { cellCentre } from "./reach.ts";

const MIDDLE = cellCentre({ lat: 48.8566, lng: 2.3522 }, NEARBY_AREA_M);

describe("areaOf", () => {
  it("is one name all over a square and another in the next, whichever way one goes", () => {
    const here = areaOf(MIDDLE, NEARBY_AREA_M);
    for (const bearing of [0, 90, 180, 270]) {
      expect(areaOf(positionAt(MIDDLE, 1_400, bearing), NEARBY_AREA_M)).toBe(
        here,
      );
      expect(
        areaOf(positionAt(MIDDLE, 1_600, bearing), NEARBY_AREA_M),
      ).not.toBe(here);
    }
  });
});

describe("nearbyBandOf", () => {
  it.each([
    [0, "few"],
    [1, "few"],
    [4, "few"],
    [5, "some"],
    [19, "some"],
    [20, "lots"],
    [5_000, "lots"],
  ])("tells %i people as %s", (count, band) => {
    expect(nearbyBandOf(count)).toBe(band);
  });
});

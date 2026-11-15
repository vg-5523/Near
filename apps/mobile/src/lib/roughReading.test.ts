/**
 * Tests of the rule for a rough reading (`docs/specs/008-rough-positions.md`),
 * one per case where the case is the phone's alone, and of the permission's
 * precision as the location library reports it.
 */

import { describe, expect, it } from "vitest";
import {
  judgeReading,
  permissionAnswer,
  type PermissionPrecision,
} from "./roughReading";

/** The spec's `MAX_POSITION_ERROR`. */
const LIMIT_M = 500;

function judge(accuracyM: number | null, precision: PermissionPrecision) {
  return judgeReading({ accuracyM, maxErrorM: LIMIT_M, precision });
}

describe("judgeReading", () => {
  it("spec 008 case 1: a reading good to 30 m is used", () => {
    expect(judge(30, "precise")).toBe("use");
  });

  it("spec 008 case 2: a reading good to 800 m is not used", () => {
    expect(judge(800, "precise")).toBe("tooRough");
  });

  it("spec 008 case 5: a reading good to exactly 500 m is used, one good to 501 m is not", () => {
    expect(judge(500, "precise")).toBe("use");
    expect(judge(501, "precise")).toBe("tooRough");
    expect(judge(500.01, "precise")).toBe("tooRough");
  });

  it("spec 008 case 9: a reading good to 2,000 m is too rough, not a missing position", () => {
    expect(judge(2_000, "precise")).toBe("tooRough");
  });

  it("spec 008 case 11: a reading good to 2,000 m with approximate permission needs precise location", () => {
    expect(judge(2_000, "approximate")).toBe("needsPrecise");
  });

  it("spec 008 rule 5 applies only to a reading that is too rough", () => {
    expect(judge(40, "approximate")).toBe("use");
    expect(judge(500, "approximate")).toBe("use");
  });

  it("spec 008 case 12: a reading with no figure is used, and a figure that is not a number counts as none", () => {
    for (const precision of ["precise", "approximate", "unknown"] as const) {
      expect(judge(null, precision)).toBe("use");
      expect(judge(Number.NaN, precision)).toBe("use");
    }
  });

  it("treats a figure with no end as too rough", () => {
    expect(judge(Number.POSITIVE_INFINITY, "unknown")).toBe("tooRough");
  });

  it("judges a web build's reading by its figure, and never says it needs precise location", () => {
    const web = permissionAnswer({ granted: true });
    expect(web.precision).toBe("unknown");
    expect(judge(25, web.precision)).toBe("use");
    expect(judge(1_500, web.precision)).toBe("tooRough");
    expect(judge(null, web.precision)).toBe("use");
  });
});

describe("permissionAnswer", () => {
  it("reads Android's coarse as approximate, and keeps it granted as the library reports it", () => {
    // With only approximate location allowed, expo-location's
    // getForegroundPermissionsAsync returns the coarse permission, granted,
    // with `android.accuracy` "coarse".
    expect(
      permissionAnswer({ granted: true, android: { accuracy: "coarse" } }),
    ).toEqual({ isGranted: true, precision: "approximate" });
  });

  it("reads Android's fine and iOS's full as precise", () => {
    expect(
      permissionAnswer({ granted: true, android: { accuracy: "fine" } })
        .precision,
    ).toBe("precise");
    expect(
      permissionAnswer({ granted: true, ios: { accuracy: "full" } }).precision,
    ).toBe("precise");
  });

  it("reads iOS's reduced as approximate", () => {
    expect(
      permissionAnswer({ granted: true, ios: { accuracy: "reduced" } })
        .precision,
    ).toBe("approximate");
  });

  it("reads anything else, and an answer with neither field, as unknown", () => {
    expect(
      permissionAnswer({ granted: false, android: { accuracy: "none" } }),
    ).toEqual({ isGranted: false, precision: "unknown" });
    expect(permissionAnswer({ granted: true }).precision).toBe("unknown");
  });
});

describe("judgeReading with a figure the library left out", () => {
  it("spec 008 rule 2: a figure that arrives as undefined is no figure, and the reading is used", () => {
    // A library's reading may carry no `accuracy` key at all, whatever its
    // types say: the figure then arrives as undefined.
    const reading: { readonly accuracy?: number | null } = {};
    expect(
      judgeReading({
        accuracyM: reading.accuracy as number | null,
        maxErrorM: LIMIT_M,
        precision: "precise",
      }),
    ).toBe("use");
  });

  it("uses a negative figure, as the library may pass one through raw", () => {
    expect(judge(-1, "precise")).toBe("use");
  });
});

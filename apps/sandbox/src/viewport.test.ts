/**
 * Tests of the canvas geometry: converting between canvas points and positions,
 * zooming, panning and the bound on the view's centre.
 *
 * The expected numbers are worked out by hand from one degree being
 * 6,371,000 × π / 180 = 111,194.92664 m.
 */

import { describe, expect, it } from "vitest";
import {
  panBy,
  toCanvas,
  toPosition,
  zoomAt,
  type Viewport,
} from "./viewport.ts";

/** 800 × 600 px at 2 m per px, centred on latitude 0, longitude 0. */
const VIEW: Viewport = {
  centreEastM: 0,
  centreNorthM: 0,
  metresPerPx: 2,
  widthPx: 800,
  heightPx: 600,
};

describe("toPosition", () => {
  it("puts latitude 0, longitude 0 at the canvas centre", () => {
    const position = toPosition(VIEW, { x: 400, y: 300 });
    expect(position.lat).toBeCloseTo(0, 12);
    expect(position.lng).toBeCloseTo(0, 12);
  });

  it("gives a larger latitude for a smaller y: 50 px up is 100 m north", () => {
    const up = toPosition(VIEW, { x: 400, y: 250 });
    // 100 m / 111,194.92664 m per degree.
    expect(up.lat).toBeCloseTo(0.000899321606, 12);
    expect(up.lng).toBeCloseTo(0, 12);
    expect(toPosition(VIEW, { x: 400, y: 350 }).lat).toBeCloseTo(
      -0.000899321606,
      12,
    );
  });

  it("gives a larger longitude for a larger x: 50 px right is 100 m east", () => {
    expect(toPosition(VIEW, { x: 450, y: 300 }).lng).toBeCloseTo(
      0.000899321606,
      12,
    );
  });
});

describe("toCanvas", () => {
  it("puts 0.001 degrees east 55.597 px right of the centre", () => {
    // 0.001 × 111,194.92664 m = 111.19493 m, at 2 m per px.
    const at = toCanvas(VIEW, { lat: 0, lng: 0.001 });
    expect(at.x).toBeCloseTo(455.597463, 5);
    expect(at.y).toBeCloseTo(300, 9);
  });

  it("returns a position converted to pixels and back to itself", () => {
    const moved: Viewport = {
      ...VIEW,
      centreEastM: 1234,
      centreNorthM: -567,
      metresPerPx: 0.37,
    };
    for (const position of [
      { lat: 0.0123, lng: -0.0456 },
      { lat: -0.004, lng: 0.017 },
      { lat: 0, lng: 0 },
    ]) {
      const back = toPosition(moved, toCanvas(moved, position));
      expect(back.lat).toBeCloseTo(position.lat, 12);
      expect(back.lng).toBeCloseTo(position.lng, 12);
    }
  });
});

describe("zoomAt", () => {
  it("keeps the ground under the anchor where it is", () => {
    // The anchor is 100 px right of the centre, over 200 m east. At 4 m per px
    // that ground is 100 px right of a centre 200 m west.
    const zoomed = zoomAt(VIEW, { x: 500, y: 300 }, 2);
    expect(zoomed.metresPerPx).toBe(4);
    expect(zoomed.centreEastM).toBeCloseTo(-200, 9);
    expect(zoomed.centreNorthM).toBeCloseTo(0, 9);
  });

  it("keeps the ground under an anchor above the centre where it is", () => {
    // The anchor is 100 px above the centre, over 200 m north. At 4 m per px that
    // ground is 100 px above a centre 200 m south: 200 - 100 x 4 = -200.
    const zoomed = zoomAt(VIEW, { x: 400, y: 200 }, 2);
    expect(zoomed.metresPerPx).toBe(4);
    expect(zoomed.centreEastM).toBeCloseTo(0, 9);
    expect(zoomed.centreNorthM).toBeCloseTo(-200, 9);
  });

  it("keeps the centre at its bound when a zoom would carry it past", () => {
    // At the eastern bound, zooming in to 1 m per px about a point 100 px east of
    // the centre would move the centre 100 m further east: 20,100 m.
    const atBound: Viewport = { ...VIEW, centreEastM: 20_000 };
    const zoomed = zoomAt(atBound, { x: 500, y: 300 }, 0.5);
    expect(zoomed.metresPerPx).toBe(1);
    expect(zoomed.centreEastM).toBe(20_000);
  });

  it("stops at the coarsest and the finest scale", () => {
    expect(zoomAt(VIEW, { x: 400, y: 300 }, 1000).metresPerPx).toBe(50);
    expect(zoomAt(VIEW, { x: 400, y: 300 }, 0.0001).metresPerPx).toBe(0.02);
  });
});

describe("panBy", () => {
  it("moves the centre against the pointer: right and up moves it west and south", () => {
    const panned = panBy(VIEW, 10, -5);
    expect(panned.centreEastM).toBe(-20);
    expect(panned.centreNorthM).toBe(-10);
  });

  it("keeps the ground under the pointer as the pointer moves", () => {
    const before = toPosition(VIEW, { x: 450, y: 250 });
    const panned = panBy(VIEW, 30, -40);
    const after = toPosition(panned, { x: 480, y: 210 });
    expect(after.lat).toBeCloseTo(before.lat, 12);
    expect(after.lng).toBeCloseTo(before.lng, 12);
  });

  it("stops the centre 20 km from the origin", () => {
    const far = panBy(VIEW, -1_000_000, 1_000_000);
    expect(far.centreEastM).toBe(20_000);
    expect(far.centreNorthM).toBe(20_000);
    const back = panBy(VIEW, 1_000_000, -1_000_000);
    expect(back.centreEastM).toBe(-20_000);
    expect(back.centreNorthM).toBe(-20_000);
  });
});

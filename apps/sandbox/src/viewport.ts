/**
 * What part of the ground the canvas shows, and the conversion between a point on
 * the canvas and a `Position`.
 *
 * The page works near latitude 0, longitude 0, where a degree of latitude and a
 * degree of longitude are both `EARTH_RADIUS_M × π / 180` metres, so a plain linear
 * map from canvas pixels to degrees keeps the scale true in every direction: within
 * a few kilometres of the origin it is off by less than a ten-millionth. This only
 * places dots and draws the scale. It never decides who is within a distance of
 * whom: every distance the page shows comes from the calculation.
 *
 * Owns: the scale, the centre, and the zoom limits.
 */

import { EARTH_RADIUS_M, type Position } from "@proximity/shared";

const METRES_PER_DEGREE = (EARTH_RADIUS_M * Math.PI) / 180;

/** The finest scale the page zooms to, in metres per CSS pixel. */
const MIN_METRES_PER_PX = 0.02;
/** The coarsest scale the page zooms to, in metres per CSS pixel. */
const MAX_METRES_PER_PX = 50;

/** What the canvas shows: the ground point at its centre and how many metres one CSS pixel covers. */
export interface Viewport {
  /** The centre's distance east of longitude 0, in metres. */
  readonly centreEastM: number;
  /** The centre's distance north of latitude 0, in metres. */
  readonly centreNorthM: number;
  readonly metresPerPx: number;
  readonly widthPx: number;
  readonly heightPx: number;
}

/** A point on the canvas, in CSS pixels from its top-left corner. */
export interface CanvasPoint {
  readonly x: number;
  readonly y: number;
}

/** Where `position` falls on the canvas. */
export function toCanvas(viewport: Viewport, position: Position): CanvasPoint {
  const eastM = position.lng * METRES_PER_DEGREE;
  const northM = position.lat * METRES_PER_DEGREE;
  return {
    x:
      viewport.widthPx / 2 +
      (eastM - viewport.centreEastM) / viewport.metresPerPx,
    y:
      viewport.heightPx / 2 -
      (northM - viewport.centreNorthM) / viewport.metresPerPx,
  };
}

/** The position under a point on the canvas. */
export function toPosition(viewport: Viewport, point: CanvasPoint): Position {
  const eastM =
    viewport.centreEastM +
    (point.x - viewport.widthPx / 2) * viewport.metresPerPx;
  const northM =
    viewport.centreNorthM -
    (point.y - viewport.heightPx / 2) * viewport.metresPerPx;
  return { lat: northM / METRES_PER_DEGREE, lng: eastM / METRES_PER_DEGREE };
}

/** The viewport zoomed by `factor` (above 1 zooms out), keeping the ground under `anchor` where it is. */
export function zoomAt(
  viewport: Viewport,
  anchor: CanvasPoint,
  factor: number,
): Viewport {
  const metresPerPx = Math.min(
    MAX_METRES_PER_PX,
    Math.max(MIN_METRES_PER_PX, viewport.metresPerPx * factor),
  );
  const dx = anchor.x - viewport.widthPx / 2;
  const dy = anchor.y - viewport.heightPx / 2;
  return {
    ...viewport,
    metresPerPx,
    centreEastM:
      viewport.centreEastM + dx * (viewport.metresPerPx - metresPerPx),
    centreNorthM:
      viewport.centreNorthM - dy * (viewport.metresPerPx - metresPerPx),
  };
}

/** The viewport moved so that the ground follows the pointer by `dx`, `dy` CSS pixels. */
export function panBy(viewport: Viewport, dx: number, dy: number): Viewport {
  return {
    ...viewport,
    centreEastM: viewport.centreEastM - dx * viewport.metresPerPx,
    centreNorthM: viewport.centreNorthM + dy * viewport.metresPerPx,
  };
}

/**
 * What part of the ground the canvas shows, and the conversion between a point on
 * the canvas and a `Position`.
 *
 * The page works near latitude 0, longitude 0, where a degree of latitude and a
 * degree of longitude are both `EARTH_RADIUS_M × π / 180` metres, so a plain linear
 * map from canvas pixels to degrees keeps the scale true. North-south it is exact;
 * east-west it is off by one minus the cosine of the latitude, which grows away
 * from the equator. So the view's centre is clamped to `MAX_CENTRE_OFFSET_M` (20 km)
 * east, west, north and south of the origin. There an east-west distance on the
 * page is off by under 5 mm per km; a dot at the edge of a fully zoomed-out view,
 * a few tens of kilometres farther out, by a few centimetres per km.
 *
 * This only places dots and draws the scale. It never decides who is within a
 * distance of whom: every distance the page shows comes from the calculation.
 *
 * Owns: the scale, the centre, the zoom limits and the bound on the centre.
 */

import { EARTH_RADIUS_M, type Position } from "@proximity/shared";

const METRES_PER_DEGREE = (EARTH_RADIUS_M * Math.PI) / 180;

/** The finest scale the page zooms to, in metres per CSS pixel. */
const MIN_METRES_PER_PX = 0.02;
/** The coarsest scale the page zooms to, in metres per CSS pixel. */
const MAX_METRES_PER_PX = 50;

/** The farthest the view's centre goes from the origin, east or west and north or south, in metres. */
const MAX_CENTRE_OFFSET_M = 20_000;

function clampOffset(m: number): number {
  return Math.min(MAX_CENTRE_OFFSET_M, Math.max(-MAX_CENTRE_OFFSET_M, m));
}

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

/** The viewport zoomed by `factor` (above 1 zooms out), keeping the ground under `anchor` where it is, unless that would take the centre past its bound. */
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
    centreEastM: clampOffset(
      viewport.centreEastM + dx * (viewport.metresPerPx - metresPerPx),
    ),
    centreNorthM: clampOffset(
      viewport.centreNorthM - dy * (viewport.metresPerPx - metresPerPx),
    ),
  };
}

/** The viewport moved so that the ground follows the pointer by `dx`, `dy` CSS pixels, stopping where the centre reaches its bound. */
export function panBy(viewport: Viewport, dx: number, dy: number): Viewport {
  return {
    ...viewport,
    centreEastM: clampOffset(viewport.centreEastM - dx * viewport.metresPerPx),
    centreNorthM: clampOffset(
      viewport.centreNorthM + dy * viewport.metresPerPx,
    ),
  };
}

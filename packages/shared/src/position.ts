/**
 * Where a user is, and the spherical geometry every part of the app measures it with.
 *
 * The earth is taken as a sphere of radius 6,371,000 m and all arithmetic is in
 * double precision, as `docs/specs/001-room-clustering.md` defines distance. There is
 * one distance function: the clustering calculations, the fixtures and the sandbox
 * all call `distanceM`, so they never disagree about who is within a threshold.
 *
 * Owns: the earth's radius, the distance between two positions, and placing a
 * position at a distance and bearing from another.
 */

/** The radius of the sphere every distance is measured on, in metres. */
export const EARTH_RADIUS_M = 6_371_000;

/**
 * A point on the earth, in degrees.
 *
 * `lat` is north positive, `lng` east positive. Libraries that use `[lng, lat]`
 * order are converted at their own boundary.
 */
export interface Position {
  readonly lat: number;
  readonly lng: number;
}

const RADIANS_PER_DEGREE = Math.PI / 180;

function toRadians(degrees: number): number {
  return degrees * RADIANS_PER_DEGREE;
}

function toDegrees(radians: number): number {
  return radians / RADIANS_PER_DEGREE;
}

/**
 * The great-circle distance between two positions, in metres, by the haversine formula.
 *
 * It is symmetric, and zero for the same position.
 */
export function distanceM(a: Position, b: Position): number {
  const latA = toRadians(a.lat);
  const latB = toRadians(b.lat);
  const sinHalfDLat = Math.sin((latB - latA) / 2);
  const sinHalfDLng = Math.sin(toRadians(b.lng - a.lng) / 2);
  const h =
    sinHalfDLat * sinHalfDLat +
    Math.cos(latA) * Math.cos(latB) * sinHalfDLng * sinHalfDLng;
  // Rounding can push h a hair above 1 for nearly antipodal positions.
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(Math.min(1, h)));
}

/**
 * The position reached by travelling `distanceM` metres from `origin` along a great
 * circle that starts at `bearingDeg` degrees clockwise from north.
 *
 * It exists to build test fixtures and sandbox layouts. Read back with `distanceM`,
 * the result is a hair off the distance asked for, so a fixture never sits exactly
 * on a threshold. The longitude is normalised to [-180, 180).
 */
export function positionAt(
  origin: Position,
  distanceM: number,
  bearingDeg: number,
): Position {
  const lat1 = toRadians(origin.lat);
  const lng1 = toRadians(origin.lng);
  const bearing = toRadians(bearingDeg);
  const angular = distanceM / EARTH_RADIUS_M;
  const sinLat2 =
    Math.sin(lat1) * Math.cos(angular) +
    Math.cos(lat1) * Math.sin(angular) * Math.cos(bearing);
  const lat2 = Math.asin(sinLat2);
  const lng2 =
    lng1 +
    Math.atan2(
      Math.sin(bearing) * Math.sin(angular) * Math.cos(lat1),
      Math.cos(angular) - Math.sin(lat1) * sinLat2,
    );
  return { lat: toDegrees(lat2), lng: normaliseLng(toDegrees(lng2)) };
}

/** Brings a longitude into [-180, 180), leaving one already there untouched so it keeps every bit. */
function normaliseLng(lng: number): number {
  if (lng >= 180) {
    return lng - 360;
  }
  if (lng < -180) {
    return lng + 360;
  }
  return lng;
}

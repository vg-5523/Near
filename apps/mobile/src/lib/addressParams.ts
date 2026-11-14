/**
 * Reads a user id and a made-up position from a web page's address:
 * `?user=<id>&lat=<lat>&lng=<lng>`.
 *
 * `user` may come alone; `lat` and `lng` only together. Each value is checked
 * with the protocol's own schema, and one that fails is ignored and listed with
 * the reason, for the debug screen. It imports nothing from React Native or
 * Expo, so it is tested on its own.
 */

import type { Position } from "@proximity/shared";
import { positionSchema, userIdSchema } from "@proximity/shared/protocol";

/** An address parameter that was given and ignored, and why. */
export interface IgnoredParam {
  readonly name: "user" | "lat" | "lng";
  readonly value: string;
  readonly reason: "INVALID" | "WITHOUT_PARTNER";
}

/** What the address said, once checked. */
export interface AddressParams {
  readonly userId: string | null;
  readonly position: Position | null;
  readonly ignored: readonly IgnoredParam[];
}

/** No parameters: what a phone, which has no address, always gets. */
export const NO_ADDRESS_PARAMS: AddressParams = {
  userId: null,
  position: null,
  ignored: [],
};

function toNumber(raw: string): number {
  return raw.trim() === "" ? Number.NaN : Number(raw);
}

/**
 * A position from two typed coordinates, such as the debug screen's fields.
 * Returns `null` when either is not a number or is out of range.
 */
export function parsePositionInput(lat: string, lng: string): Position | null {
  const parsed = positionSchema.safeParse({
    lat: toNumber(lat),
    lng: toNumber(lng),
  });
  return parsed.success ? parsed.data : null;
}

/** Reads the parameters out of a query string such as `?user=a&lat=1&lng=2`. */
export function parseAddressParams(search: string): AddressParams {
  const params = new URLSearchParams(search);
  const ignored: IgnoredParam[] = [];

  let userId: string | null = null;
  const rawUser = params.get("user");
  if (rawUser !== null) {
    if (userIdSchema.safeParse(rawUser).success) {
      userId = rawUser;
    } else {
      ignored.push({ name: "user", value: rawUser, reason: "INVALID" });
    }
  }

  let position: Position | null = null;
  const rawLat = params.get("lat");
  const rawLng = params.get("lng");
  if (rawLat !== null && rawLng !== null) {
    position = parsePositionInput(rawLat, rawLng);
    if (position === null) {
      ignored.push({ name: "lat", value: rawLat, reason: "INVALID" });
      ignored.push({ name: "lng", value: rawLng, reason: "INVALID" });
    }
  } else if (rawLat !== null) {
    ignored.push({ name: "lat", value: rawLat, reason: "WITHOUT_PARTNER" });
  } else if (rawLng !== null) {
    ignored.push({ name: "lng", value: rawLng, reason: "WITHOUT_PARTNER" });
  }

  return { userId, position, ignored };
}

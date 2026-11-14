/**
 * The public surface of `@proximity/shared`: everything the apps may import from it.
 *
 * The package is pure. It imports no platform, does no I/O, reads no clock and uses
 * no randomness, so the server, the mobile app and the sandbox can all load it.
 *
 * Extend: export each new module's public names here, one line per module.
 */

export {
  EARTH_RADIUS_M,
  distanceM,
  positionAt,
  type Position,
} from "./position.ts";
export {
  eligibleUsers,
  type EligibleUser,
  type PositionReport,
} from "./eligibility.ts";
export {
  STARTING_GROUP_PARAMETERS,
  checkGroupParameters,
  formGroups,
  type Group,
  type GroupParameters,
  type GroupsResult,
  type Member,
} from "./groups.ts";
export { InvalidParameterError, RepeatedUserError } from "./refusal.ts";
export { compareUserIds } from "./user-order.ts";

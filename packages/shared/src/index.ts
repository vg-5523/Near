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
  formGroups,
  formGroupsCounted,
  formGroupsWith,
  type Group,
  type GroupParameters,
  type GroupsResult,
  type Member,
  type RoomsNow,
} from "./groups.ts";
export { PAIR_TABLE_MAX_USERS } from "./pair-distances.ts";
export { farthestPair, partedPairs } from "./group-views.ts";
export { InvalidParameterError, RepeatedUserError } from "./refusal.ts";
export { countCodePoints } from "./code-points.ts";
export { holdsUnshownCharacter } from "./shown-text.ts";
export {
  STARTING_PRIVACY_CELL_M,
  STARTING_REACH_STEP_M,
  cellCentre,
  checkReachSettings,
  roomReachM,
  type ReachSettings,
} from "./reach.ts";
export { areaOf, nearbyBandOf } from "./area.ts";
export { isInShoutReach } from "./shout-reach.ts";
export { evenSplitKeeper } from "./even-split.ts";
export {
  STARTING_ROOM_SETTINGS,
  advanceRooms,
  checkRoomSettings,
  initialRoomState,
  needsCalculation,
  roomOfUser,
  type Destination,
  type Hold,
  type JoinedRoomChange,
  type RoomChange,
  type RoomRecord,
  type RoomReport,
  type RoomSettings,
  type RoomStepInput,
  type RoomStepResult,
  type RoomStepState,
  type UserRoomChange,
} from "./room-step.ts";
export {
  roomMoves,
  type EndedRoomMove,
  type RoomMoves,
  type UserMove,
} from "./room-moves.ts";

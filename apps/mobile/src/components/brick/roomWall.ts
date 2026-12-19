/**
 * How the room's wall is built for a number of people, and whether the bar at
 * the top of a room has space for it. The room's call sign is always read in
 * full: where the keys beside it leave too little, the wall gives way.
 */

import { ROOM_BAR, WALLS } from "../../theme/parts/brick";

/** The most people the wall has a brick for. */
const WALL_HOLDS = 300;

/** A wall's measures. */
export interface WallForm {
  /** How many of the people have a brick. */
  readonly people: number;
  /** How many bricks high it is. */
  readonly high: number;
  /** One brick's side. */
  readonly brick: number;
  /** From one brick's edge to the next brick's. */
  readonly pitch: number;
  readonly width: number;
  readonly height: number;
}

/** The wall of a room with `count` people in it. */
export function wallForm(count: number): WallForm {
  const people = Math.min(count, WALL_HOLDS);
  const { high, brick, gap } =
    WALLS.find(({ most }) => people <= most) ?? WALLS[2];
  const pitch = brick + gap;
  return {
    people,
    high,
    brick,
    pitch,
    width: Math.ceil(people / high) * pitch - gap,
    height: high * pitch - gap,
  };
}

/** Whether the wall stands beside the longest call sign and the keys that are there. */
export function hasWallSpace({
  count,
  windowWidth,
  fontScale,
  hasPollsKey,
  hasShoutKey,
}: {
  readonly count: number;
  readonly windowWidth: number;
  readonly fontScale: number;
  readonly hasPollsKey: boolean;
  readonly hasShoutKey: boolean;
}): boolean {
  const { barPadX, barGap, roomGap, nameWidth, pollsWidth, shoutWidth } =
    ROOM_BAR;
  const keys =
    (hasPollsKey ? barGap + pollsWidth * fontScale : 0) +
    (hasShoutKey ? barGap + shoutWidth : 0);
  const left = windowWidth - 2 * barPadX - keys - nameWidth * fontScale;
  return wallForm(count).width + roomGap <= left;
}

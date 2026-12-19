/**
 * The measures of everything that moves on the room page. A brick has weight:
 * it falls fast, gives a little as it lands, and is still. A key goes down at
 * once and springs back. A page comes up from the foot and goes back down.
 */

/** How long each movement takes, in milliseconds. */
export const MOTION_MS = {
  fall: 380,
  drop: 460,
  hop: 620,
  rise: 300,
  pop: 260,
  bump: 280,
  pageIn: 340,
  pageOut: 220,
  pushIn: 300,
  keyDown: 60,
  keyUp: 240,
  grow: 460,
  slide: 220,
  fade: 180,
  search: 2100,
  glide: 420,
} as const;

/** How far each movement starts from its place, in density-independent pixels, or as a share of the thing's own height; under 0 is above. */
export const MOTION_FROM = {
  fall: -30,
  drop: -54,
  hop: -72,
  rise: 30,
  square: "-220%",
} as const;

/** How long one thing waits for the one before it. */
export const MOTION_EVERY_MS = {
  mark: 70,
  square: 55,
  member: 28,
  ring: 190,
} as const;

/** When each thing on the first page comes, from when the page opens: its bands from the lowest up, as bricks are laid, then the key and the sign on it. */
export const LANDING_FALLS = {
  firstMs: 300,
  everyMs: 100,
  keyMs: 660,
  signMs: 960,
} as const;

/** The most members whose bricks fall as their page opens: those on the first screen. */
export const MEMBERS_FALLING = 18;

/** The most people whose bricks move in the top bar's wall. */
export const WALL_MOVING = 48;

/** A room forming: how long its people's bricks take to come, all of them, the most one waits for another, and how long the wall stands. */
export const FORMING = { withinMs: 900, everyMs: 110, standsMs: 1500 } as const;

/** How faint a place is between two passes of the search. */
export const SEARCH_FAINT = 0.45;

/** How much taller the conversation may grow at once and still glide to its newest line. */
export const GLIDE_MOST = 640;

/** How long a line is new: one drawn later than this after it came just stands there. */
export const NEW_FOR_MS = 700;

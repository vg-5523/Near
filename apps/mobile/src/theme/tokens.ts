/**
 * Every colour, size and spacing the app uses.
 *
 * It is the only file in the app where a colour is written. Components take
 * their look from here, so the whole look changes in one place.
 *
 * It holds two sets. The first, from `colors` to `maxMemberListHeight`, is the
 * plain look. The second, from `Palette` on, is the look called Lineage: what
 * two parts or a pure rule share (the palettes, the type roles, the strokes and
 * turned corners, the page's scale, the drawings' geometry, the motion times and
 * the look's switches). One part's own paddings and fixed sizes are not here:
 * they are in that part's measures file under `theme/parts/`.
 *
 * Lineage's values are its mockup's, whose folder `docs/DECISIONS.md` names
 * under "The look is Lineage". In the comments here a selector such as
 * `.e-text` is one of that folder's stylesheet, `direction.css`; "the notes"
 * are its `NOTES.md` and "the script" its `direction.js`. `tokens.test.ts`
 * holds every colour, role and the notes' contrast ratios.
 *
 * Extend: add a token here, then use it by name.
 */

/** The app's colours. */
export const colors = {
  background: "#ffffff",
  surface: "#f2f4f7",
  text: "#101828",
  textMuted: "#475467",
  primary: "#1d4ed8",
  primaryText: "#ffffff",
  disabled: "#98a2b3",
  border: "#d0d5dd",
  warning: "#b54708",
  warningSurface: "#fffaeb",
  danger: "#b42318",
  success: "#067647",
} as const;

/** Spacing, in density-independent pixels. */
export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const;

/** Text sizes, in density-independent pixels. */
export const fontSize = {
  caption: 12,
  body: 15,
  title: 22,
} as const;

/** Corner radii, in density-independent pixels. */
export const radius = {
  sm: 6,
  md: 10,
} as const;

/** The widest a screen's content grows, so a wide browser window stays readable. */
export const maxContentWidth = 640;

/** The tallest a multiline field grows before it scrolls, in density-independent pixels. */
export const maxFieldHeight = 132;

/** The smallest touch target, in density-independent pixels. */
export const minTouchSize = 44;

/** Text weights. */
export const fontWeight = {
  strong: "600",
} as const;

/** Border widths, in density-independent pixels. */
export const borderWidth = {
  thin: 1,
} as const;

/** How opaque a control is while it is pressed. */
export const pressedOpacity = 0.8;

/** The tallest the chat screen's member list grows before it scrolls, in density-independent pixels. */
export const maxMemberListHeight = 96;

/**
 * One appearance of Lineage: every colour it draws with, by its job.
 *
 * Each key is the stylesheet's `--e-<key>` property, and `person0` to `person2`
 * are its `--e-p0` to `--e-p2`; `shadow` is the sheet's `box-shadow` colour. A
 * theme is one more object of this type. No component reads a palette from
 * here: it reads the one in force through the theme.
 */
export interface Palette {
  /** The ground. */
  readonly paper: string;
  /** Cards, sheets, keys and strips. */
  readonly raised: string;
  /** Text, figures, controls, and the reader's own bricks and knot. */
  readonly ink: string;
  /** Secondary text, a quiet Send, away, and the pile's courses and outlines, a dropped message's included. */
  readonly grey: string;
  /** Ticks, the dotted thread, a former room's line, and off outlines. */
  readonly faint: string;
  /** Separators, which carry no meaning. */
  readonly rule: string;
  /** The room's own colour, brass: its line, gauge, age and name. Never a person's. */
  readonly line: string;
  /** The figure colour of a member whose number is 0 mod 3: teal, the lightest. */
  readonly person0: string;
  /** The figure colour of a member whose number is 1 mod 3: crimson, the darkest. */
  readonly person1: string;
  /** The figure colour of a member whose number is 2 mod 3: blue, between. */
  readonly person2: string;
  /** What lies over the page behind a sheet. */
  readonly dim: string;
  /** A sheet's one shadow. */
  readonly shadow: string;
}

/** Lineage's two appearances, light and dark. */
export const PALETTES: { readonly light: Palette; readonly dark: Palette } = {
  light: {
    paper: "#F6F6F6",
    raised: "#FFFFFF",
    ink: "#151515",
    grey: "#5C5C5C",
    faint: "#8A8A8A",
    rule: "#DCDCDC",
    line: "#8A6514",
    person0: "#2D9D81",
    person1: "#B33456",
    person2: "#3C78C7",
    dim: "rgba(21, 21, 21, 0.42)",
    shadow: "rgba(0, 0, 0, 0.18)",
  },
  dark: {
    paper: "#171717",
    raised: "#222222",
    ink: "#EBEBEB",
    grey: "#A6A6A6",
    faint: "#747474",
    rule: "#2C2C2C",
    line: "#D2A64E",
    person0: "#32957D",
    person1: "#C3385D",
    person2: "#447AC1",
    dim: "rgba(0, 0, 0, 0.6)",
    shadow: "rgba(0, 0, 0, 0.18)",
  },
};

/**
 * The face a type role is set in: "fact" is Overpass, for facts, names and
 * controls; "read" is the phone's own face, for what people write.
 */
export type TypeFace = "fact" | "read";

/**
 * The family name the Overpass font file is loaded under and named by, the
 * family the file names itself. Every module that loads the font or sets text
 * in the "fact" face uses this one string.
 */
export const FACT_FONT_FAMILY = "Overpass";

/** A weight Lineage sets text in. Overpass is variable; these are the weights it is drawn at. */
export type TypeWeight = 400 | 500 | 600 | 700 | 800 | 900;

/** How one kind of text is set, in density-independent pixels. */
export interface TypeRole {
  readonly face: TypeFace;
  readonly size: number;
  /** The line height. */
  readonly line: number;
  readonly weight: TypeWeight;
  /** Extra space between letters, as a fraction of the size; none when absent. */
  readonly trackingEm?: number;
  /** The most the role grows to at a large text size; it grows with the text when absent. */
  readonly largest?: { readonly size: number; readonly line: number };
}

/**
 * Every kind of text Lineage sets, by its job.
 *
 * There is one role for every `font` the stylesheet declares that the script
 * draws; each comment names the selector it is. The stylesheet also declares
 * `.e-life-text`, `.e-empty-head-ended`, `.e-nearest-dist`, `.e-nearest-count`
 * and `.e-rename-new .e-own-name`, which nothing draws, so they have no role.
 * Two roles with
 * the same numbers are two jobs, kept apart so that one can move without the
 * other.
 */
export const TYPE = {
  /** A message's text: `.e-text`. */
  message: { face: "read", size: 16, line: 22, weight: 400 },
  /** A message's text in a room of more than `PAGE.denseOver`: `.e-text-dense`. */
  messageDense: { face: "read", size: 15, line: 20, weight: 400 },
  /** The name over a message: `.e-sender`. */
  sender: { face: "fact", size: 14, line: 19, weight: 700 },
  /** The name set inline in a dense room: `.e-inline-name`. */
  senderInline: { face: "fact", size: 14, line: 20, weight: 700 },
  /** The time on a first message and after a silence: `.e-time`. */
  time: { face: "fact", size: 12.5, line: 19, weight: 500 },
  /** The state under the reader's own message: `.e-status-text`. */
  status: { face: "fact", size: 12.5, line: 17, weight: 500 },
  /** That state when the message failed: `.e-status-notDelivered`, `.e-status-refused`. */
  statusFailed: { face: "fact", size: 12.5, line: 17, weight: 700 },
  /** The room's name in the top bar: `.e-room-name`. */
  roomName: { face: "fact", size: 16, line: 20, weight: 800, trackingEm: 0.01 },
  /** The room's age in the top bar: `.e-age`. */
  roomAge: { face: "fact", size: 13, line: 15, weight: 600 },
  /** The reach row, when it is shown: `.e-facts`. */
  reach: { face: "fact", size: 12.5, line: 16, weight: 500 },
  /** "Getting another name…" under the name key, the smallest text: `.e-asking`. */
  asking: { face: "fact", size: 12, line: 15, weight: 500 },
  /** "You are … here." in the name key: `.e-you-are`. */
  keySentence: { face: "fact", size: 13.5, line: 17, weight: 400 },
  /** The reader's name inside that sentence: `.e-you-are .e-own-name`. */
  keySentenceName: { face: "fact", size: 13.5, line: 17, weight: 700 },
  /** The name alone in the name key, at a large text scale: `.e-name-alone`. */
  keyName: { face: "fact", size: 14, line: 17, weight: 700 },
  /** The count of members here, in the members key: `.e-counts .e-here`. */
  keyCount: { face: "fact", size: 13, line: 15, weight: 700 },
  /** The count of members away, in the members key: `.e-counts .e-away`. */
  keyCountAway: { face: "fact", size: 13, line: 15, weight: 500 },
  /** An arrival, a departure or a merge in the conversation: `.e-change-text`. */
  quietRow: { face: "fact", size: 13, line: 17, weight: 500 },
  /** The change card's sentence: `.e-card-text`. */
  card: { face: "fact", size: 14, line: 19, weight: 500 },
  /** The standing strip: `.e-strip-text`. */
  strip: { face: "fact", size: 13, line: 18, weight: 500 },
  /** The standing strip when offline or opened elsewhere: `.e-strip-warning`, `.e-strip-danger`. */
  stripStrong: { face: "fact", size: 13, line: 18, weight: 700 },
  /** A primary press's word, Send's included: `.e-btn1-label`, `.e-send-label`. */
  keyPrimary: { face: "fact", size: 15, line: 18, weight: 700 },
  /** A secondary press's word: `.e-btn2-label`. */
  keySecondary: { face: "fact", size: 14, line: 18, weight: 700 },
  /** The "new messages" key's word: `.e-below-label`. */
  newMessages: { face: "fact", size: 14, line: 18, weight: 700 },
  /** The composer's draft and its hint: `.e-draft`, `.e-hint`. */
  draft: { face: "read", size: 16, line: 22, weight: 400 },
  /** The composer's reason it cannot send: `.e-hint-why`. */
  hintWhy: { face: "fact", size: 13, line: 18, weight: 500 },
  /** The sentence of a room with no messages: `.e-none-text`. */
  noMessages: { face: "fact", size: 14, line: 20, weight: 400 },
  /** A new name in a line of the room's life: `.e-life-new`. */
  lifeName: { face: "fact", size: 14, line: 18, weight: 700 },
  /** A person's old name, struck: `.e-struck`. */
  struck: { face: "fact", size: 14, line: 18, weight: 500 },
  /** A room's old name, struck: `.e-struck-room`. */
  struckRoom: { face: "fact", size: 14, line: 18, weight: 700 },
  /** A person's new name beside an old one: `.e-swap-name`. */
  swapName: { face: "fact", size: 15, line: 18, weight: 700 },
  /** A room's new name beside an old one: `.e-card .e-room-name`. */
  swapRoomName: {
    face: "fact",
    size: 15,
    line: 18,
    weight: 800,
    trackingEm: 0.01,
  },
  /** The headline of a page with no room, the page for a room that ended included: `.e-empty-head`. */
  stateHeadline: { face: "fact", size: 24, line: 30, weight: 700 },
  /** The sentence under that headline: `.e-empty-sub`. */
  stateSub: { face: "fact", size: 15, line: 21, weight: 500 },
  /** An ended room's name on its stub: `.e-stub-room`. */
  stubRoom: { face: "fact", size: 15, line: 20, weight: 700 },
  /** The reader's old name under an ended room: `.e-stub-name`. */
  stubName: { face: "fact", size: 14, line: 18, weight: 600 },
  /** The sentence about the nearest area: `.e-nearest-text`. */
  nearestText: { face: "fact", size: 15, line: 21, weight: 500 },
  /** The first screen's headline: `.e-intro-what`. */
  introHeadline: {
    face: "fact",
    size: 32,
    line: 38,
    weight: 700,
    largest: { size: 40, line: 46 },
  },
  /** The first screen's sentences: `.e-intro-where`. */
  introSentence: { face: "read", size: 17, line: 25, weight: 400 },
  /** The first screen's last sentence, the promise: `.e-intro-item-key .e-intro-where`. */
  introPromise: { face: "read", size: 17, line: 25, weight: 700 },
  /** A sheet's title: `.e-sheet-title`. */
  sheetTitle: { face: "fact", size: 20, line: 26, weight: 700 },
  /** The sentence under a sheet's title: `.e-sheet-sub`. */
  sheetSub: { face: "fact", size: 13, line: 18, weight: 500 },
  /** A member's name in the members sheet: `.e-row-name`. */
  memberName: { face: "fact", size: 15, line: 20, weight: 600 },
  /** An away member's name in the members sheet: `.e-row-away .e-row-name`. */
  memberNameAway: { face: "fact", size: 15, line: 20, weight: 500 },
  /** The name sheet's sentence: `.e-name-big-text`. */
  nameLarge: { face: "fact", size: 22, line: 28, weight: 400 },
  /** The reader's name inside that sentence: `.e-name-big-text .e-own-name`. */
  nameLargeName: { face: "fact", size: 22, line: 28, weight: 700 },
  /** The count of name changes left: `.e-slots-count`. */
  changesLeft: { face: "fact", size: 16, line: 18, weight: 700 },
} as const satisfies Readonly<Record<string, TypeRole>>;

/** The name of a type role. */
export type TypeRoleName = keyof typeof TYPE;

/**
 * The lines drawn under or through text, in density-independent pixels: the
 * reader's own name underlined (`.e-msg-own .e-sender`, `.e-row-you`) and an
 * old name struck (`.e-struck`).
 */
export const TEXT_LINE = {
  underline: 2,
  underlineOffset: 3,
  strike: 2,
} as const;

/**
 * The widths Lineage draws a line or an outline at, in density-independent
 * pixels: `hair` a separator and the away outline, `edge` a key's, a card's and
 * a strip's outline, `line` the room's line and a secondary press's sides,
 * `heavy` a key's left and bottom edges.
 */
export const STROKE = { hair: 1, edge: 1.5, line: 2, heavy: 3 } as const;

/**
 * How a dashed or dotted line is cut, as multiples of the line's width: a dash
 * `dash` widths long, a gap `gap` widths; a dot as long as the line is wide,
 * with a gap of `gap` widths. So 4 and 2 for the room's 2-wide line, 3 and 1.5
 * for a 1.5-wide outline.
 *
 * It is the mockup's dash on a phone's screen. The mockup draws its dashed and
 * dotted lines with the browser's own borders, which at a pixel ratio of 1.5
 * or more cut them so; at a ratio of 1 the dashes are longer. The lead's
 * choice of 2026-11-15.
 */
export const BROKEN_LINE = { dash: 2, gap: 1 } as const;

/**
 * The radius of the one turned corner, in density-independent pixels: `key` a
 * key and a secondary press (`.e-ctl`, `.e-btn2`), `block` a primary press,
 * Send, "new messages" and the composer's turn (`.e-btn1`, `.e-send`,
 * `.e-below`, `.e-turn`), `card` the change card, `sheet` a sheet.
 */
export const TURN = { key: 10, block: 14, card: 16, sheet: 22 } as const;

/**
 * The smallest side of anything a person presses, in density-independent pixels.
 *
 * No pressed look is held here: the mockup draws none, and its notes say only
 * that a primary block lightens and an L-key fills with ink as an open key
 * does. A part that needs one asks for its value; none is invented.
 * `MOTION.press` is a limit on how soon a press is answered, not a look.
 */
export const PRESS_MIN = 48;

/**
 * The page's columns and side margins, in density-independent pixels.
 *
 * Columns: every row's gutter (`.e-gutter`), the centre of the room's line in
 * it, the figure column (`.e-markcol`) and its width in a dense room, and the
 * text's margin on the right (`.e-msg`). A room is dense when it has more than
 * `denseOver` members.
 *
 * Margins: `keysLeft`, where the top bar's keys and the standing strip start
 * (`.e-bar-row`, `.e-strip-band`); `rowRight`, the room's name row and Send
 * from the right edge (`.e-roomline`, `.e-facts`, `.e-agerow`, `.e-send`);
 * `inset`, the keys' row from the right, the strip's band on its sides and
 * below the strip (6 above it is the strip's own), and the overlay's padding,
 * its gap, the card from each side and "new messages" from the foot's pile
 * (`.e-bar-row`, `.e-strip-band`, `.e-overlay`, `.e-overlay .e-card`,
 * `.e-overlay .e-below`); `sheetSide`, the side margin of a sheet's head, the
 * members rows and the name sheet, the right margin of the column on a page
 * with no room, and the right margin of the first screen's foot (`.e-sheet-head`,
 * `.e-row`, `.e-name-big`, `.e-name-act`, `.e-empty`, `.e-intro-foot`).
 *
 * `olderLineLeft` is the left edge of the older room's brass line, 2 wide,
 * which rows above the join of an absorbed room draw beside the former room's
 * line at `lineX` (the script's join rows).
 */
export const PAGE = {
  gutter: 40,
  lineX: 20,
  figureColumn: 32,
  figureColumnDense: 28,
  textRight: 16,
  denseOver: 30,
  keysLeft: 32,
  rowRight: 12,
  inset: 8,
  sheetSide: 24,
  olderLineLeft: 31,
} as const;

/** The left edge of the room's line, `STROKE.line` wide and centred on `PAGE.lineX`, in a row's gutter. */
export const ROOM_LINE_LEFT = PAGE.lineX - STROKE.line / 2;

/**
 * The top bar's rows, in density-independent pixels, as the rule that sheds
 * parts of the bar at large text sizes uses them: the name row and the age's
 * own row are multiplied by the text scale; the reach row stays `reachRow` and
 * goes above a scale of 1.15; a key is two lines of `keyLine` multiplied by the
 * scale, plus `keyPad`, which is not, and never under `keyMin`.
 */
export const BAR = {
  nameRow: 20,
  ageRow: 16,
  reachRow: 16,
  keyLine: 17,
  keyPad: 14,
  keyMin: 48,
} as const;

/** The squares of a figure drawn at one width. */
export interface FigureSize {
  /** A square's side. */
  readonly square: number;
  /** The gap between two squares. */
  readonly gap: number;
  /** The width of an away figure's outlines. */
  readonly awayOutline: number;
}

/**
 * A figure's squares by the width it is drawn at, in density-independent
 * pixels; the width is three squares and two gaps. 14 the members key and
 * quiet rows, 17 the name key and a card's new name, 20 a dense room's messages
 * and the members sheet, 23 messages, 64 the name sheet (the notes' "Sizes").
 */
export const FIGURE_SIZES = {
  14: { square: 4, gap: 1, awayOutline: 1 },
  17: { square: 5, gap: 1, awayOutline: 1 },
  20: { square: 6, gap: 1, awayOutline: 1 },
  23: { square: 7, gap: 1, awayOutline: 1 },
  64: { square: 20, gap: 2, awayOutline: 3 },
} as const satisfies Readonly<Record<number, FigureSize>>;

/** A width a figure is drawn at. */
export type FigureWidth = keyof typeof FIGURE_SIZES;

/**
 * Near's own colours, from its tile mark (`apps/mobile/assets/brand/near-mark.svg`):
 * its middle square's green and its corner square's magenta. They are the
 * same in both appearances; the logo's dark squares are the theme's ink.
 */
export const BRAND = { green: "#258D73", magenta: "#B33460" } as const;

/**
 * Near's mark as `NearMark` draws it, in density-independent pixels: three
 * squares and two gaps across and down, in the logo's 6 to 1, the whole as
 * high as the page with no room's headline is large (`TYPE.stateHeadline`).
 */
export const NEAR_MARK = {
  side: TYPE.stateHeadline.size,
  square: (TYPE.stateHeadline.size * 6) / 20,
  gap: TYPE.stateHeadline.size / 20,
} as const;

/** One unit of a room's age, drawn as one piece of the gauge. */
export interface GaugeUnit {
  readonly name: "week" | "day" | "sixHours" | "hour" | "tenMinutes";
  readonly minutes: number;
  readonly width: number;
  readonly height: number;
  /** The paper mark on the piece: a stamp, a slot, or none. */
  readonly mark: "stamp" | "slot" | null;
}

/**
 * The age gauge at the head of the room's line, in density-independent pixels,
 * with y from the top of the bar and x across the gutter (the notes' "The age
 * gauge").
 *
 * The units are largest first; each piece is centred on the line. The cap is
 * as wide as the largest piece reached plus `widerThanLargest`, or
 * `widthBeforeTenMinutes` before the first unit. A week's stamp is centred,
 * `width` wide and the piece's height less `shorterBy` high; a day's slot runs
 * `inset` in from each end. The count of the largest unit is
 * `min(most, count - 1)` squares, alternating at `leftX` and `rightX` (their
 * left edges), the first row `belowLastPiece` under the last piece.
 */
export const GAUGE = {
  units: [
    { name: "week", minutes: 10_080, width: 32, height: 10, mark: "stamp" },
    { name: "day", minutes: 1_440, width: 20, height: 8, mark: "slot" },
    { name: "sixHours", minutes: 360, width: 18, height: 6, mark: null },
    { name: "hour", minutes: 60, width: 14, height: 5, mark: null },
    { name: "tenMinutes", minutes: 10, width: 8, height: 2, mark: null },
  ] as const satisfies readonly GaugeUnit[],
  lineTop: 4,
  cap: { top: 4, height: 3, widerThanLargest: 4, widthBeforeTenMinutes: 12 },
  firstPieceTop: 9,
  pieceGap: 2,
  stamp: { width: 6, top: 2, shorterBy: 4 },
  slot: { inset: 3, top: 3, height: 1 },
  count: {
    size: 3,
    leftX: 13,
    rightX: 23,
    belowLastPiece: 3,
    rowPitch: 5,
    most: 6,
  },
} as const;

/**
 * A silence on the line, in density-independent pixels (the notes'
 * "Silence"): drawn between two messages at least `fromMs` apart, so that a
 * gap of exactly `fromMs` has one tick, with
 * `min(mostTicks, floor(log2(gap / fromMs)) + 1)` ticks, the first at
 * `firstTickTop`, each `tickPitch` under the last, their left edge
 * `tickFromLineCentre` right of the line's centre. Above the join of an
 * absorbed room the ticks are `tickWidthBeforeJoin` long, so they stop short of
 * the older room's brass. Its height is `baseHeight + tickPitch × ticks`.
 */
export const SILENCE = {
  fromMs: 90_000,
  tickWidth: 8,
  tickWidthBeforeJoin: 5,
  tickHeight: 2,
  tickPitch: 5,
  firstTickTop: 7,
  tickFromLineCentre: 4,
  baseHeight: 12,
  mostTicks: 10,
} as const;

/** The knot on the line beside the reader's own messages, in density-independent pixels (`.e-knot`): an ink square with no rim. */
export const KNOT = { size: 8 } as const;

/**
 * The pile beside the line, in both of its drawings, in density-independent
 * pixels (the notes' "What both share" and the script's `pile()`).
 *
 * A box on a paper backing, `width` wide, `left` in from the gutter's left
 * edge (`.e-pile`). Inside it, top to bottom: `space.top`; the upper pieces,
 * each kind followed by `space.underUpper` when there were any of it (in the
 * growing drawing the courses, once; in the exact drawing the bars, then the
 * slabs, each); the block of bricks, at its full height whenever it holds a
 * brick (three rows growing, four exact); `space.bottom`. So the fullest exact
 * pile, 2 bars, 9 slabs and 10 bricks, is 2 + 10 + 1 + 27 + 1 + 20 + 1 = 62
 * high. Bricks and slabs are `perRow` to a row;
 * a course runs from the box's left edge, from `minLength` to the box's width.
 * `outline` is the one outline of the pile: a slab's, a bar's and a dropped
 * message's empty brick's (`.e-slab`, `.e-hundred`, `.e-brick-dropped`).
 */
export const PILE = {
  left: 2,
  width: 14,
  space: { top: 2, underUpper: 1, bottom: 1 },
  brick: { size: 4, perRow: 3, pitchX: 5, pitchY: 5 },
  course: { height: 2, pitch: 4, minLength: 2 },
  slab: { width: 4, height: 7, perRow: 3, pitchX: 5, pitchY: 9 },
  bar: { width: 14, height: 3, pitch: 5 },
  outline: 1,
} as const;

/**
 * How long each movement takes, in milliseconds: a press's answer; a brick
 * fading in at the head; the brick it replaces rising into a course; a brick
 * travelling between the head and the foot; several bricks travelling as one
 * stream, at most; a new piece of the gauge sliding in under the cap. With
 * reduced motion nothing travels.
 */
export const MOTION = {
  press: 100,
  brickIn: 120,
  brickUp: 150,
  brickTravel: 180,
  stream: 240,
  gaugePiece: 200,
} as const;

/**
 * The easing of a movement, beside its time in `MOTION`: a brick travelling
 * between the head and the foot eases out (the notes' "What moves, and when").
 * The mockup names no easing for any other movement, and none is held for them.
 */
export const MOTION_EASING = { brickTravel: "easeOut" } as const;

/** Whether the top bar has a row for the room's reach (the mockup's `options.reach`). */
export const TOP_BAR_SHOWS_REACH = false;

/**
 * The room page's look, Brickwork (`docs/plans/ui/round3/final/`): every person
 * is one pair of colours, a bright face with ink on it and the same hue almost
 * black behind their figure, and yellow is the reader and whatever they can do
 * next. `brick.test.ts` holds the contrast of every pair of text and ground.
 */
export interface BrickPair {
  /** The brick itself, and the main squares of a figure. */
  readonly face: string;
  /** Behind a figure, and the name on the face. */
  readonly deep: string;
  /** The lower edge of a figure's square, and of a raised key. */
  readonly shade: string;
}

/** The pairs other members wear, by `PersonLook.colour`. */
export const BRICK_PEOPLE = [
  { face: "#22C78C", deep: "#063B2B", shade: "#12805A" },
  { face: "#FF6F9C", deep: "#560C2A", shade: "#BF3A66" },
  { face: "#4F9FFF", deep: "#0B2E63", shade: "#2566BD" },
  { face: "#FF8138", deep: "#521E05", shade: "#BD4E12" },
] as const satisfies readonly BrickPair[];

/** The reader's pair, which no other member wears, and the keys to press next. */
export const BRICK_YOU: BrickPair = {
  face: "#FFC21F",
  deep: "#3B2900",
  shade: "#A87800",
};

/** The colours that are the same in both appearances. */
export const BRICK_FIXED = {
  ink: "#151515",
  white: "#FFFFFF",
  /** Grey words on ink. */
  onInkSoft: "#CFCFCF",
  /** Outlines on ink: an empty place, a hollow brick, a field that cannot be written in. */
  onInkLine: "#5A5A5A",
  /** A quiet key on ink, and a key that cannot be pressed. */
  quietKey: "#3A3A3A",
  offKey: "#4A4A4A",
  offKeyEdge: "#2B2B2B",
  onOffKey: "#BDBDBD",
  whiteKeyEdge: "#8D8D8D",
  /** A closed poll's answers, the one with most votes and the others. */
  closedMost: "#3D3D3D",
  closed: "#2C2C2C",
} as const;

/** What differs between the room page's light and dark appearance. */
export interface BrickGround {
  /** The bars above and below the conversation, and the pages over it. */
  readonly bar: string;
  /** The lower edge of a quiet key on the bar. */
  readonly quietKeyEdge: string;
  /** Behind the conversation. */
  readonly ground: string;
  /** Words on the ground. */
  readonly text: string;
  readonly soft: string;
  /** A field words are written in: its fill, the words, the hint, and the outline that marks it out where its fill does not; `null` where it does. */
  readonly field: {
    readonly fill: string;
    readonly words: string;
    readonly hint: string;
    readonly edge: string | null;
  };
  /** The reason a message failed. */
  readonly failed: string;
}

/** The room page's two appearances. */
export const BRICK_GROUNDS: {
  readonly light: BrickGround;
  readonly dark: BrickGround;
} = {
  light: {
    bar: "#151515",
    quietKeyEdge: "#000000",
    ground: "#E4E4E4",
    text: "#151515",
    soft: "#555555",
    field: { fill: "#FFFFFF", words: "#151515", hint: "#5C5C5C", edge: null },
    failed: "#B0124A",
  },
  dark: {
    bar: "#000000",
    quietKeyEdge: "#242424",
    ground: "#1D1D1D",
    text: "#F2F2F2",
    soft: "#B0B0B0",
    field: {
      fill: "#151515",
      words: "#FFFFFF",
      hint: "#CFCFCF",
      edge: BRICK_YOU.face,
    },
    failed: "#FF8FB2",
  },
};

/** Every kind of text the room page sets, by its job. */
export const BRICK_TYPE = {
  message: { face: "read", size: 15, line: 20, weight: 400 },
  /** Words being written: under 16, a phone's browser zooms the page in on the field. */
  draft: { face: "read", size: 16, line: 21, weight: 400 },
  sender: { face: "fact", size: 13, line: 17, weight: 800 },
  note: { face: "fact", size: 13, line: 17, weight: 600 },
  count: { face: "fact", size: 19, line: 21, weight: 900 },
  facts: { face: "fact", size: 12.5, line: 15, weight: 500 },
  key: { face: "fact", size: 15, line: 17, weight: 800 },
  keySmall: { face: "fact", size: 13, line: 15, weight: 800 },
  keyLarge: { face: "fact", size: 17.5, line: 20, weight: 800 },
  body: { face: "fact", size: 14, line: 19, weight: 500 },
  strong: { face: "fact", size: 15, line: 19, weight: 800 },
  pageTitle: { face: "fact", size: 23, line: 25, weight: 900 },
  voiceTime: { face: "fact", size: 18.5, line: 20, weight: 900 },
  recordTime: { face: "fact", size: 34, line: 36, weight: 900 },
  pollInChat: { face: "fact", size: 23, line: 26, weight: 800 },
  pollQuestion: {
    face: "fact",
    size: 30,
    line: 32,
    weight: 900,
    trackingEm: -0.01,
  },
  answer: { face: "fact", size: 20, line: 23, weight: 800 },
  answerMost: { face: "fact", size: 25, line: 27, weight: 800 },
  votes: { face: "fact", size: 30, line: 30, weight: 900 },
  votesMost: {
    face: "fact",
    size: 62,
    line: 58,
    weight: 900,
    largest: { size: 80, line: 76 },
  },
  askQuestion: { face: "fact", size: 27, line: 31, weight: 900 },
  member: { face: "fact", size: 14, line: 16, weight: 800 },
  ownName: {
    face: "fact",
    size: 37,
    line: 38,
    weight: 900,
    trackingEm: -0.01,
    largest: { size: 48, line: 50 },
  },
  headline: {
    face: "fact",
    size: 41,
    line: 42,
    weight: 900,
    trackingEm: -0.015,
    largest: { size: 45, line: 46 },
  },
  headlineNarrow: {
    face: "fact",
    size: 34,
    line: 35,
    weight: 900,
    trackingEm: -0.015,
    largest: { size: 36, line: 37 },
  },
  /** A headline that is a whole explanation, such as a refused location. */
  headlineLong: {
    face: "fact",
    size: 25,
    line: 29,
    weight: 800,
    largest: { size: 32, line: 37 },
  },
  band: { face: "fact", size: 16.5, line: 21, weight: 700 },
  goOn: { face: "fact", size: 28.5, line: 30, weight: 900 },
} as const satisfies Readonly<Record<string, TypeRole>>;

/** The name of one of the room page's type roles. */
export type BrickTypeRole = keyof typeof BRICK_TYPE;

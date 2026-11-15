/**
 * The gallery's controls, read from its address values: which board, which
 * appearance, which face, which text scale and which phone frame.
 *
 * In a browser they are the address's values (`?board=type&appearance=dark&
 * font=system&scale=2&frame=412x915`); on a phone the gallery's switches set
 * the same values. A value the gallery does not know is the default. It
 * imports nothing from React Native or Expo, so it is tested on its own.
 */

import { GALLERY_FRAMES, GALLERY_SCALES } from "../theme/parts/gallery";
import type { Appearance } from "../theme/theme";

/**
 * The face a board is drawn with: `fact` the app's own, loaded as the app
 * loads it; `system` the face override; `fail` a font load made to fail, so the
 * board is drawn as the app draws after a failed load.
 */
export type GalleryFace = "fact" | "system" | "fail";

/** A phone frame's name. */
export type GalleryFrameName = keyof typeof GALLERY_FRAMES;

/** A text scale the gallery can set. */
export type GalleryScale = (typeof GALLERY_SCALES)[number];

/** The gallery's controls, once read. */
export interface GalleryControls {
  /** The board shown, or `null` for the list of boards. */
  readonly board: string | null;
  readonly appearance: Appearance;
  readonly face: GalleryFace;
  /** The text scale set over the phone's own, or `null` for the phone's own. */
  readonly scale: GalleryScale | null;
  /** The phone frame a board is drawn in, or `null` for the whole width. */
  readonly frame: GalleryFrameName | null;
}

/** An address's values, as the router gives them. */
export type GalleryParams = Readonly<
  Record<string, string | readonly string[] | undefined>
>;

function first(value: string | readonly string[] | undefined): string | null {
  if (value === undefined) {
    return null;
  }
  return typeof value === "string" ? value : (value[0] ?? null);
}

function isFrameName(value: string): value is GalleryFrameName {
  return Object.hasOwn(GALLERY_FRAMES, value);
}

function scaleOf(value: string | null): GalleryScale | null {
  return GALLERY_SCALES.find((scale) => String(scale) === value) ?? null;
}

/** The controls the address's values set, with `boards` the ids a board may have. */
export function readControls(
  params: GalleryParams,
  boards: readonly string[],
): GalleryControls {
  const board = first(params.board);
  const appearance = first(params.appearance);
  const font = first(params.font);
  const frame = first(params.frame);
  return {
    board: board !== null && boards.includes(board) ? board : null,
    appearance: appearance === "dark" ? "dark" : "light",
    face: font === "system" || font === "fail" ? font : "fact",
    scale: scaleOf(first(params.scale)),
    frame: frame !== null && isFrameName(frame) ? frame : null,
  };
}

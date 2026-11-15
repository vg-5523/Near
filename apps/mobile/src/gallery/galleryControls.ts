/**
 * The gallery's controls, read from its address values: which board or
 * scene, which appearance, which face, which text scale, which phone frame,
 * and how a scene is drawn.
 *
 * In a browser they are the address's values (`?board=type&appearance=dark&
 * font=system&scale=2&frame=412x915`, or `?scene=busy-twelve&data=mock`); on
 * a phone the gallery's switches set the same values. A value the gallery
 * does not know is the default. A scene is shown over a board when both are
 * given. It imports nothing from React Native or Expo, so it is tested on its
 * own.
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

/** The frame a scene stands in that is the device's own: the screen the gallery has, at this device's width and height. */
export const DEVICE_FRAME = "device";

/** A frame the gallery can draw in: a phone frame, or the device's own. */
export type GalleryFrameChoice = GalleryFrameName | typeof DEVICE_FRAME;

/** A text scale the gallery can set. */
export type GalleryScale = (typeof GALLERY_SCALES)[number];

/** How a scene is drawn: `held`, from what the app holds; `mock`, with the mockup's figure numbers and room name as well. */
export type SceneData = "held" | "mock";

/** The gallery's controls, once read. */
export interface GalleryControls {
  /** The board shown, or `null` for none. */
  readonly board: string | null;
  /** The scene shown, or `null` for none; with neither, the gallery lists its boards and scenes. */
  readonly scene: string | null;
  readonly data: SceneData;
  readonly appearance: Appearance;
  readonly face: GalleryFace;
  /** The text scale set over the phone's own, or `null` for the phone's own. */
  readonly scale: GalleryScale | null;
  /** The frame a board or scene is drawn in, or `null` for a board's whole width and a scene's own frame; the device's own is a scene's only, and a board drawn there takes its whole width. */
  readonly frame: GalleryFrameChoice | null;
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

/** The controls the address's values set, with `boards` the ids a board may have and `scenes` the names a scene may have. */
export function readControls(
  params: GalleryParams,
  boards: readonly string[],
  scenes: readonly string[],
): GalleryControls {
  const board = first(params.board);
  const scene = first(params.scene);
  const appearance = first(params.appearance);
  const font = first(params.font);
  const frame = first(params.frame);
  return {
    board: board !== null && boards.includes(board) ? board : null,
    scene: scene !== null && scenes.includes(scene) ? scene : null,
    data: first(params.data) === "mock" ? "mock" : "held",
    appearance: appearance === "dark" ? "dark" : "light",
    face: font === "system" || font === "fail" ? font : "fact",
    scale: scaleOf(first(params.scale)),
    frame:
      frame === DEVICE_FRAME
        ? DEVICE_FRAME
        : frame !== null && isFrameName(frame)
          ? frame
          : null,
  };
}

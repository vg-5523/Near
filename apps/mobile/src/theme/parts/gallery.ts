/**
 * The gallery's own measures, in density-independent pixels: the phone frames
 * a board can be drawn in, the gallery's spacing, and the shape probe's
 * samples.
 *
 * The frames are the mockup's phone sizes. The spacing and the probe's sample
 * sizes are the app's own: the stylesheet has no gallery. The probe's dash and
 * gap lengths are its own too, since the stylesheet draws its dashes with the
 * browser's own `dashed` border and gives no lengths; the sheet's shadow is
 * read from `.e-sheet`.
 *
 * It holds numbers only, never a colour.
 */

/** A phone frame a board can be drawn in, as wide and as tall as the mockup's frames. */
export interface GalleryFrame {
  readonly width: number;
  readonly height: number;
}

/** The phone frames, by the name the gallery's `frame` value takes. */
export const GALLERY_FRAMES = {
  "412x915": { width: 412, height: 915 },
  "412x615": { width: 412, height: 615 },
  "320x640": { width: 320, height: 640 },
} as const satisfies Readonly<Record<string, GalleryFrame>>;

/** The text scales the gallery's `scale` value takes, beside the phone's own. */
export const GALLERY_SCALES = [1.3, 1.6, 2] as const;

/** The gallery's spacing: round a board, between its sections, between rows, between the controls, the frame's edge, and between a label and its sample. */
export const GALLERY_SPACE = {
  boardPad: 16,
  sectionGap: 20,
  rowGap: 8,
  controlGap: 8,
  frameEdge: 1,
  labelGap: 1,
} as const;

/** The shape probe's samples. */
export const PROBE = {
  /** A sample's width and height. */
  sampleWidth: 160,
  sampleHeight: 48,
  /** A vertical side's sample height. */
  sideHeight: 64,
  /** A dash drawn as a piece, and the gap after it. */
  dashLength: 6,
  dashGap: 4,
  /** How many dash pieces make a sample's foot, and its side. */
  dashCount: 16,
  sideDashCount: 6,
  /** The sheet's shadow, from `.e-sheet`'s `box-shadow: 0 -6px 24px`. */
  shadowOffsetY: -6,
  shadowBlur: 24,
  /** Android's elevation, set against the box shadow; the app's own. */
  elevation: 8,
} as const;

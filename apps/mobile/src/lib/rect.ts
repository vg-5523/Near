/**
 * A rectangle in layout units, the shape every Lineage drawing rule answers in.
 */

/** A rectangle in layout units, from its parent's top left. */
export interface Rect {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

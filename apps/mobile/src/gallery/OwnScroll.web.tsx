/**
 * A list drawn on a board as if no scroll view were round it, in the web
 * build: its children as they are. The web library's scroll view has no
 * context to hide, and its list makes no check of what is round it.
 */

import type { ReactNode } from "react";

/** Props of `OwnScroll`. */
export interface OwnScrollProps {
  readonly children: ReactNode;
}

/** Its children, as they are. */
export function OwnScroll({ children }: OwnScrollProps) {
  return children;
}

/**
 * A sheet over the room page: the page dimmed, a press on the dim closing
 * the sheet, and from the page's foot a sheet with its title, the way to
 * close it, and what it holds.
 *
 * Drawn as a placeholder sheet holding its children.
 */

import type { ReactNode } from "react";
import { PLACEHOLDER } from "../theme/parts/page";
import { PlaceholderSheet } from "./Placeholder";

/** Props of `Sheet`. */
export interface SheetProps {
  /** The sheet's title, as the reader is shown it. */
  readonly title: string;
  /** Closes the sheet. */
  readonly close: () => void;
  readonly children: ReactNode;
}

/** A sheet over the page. */
export function Sheet({ close, children }: SheetProps) {
  return (
    <PlaceholderSheet
      name="Sheet"
      place={{ minHeight: PLACEHOLDER.sheetMinHeight }}
      close={close}
    >
      {children}
    </PlaceholderSheet>
  );
}

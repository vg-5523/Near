/**
 * The name sheet: the reader's name and figure, the way to ask for another
 * name and how the last request ended, and the cuss filter's row.
 *
 * Drawn as a placeholder sheet of the name sheet's height.
 */

import type { NameSheetPart, RoomPageActions } from "../lib/roomPage";
import { PLACEHOLDER } from "../theme/parts/page";
import { PlaceholderSheet } from "./Placeholder";

/** Props of `NameSheet`. */
export interface NameSheetProps {
  readonly name: NameSheetPart;
  readonly actions: RoomPageActions;
}

/** The name sheet. */
export function NameSheet({ actions }: NameSheetProps) {
  return (
    <PlaceholderSheet
      name="NameSheet"
      place={{ height: PLACEHOLDER.nameSheetHeight }}
      close={actions.closeSheet}
    />
  );
}

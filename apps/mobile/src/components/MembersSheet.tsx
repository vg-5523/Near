/**
 * The members sheet: how many people are in the room and the room's
 * sentence, then every member, the reader and those away marked.
 *
 * Drawn as a placeholder sheet from the members sheet's top edge to the
 * page's foot.
 */

import type { MembersSheetPart, RoomPageActions } from "../lib/roomPage";
import { PlaceholderSheet } from "./Placeholder";

/** Props of `MembersSheet`. */
export interface MembersSheetProps {
  readonly members: MembersSheetPart;
  readonly actions: RoomPageActions;
}

/** The members sheet. */
export function MembersSheet({ actions }: MembersSheetProps) {
  return (
    <PlaceholderSheet
      name="MembersSheet"
      place={{ isFromTop: true }}
      close={actions.closeSheet}
    />
  );
}

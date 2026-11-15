/**
 * The strip over the top of the conversation that says where the reader
 * stands with the app when it is not simply fine: its tone, its sentence and
 * its key.
 *
 * Drawn as a placeholder of the strip's height with one line of text.
 */

import type { ReactNode } from "react";
import type { RoomPageActions } from "../lib/roomPage";
import type { Standing } from "../lib/standing";
import { PLACEHOLDER } from "../theme/parts/page";
import { Placeholder } from "./Placeholder";

/** Props of `StandingStrip`. */
export interface StandingStripProps {
  readonly strip: Standing;
  readonly actions: RoomPageActions;
}

/** The standing strip. */
export const StandingStrip: (props: StandingStripProps) => ReactNode = () => (
  <Placeholder
    name="StandingStrip"
    size={{ height: PLACEHOLDER.stripHeight }}
  />
);

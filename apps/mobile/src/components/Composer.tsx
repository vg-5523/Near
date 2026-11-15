/**
 * The composer: the room's line turning into the line the reader writes on,
 * the field with the draft or its hint, and Send in its look.
 *
 * Drawn as a placeholder of the composer's height.
 */

import type { ReactNode } from "react";
import type { ComposerLook } from "../lib/composerLook";
import type { RoomPageActions } from "../lib/roomPage";
import { PLACEHOLDER } from "../theme/parts/page";
import { Placeholder } from "./Placeholder";

/** Props of `Composer`. */
export interface ComposerProps {
  readonly composer: ComposerLook;
  readonly actions: RoomPageActions;
  /** What the reader has written and not sent. */
  readonly draft: string;
}

/** The composer. */
export const Composer: (props: ComposerProps) => ReactNode = () => (
  <Placeholder name="Composer" size={{ height: PLACEHOLDER.composerHeight }} />
);

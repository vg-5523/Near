/**
 * The conversation: the room's still line the height of the conversation,
 * and over it the list of rows, running under the stack over the
 * conversation's foot; the list's own content ends in a space as tall as the
 * stack, as the mockup's hidden copy of the stack ends its rows, so the last
 * row can be read clear of it.
 *
 * Drawn as a placeholder filling the space the page gives it.
 */

import type { ReactNode } from "react";
import type { RoomPageActions, TranscriptPart } from "../lib/roomPage";
import { Placeholder } from "./Placeholder";

/** Props of `Transcript`. */
export interface TranscriptProps {
  readonly transcript: TranscriptPart;
  readonly actions: RoomPageActions;
  /** The height of the stack over the conversation's foot: the space the list's own content ends in, never a margin of the list's box. */
  readonly footInset: number;
}

/** The conversation. */
export const Transcript: (props: TranscriptProps) => ReactNode = () => (
  <Placeholder name="Transcript" size={{ isFilling: true }} />
);

/**
 * What the room page holds of the small things people do in a room beside
 * writing: reactions, waves and lighting up, and how lively the room is
 * (specs 015 to 018). `useRoomLife` makes it and the parts that draw them read
 * it.
 */

import type { LightState, Pulse } from "@proximity/shared/protocol";
import type { LightFault } from "./light";
import {
  NO_REACTIONS,
  type ReactionBook,
  type ReactionFault,
} from "./reactions";
import type { WaveFault } from "./waves";

/** Why the last thing the reader did here did not go through. */
export type LifeNotice = ReactionFault | WaveFault | LightFault;

/** How the room's light stands for the reader. */
export interface LightPart {
  /** The light that is asked for or on; `null` for none. */
  readonly now: LightState["light"];
  /** Whether the reader has said they stay dark for it, or went dark. */
  readonly isDeclined: boolean;
  /** When the room may be asked again, in the server's epoch milliseconds; `null` when it may now. */
  readonly nextAtMs: number | null;
  readonly litMs: number;
}

/** Everything above, with what the reader can do about it. */
export interface RoomLife {
  /** The reader's member key; `null` before the room is known. */
  readonly you: string | null;
  /** Each message's reactions as the reader is shown them, most first. */
  readonly reactions: ReactionBook;
  /** `null` until the server has said. */
  readonly pulse: Pulse | null;
  /** Whether the reader may wave now. */
  readonly canWave: boolean;
  /** `null` where no room can light up, and until the server has said. */
  readonly light: LightPart | null;
  readonly notice: LifeNotice | null;
  /** Reacts to the message with the emoji, or takes it back when the reader's reaction is that one. */
  readonly react: (messageId: string, emoji: string) => void;
  readonly wave: () => void;
  readonly askLight: () => void;
  readonly answerLight: (isYes: boolean) => void;
  readonly closeNotice: () => void;
}

function nothing(): void {
  // Nothing can be done where no room is.
}

/** A page with none of it, as the gallery's scenes are drawn. */
export const NO_LIFE: RoomLife = {
  you: null,
  reactions: NO_REACTIONS,
  pulse: null,
  canWave: false,
  light: null,
  notice: null,
  react: nothing,
  wave: nothing,
  askLight: nothing,
  answerLight: nothing,
  closeNotice: nothing,
};

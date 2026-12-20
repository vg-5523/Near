/**
 * What the parts of the conversation that draw reactions, waves and the
 * room's light are given, by context, so that the rows between the page and
 * them need not carry it.
 */

import { createContext } from "react";
import { NO_LIFE, type RoomLife } from "../../lib/roomLife";
import type { RoomPageActions } from "../../lib/roomPage";

/** The room's life, and opening a page about one message. */
export interface LifeHere {
  readonly life: RoomLife;
  readonly openMessage: RoomPageActions["openMessage"];
  /** Whether the card that stands after coming in has the key to wave. */
  readonly isWaveOnCard: boolean;
}

/** The life of the room on the page; nothing of it where no page gives it. */
export const LifeContext = createContext<LifeHere>({
  life: NO_LIFE,
  openMessage: () => {
    // No page stands.
  },
  isWaveOnCard: false,
});

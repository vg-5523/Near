/** The room's polls for the bricks in the conversation, which a list draws and nothing else reaches. */

import { createContext } from "react";
import { NO_POLLS, type PollBook } from "../../lib/pollBook";

/** What a poll's brick needs beside its row. */
export interface PollsHere {
  readonly book: PollBook;
  /** The reader's figure. */
  readonly readerFigure: number;
  readonly openPolls: () => void;
}

/** The room's polls. */
export const PollContext = createContext<PollsHere>({
  book: NO_POLLS,
  readerFigure: 0,
  openPolls: () => {
    // No page stands.
  },
});

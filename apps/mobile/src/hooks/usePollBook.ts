/**
 * The room's polls as the room page shows them, and what the reader has had
 * from them: their last answer to each, and the results they have looked at.
 * Results count as looked at when the polls page closes, so they stand there
 * as results for as long as it is open.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import {
  NO_POLL_MEMORY,
  NO_POLLS,
  noteLooked,
  noteVotes,
  pollBook,
  type PollBook,
} from "../lib/pollBook";
import type { PollsPanelInputs } from "./useRoomPage";

/** The book of `panel`'s polls, with none while there is no room. */
export function usePollBook(
  panel: PollsPanelInputs | null,
  isPageOpen: boolean,
): PollBook {
  const [memory, setMemory] = useState(NO_POLL_MEMORY);
  const state = panel?.polls.state ?? null;
  const closings = panel?.polls.closings;
  const told = useRef(closings);
  useEffect(() => {
    told.current = closings;
  }, [closings]);
  useEffect(() => {
    if (state !== null) {
      setMemory((was) => noteVotes(was, state));
    }
  }, [state]);
  useEffect(() => {
    if (!isPageOpen) {
      return undefined;
    }
    return () => {
      setMemory((was) => noteLooked(was, told.current ?? []));
    };
  }, [isPageOpen]);
  const roomId = panel?.roomId;
  const you = panel?.polls.you ?? null;
  const seen = panel?.seen;
  const hide = panel?.hide;
  return useMemo(
    () =>
      roomId === undefined || seen === undefined || hide === undefined
        ? NO_POLLS
        : pollBook({
            state,
            closings: closings ?? [],
            memory,
            roomId,
            you,
            seen,
            hide,
          }),
    [state, closings, memory, roomId, you, seen, hide],
  );
}

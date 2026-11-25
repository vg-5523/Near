/**
 * The room page's record of what changed for the reader (`roomChange.ts`),
 * kept from every room state as it arrives, and the way to close its card.
 *
 * A pushed room state is noted from the client's listener the moment it
 * arrives (`followRoomChanges`), as the log takes it, so two pushes handled
 * before one drawing are each told. The room state the screen holds is noted
 * again when the page draws, which notes a reply, the one kind of room state
 * no listener hears; a push already noted is the same object, and is passed
 * over.
 *
 * A change is noted with the keys of the log's lines the page knows of then:
 * those last drawn, kept after each drawing, and every message delivered
 * since, added by the listener. So a message that arrives after a pushed
 * change, even before the page draws, ends its quiet rows, and one that came
 * before it does not. A reply is noted with the lines the page draws with it.
 *
 * Owns: the record, and the lines known since the last drawing.
 * Lifecycle: the listeners are the client's, and stop with the page.
 */

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { RoomState } from "@proximity/shared/protocol";
import type { LogEntry } from "../lib/messageLog";
import {
  closeCard,
  followRoomChanges,
  lineKeysOf,
  NO_CHANGE,
  noteRoomState,
  type KnownLines,
  type RoomChange,
} from "../lib/roomChange";
import { useAppServices } from "./appServices";

/** The record of what changed for the reader, and the way to close its card. */
export function useRoomChange(
  roomState: RoomState | null,
  entries: readonly LogEntry[],
): {
  readonly change: RoomChange;
  readonly closeCard: () => void;
} {
  const { client } = useAppServices();
  const drawnKeys = useMemo(() => lineKeysOf(entries), [entries]);
  const known = useRef<ReadonlySet<string>>(drawnKeys);
  useLayoutEffect(() => {
    known.current = drawnKeys;
  }, [drawnKeys]);
  const knownLines = useMemo<KnownLines>(
    () => ({
      keys: () => known.current,
      delivered: (id) => {
        known.current = new Set(known.current).add(id);
      },
    }),
    [],
  );
  const [change, setChange] = useState(NO_CHANGE);
  if (change.last !== roomState) {
    setChange(noteRoomState(change, roomState, drawnKeys));
  }
  useEffect(() => {
    if (client === null) {
      return undefined;
    }
    return followRoomChanges(client, knownLines, setChange);
  }, [client, knownLines]);
  const close = useCallback(() => {
    setChange(closeCard);
  }, []);
  return { change, closeCard: close };
}

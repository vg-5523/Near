/**
 * Whether the reader is paused, kept on the device so that closing the app
 * does not end a pause, and the ways in and out of one
 * (`docs/specs/013-pause.md`).
 *
 * The screen draws the room page only while the reader is not paused, so a
 * pause ends everything that page holds: its position keeper, its
 * subscriptions, its conversation and its name. What a browser tab keeps of
 * the conversation over a reload is removed as the pause begins.
 *
 * Until the device has been read nothing is known, and the screen draws
 * neither: nothing may be reported for somebody who may be paused.
 */

import { useCallback, useEffect, useState } from "react";
import { keepPaused, readPause, storedPause } from "../lib/pause";
import {
  STORAGE_KEYS,
  readStored,
  removeStored,
  writeStored,
} from "../lib/storage";
import { TAB_KEYS, writeTab } from "../lib/tabStore";
import { useAppServices } from "./appServices";

/** The reader's pause. */
export interface Pause {
  /** When it began, by the phone's clock; `null` while not paused, `undefined` before the device has been read. */
  readonly atMs: number | null | undefined;
  readonly pause: () => void;
  readonly goOn: () => void;
}

/** The reader's pause, and the ways in and out of it. */
export function usePause(): Pause {
  const { client } = useAppServices();
  const [atMs, setAtMs] = useState<number | null | undefined>(undefined);

  useEffect(() => {
    let isMounted = true;
    void readStored(STORAGE_KEYS.pausedAt).then((stored) => {
      if (isMounted) {
        setAtMs((known) => (known === undefined ? readPause(stored) : known));
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const isPaused = typeof atMs === "number";
  useEffect(() => {
    if (!isPaused) {
      return undefined;
    }
    for (const key of Object.values(TAB_KEYS)) {
      writeTab(key, null);
    }
    return client === null ? undefined : keepPaused(client);
  }, [client, isPaused]);

  const pause = useCallback(() => {
    const nowMs = Date.now();
    setAtMs(nowMs);
    void writeStored(STORAGE_KEYS.pausedAt, storedPause(nowMs));
  }, []);
  const goOn = useCallback(() => {
    setAtMs(null);
    void removeStored(STORAGE_KEYS.pausedAt);
  }, []);

  return { atMs, pause, goOn };
}

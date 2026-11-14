/**
 * The debug screen's controls for the saved made-up position: two fields, save
 * and clear, and what happened last.
 */

import { useCallback, useState } from "react";
import type { Position } from "@proximity/shared";
import { parsePositionInput } from "../lib/addressParams";
import { useAppServices } from "./appServices";

/** What the last save or clear did. */
export type EditorNotice = "none" | "invalid" | "saveFailed" | "clearFailed";

/** The fields, the saved position and the actions on it. */
export interface SavedPositionEditor {
  readonly lat: string;
  readonly lng: string;
  readonly setLat: (text: string) => void;
  readonly setLng: (text: string) => void;
  readonly saved: Position | null;
  readonly notice: EditorNotice;
  readonly save: () => void;
  readonly clear: () => void;
}

/** The controls for the saved made-up position. */
export function useSavedPositionEditor(): SavedPositionEditor {
  const { positions } = useAppServices();
  const [saved, setSaved] = useState<Position | null>(() => positions.saved());
  const [lat, setLat] = useState(() => String(saved?.lat ?? ""));
  const [lng, setLng] = useState(() => String(saved?.lng ?? ""));
  const [notice, setNotice] = useState<EditorNotice>("none");

  const save = useCallback(() => {
    const position = parsePositionInput(lat, lng);
    if (position === null) {
      setNotice("invalid");
      return;
    }
    setSaved(position);
    setNotice("none");
    void positions.save(position).then((isStored) => {
      if (!isStored) {
        setNotice("saveFailed");
      }
    });
  }, [lat, lng, positions]);

  const clear = useCallback(() => {
    setSaved(null);
    setNotice("none");
    setLat("");
    setLng("");
    void positions.clearSaved().then((isRemoved) => {
      if (!isRemoved) {
        setNotice("clearFailed");
      }
    });
  }, [positions]);

  return { lat, lng, setLat, setLng, saved, notice, save, clear };
}

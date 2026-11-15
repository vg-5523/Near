/**
 * The debug screen's controls for the saved made-up position: fields for the
 * coordinates and the made-up figure, save and clear, and what happened last.
 */

import { useCallback, useState } from "react";
import { parsePositionInput } from "../lib/addressParams";
import { parseAccuracyInput, type SavedPosition } from "../lib/positionSource";
import { useAppServices } from "./appServices";

/** What the last save or clear did. */
export type EditorNotice =
  "none" | "invalid" | "invalidAccuracy" | "saveFailed" | "clearFailed";

/** The fields, the saved position and the actions on it. */
export interface SavedPositionEditor {
  readonly lat: string;
  readonly lng: string;
  /** The made-up figure in metres, as typed; empty for none. */
  readonly accuracy: string;
  readonly setLat: (text: string) => void;
  readonly setLng: (text: string) => void;
  readonly setAccuracy: (text: string) => void;
  readonly saved: SavedPosition | null;
  readonly notice: EditorNotice;
  readonly save: () => void;
  readonly clear: () => void;
}

/** The controls for the saved made-up position. */
export function useSavedPositionEditor(): SavedPositionEditor {
  const { positions } = useAppServices();
  const [saved, setSaved] = useState<SavedPosition | null>(() =>
    positions.saved(),
  );
  const [lat, setLat] = useState(() => String(saved?.position.lat ?? ""));
  const [lng, setLng] = useState(() => String(saved?.position.lng ?? ""));
  const [accuracy, setAccuracy] = useState(() =>
    saved === null || saved.accuracyM === null ? "" : String(saved.accuracyM),
  );
  const [notice, setNotice] = useState<EditorNotice>("none");

  const save = useCallback(() => {
    const position = parsePositionInput(lat, lng);
    if (position === null) {
      setNotice("invalid");
      return;
    }
    const accuracyM = parseAccuracyInput(accuracy);
    if (accuracyM === "invalid") {
      setNotice("invalidAccuracy");
      return;
    }
    const next: SavedPosition = { position, accuracyM };
    setSaved(next);
    setNotice("none");
    void positions.save(next).then((isStored) => {
      if (!isStored) {
        setNotice("saveFailed");
      }
    });
  }, [lat, lng, accuracy, positions]);

  const clear = useCallback(() => {
    setSaved(null);
    setNotice("none");
    setLat("");
    setLng("");
    setAccuracy("");
    void positions.clearSaved().then((isRemoved) => {
      if (!isRemoved) {
        setNotice("clearFailed");
      }
    });
  }, [positions]);

  return {
    lat,
    lng,
    accuracy,
    setLat,
    setLng,
    setAccuracy,
    saved,
    notice,
    save,
    clear,
  };
}

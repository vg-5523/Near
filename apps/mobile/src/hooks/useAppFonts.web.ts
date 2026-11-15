/**
 * Loads the app's fact face in the web build, and says how it is going.
 *
 * It hands `useFonts` the family form with one face whose weight is the
 * file's whole range, so the browser draws every weight from the one variable
 * file, and whose display is swap, so text shows in the fallback face while it
 * loads. Nothing waits on it: until it has loaded, the theme sets that text in
 * the system face.
 */

import { FontDisplay, useFonts } from "expo-font";
import { FACT_FONT_ASSET } from "../theme/fontAsset";
import type { FontStatus } from "../theme/theme";
import { FACT_FONT_FAMILY } from "../theme/tokens";
import { useFontLoadStatus } from "./useFontLoadStatus";

/** The weights the one variable file covers, as a CSS weight range. */
const FILE_WEIGHT_RANGE = "100 900";

/** Starts loading the fact face, once, and gives its status. */
export function useAppFonts(): FontStatus {
  const [isLoaded, error] = useFonts([
    {
      fontFamily: FACT_FONT_FAMILY,
      fontDefinitions: [
        {
          path: FACT_FONT_ASSET,
          weight: FILE_WEIGHT_RANGE,
          display: FontDisplay.SWAP,
        },
      ],
    },
  ]);
  return useFontLoadStatus(FACT_FONT_FAMILY, isLoaded, error);
}

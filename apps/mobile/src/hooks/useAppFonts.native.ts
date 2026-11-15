/**
 * Loads the app's fact face on a phone, and says how it is going.
 *
 * It hands `useFonts` the plain map, one family to the one variable file. On
 * Android and iOS a variable font loaded this way has its weight axis set by
 * the `fontWeight` style, so the one file draws every weight. Nothing waits on
 * it: until it has loaded, the theme sets that text in the system face.
 */

import { useFonts } from "expo-font";
import { FACT_FONT_ASSET } from "../theme/fontAsset";
import type { FontStatus } from "../theme/theme";
import { FACT_FONT_FAMILY } from "../theme/tokens";
import { useFontLoadStatus } from "./useFontLoadStatus";

/** Starts loading the fact face, once, and gives its status. */
export function useAppFonts(): FontStatus {
  const [isLoaded, error] = useFonts({ [FACT_FONT_FAMILY]: FACT_FONT_ASSET });
  return useFontLoadStatus(FACT_FONT_FAMILY, isLoaded, error);
}

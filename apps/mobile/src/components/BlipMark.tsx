/**
 * Blip's mark, drawn: the logo's 3 by 3 grid of squares with no tile behind
 * it (`apps/mobile/assets/brand/blip-mark.svg`). The top row and the middle
 * row's left square are ink, so the mark is dark on light paper and light on
 * dark; the middle square is `BRAND.green`, the bottom right `BRAND.magenta`,
 * and the other three are empty.
 *
 * It is `BLIP_MARK.side` square and draws itself alone, where its parent
 * places it. It is decorative: hidden from screen readers, and nothing in it
 * is pressable. It carries `blip-mark`.
 *
 * It is a 3 by 3 mark like a member's figure, so it is never drawn where
 * figures are, such as the room page.
 */

import { memo } from "react";
import { View } from "react-native";
import { themedStyles } from "../theme/themedStyles";
import { BLIP_MARK, BRAND } from "../theme/tokens";

/** The colour a square is drawn in. */
type Tone = "ink" | "green" | "magenta";

/** The logo's squares, by row and column from the top left. */
const SQUARES: readonly {
  readonly row: number;
  readonly column: number;
  readonly tone: Tone;
}[] = [
  { row: 0, column: 0, tone: "ink" },
  { row: 0, column: 1, tone: "ink" },
  { row: 0, column: 2, tone: "ink" },
  { row: 1, column: 0, tone: "ink" },
  { row: 1, column: 1, tone: "green" },
  { row: 2, column: 2, tone: "magenta" },
];

/** From one square's left edge to the next's. */
const PITCH = BLIP_MARK.square + BLIP_MARK.gap;

const useStyles = themedStyles((theme) => ({
  box: {
    flexShrink: 0,
    width: BLIP_MARK.side,
    height: BLIP_MARK.side,
  },
  square: {
    position: "absolute",
    width: BLIP_MARK.square,
    height: BLIP_MARK.square,
  },
  ink: { backgroundColor: theme.palette.ink },
  green: { backgroundColor: BRAND.green },
  magenta: { backgroundColor: BRAND.magenta },
}));

function BlipMarkView() {
  const styles = useStyles();
  return (
    <View
      style={styles.box}
      testID="blip-mark"
      aria-hidden
      importantForAccessibility="no-hide-descendants"
    >
      {SQUARES.map((square) => (
        <View
          key={`${String(square.row)}-${String(square.column)}`}
          style={[
            styles.square,
            styles[square.tone],
            { left: square.column * PITCH, top: square.row * PITCH },
          ]}
        />
      ))}
    </View>
  );
}

/** Blip's mark; it has no props, so it is drawn again only when the theme changes. */
export const BlipMark = memo(BlipMarkView);

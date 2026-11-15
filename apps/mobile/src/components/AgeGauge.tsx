/**
 * The age gauge, drawn: the room's line running down from the birth cap, the
 * pieces hanging under the cap with a week's stamp and a day's slot cut in
 * paper, and the small squares that count the largest unit.
 *
 * It fills the height of the box it is placed in, at that box's left edge and
 * `PAGE.gutter` wide, as the mockup's gauge fills the top bar's height
 * (`.e-strata`); the line runs to the box's foot, where the conversation's own
 * line takes it on.
 *
 * The cap, each piece and each count square carry `gauge-piece`, as the
 * mockup's `.e-strata .e-hbar` selects all three, so the two can be laid over
 * each other; the root carries `age-gauge`.
 *
 * Delegates: what is drawn and where to `gaugeOf` and `gaugeRects`, whose
 * rectangles it is handed; colours to the theme.
 */

import { memo } from "react";
import { View } from "react-native";
import type { GaugeRects } from "../lib/ageGauge";
import { themedStyles } from "../theme/themedStyles";
import { PAGE } from "../theme/tokens";

/** Props of `AgeGauge`. */
export interface AgeGaugeProps {
  /** Where the gauge's parts are drawn, from `gaugeRects`. */
  readonly rects: GaugeRects;
}

const useStyles = themedStyles((theme) => ({
  box: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: PAGE.gutter,
  },
  line: {
    position: "absolute",
    bottom: 0,
    backgroundColor: theme.palette.line,
  },
  brass: { position: "absolute", backgroundColor: theme.palette.line },
  cut: { position: "absolute", backgroundColor: theme.palette.paper },
}));

function AgeGaugeView({ rects }: AgeGaugeProps) {
  const styles = useStyles();
  return (
    <View style={styles.box} testID="age-gauge">
      <View
        style={[
          styles.line,
          {
            left: rects.line.left,
            top: rects.line.top,
            width: rects.line.width,
          },
        ]}
        testID="gauge-line"
      />
      <View style={[styles.brass, rects.cap]} testID="gauge-piece" />
      {rects.pieces.map((piece) => (
        <View
          key={piece.unit}
          style={[styles.brass, piece.rect]}
          testID="gauge-piece"
        >
          {piece.marks.map((mark, i) => (
            <View
              // A piece's marks never reorder: one stamp or one slot.
              key={i}
              style={[styles.cut, mark]}
              testID="gauge-mark"
            />
          ))}
        </View>
      ))}
      {rects.squares.map((square, i) => (
        <View
          // The count squares are drawn in order and never reorder.
          key={i}
          style={[styles.brass, square]}
          testID="gauge-piece"
        />
      ))}
    </View>
  );
}

/** The age gauge, drawn again only when it is handed other rectangles. */
export const AgeGauge = memo(AgeGaugeView);

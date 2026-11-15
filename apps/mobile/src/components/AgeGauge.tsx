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
 * Delegates: what is drawn to `gaugeOf`, whose gauge it is handed, and where
 * to `gaugeRects`; colours to the theme.
 *
 * Invariants: a gauge is made from its largest unit and that unit's count
 * alone, so a gauge with the same two is drawn the same. The page makes a new
 * gauge object at every tick of its clock; the gauge is drawn again, and its
 * rectangles worked out again, only when one of the two changes.
 */

import { memo, useMemo } from "react";
import { View } from "react-native";
import { gaugeRects, type Gauge } from "../lib/ageGauge";
import { themedStyles } from "../theme/themedStyles";
import { PAGE } from "../theme/tokens";

/** Props of `AgeGauge`. */
export interface AgeGaugeProps {
  /** What the gauge draws, from `gaugeOf`. */
  readonly gauge: Gauge;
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

function AgeGaugeView({ gauge }: AgeGaugeProps) {
  const styles = useStyles();
  const { unit, count } = gauge;
  // The unit and its count make the whole gauge, so they key its rectangles.
  const rects = useMemo(() => gaugeRects(gauge), [unit, count]);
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

/** Whether two gauges draw the same: the same largest unit and count. */
function isSameGauge(was: AgeGaugeProps, now: AgeGaugeProps): boolean {
  return (
    was.gauge.unit === now.gauge.unit && was.gauge.count === now.gauge.count
  );
}

/** The age gauge, drawn again only when its largest unit or that unit's count changes. */
export const AgeGauge = memo(AgeGaugeView, isSameGauge);

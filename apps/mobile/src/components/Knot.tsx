/**
 * A knot on the room's line, drawn: the reader's knot, a square of ink with
 * no rim beside the reader's own messages (`.e-knot`); or the hollow knot, a
 * paper square outlined in ink, where the thread runs on past nobody near
 * (`.e-knot-empty`).
 *
 * It draws the square alone, where its parent lays it. On the line it stands
 * at `KNOT_PLACE.readerLeft` or `KNOT_PLACE.hollowLeft` in a row's gutter,
 * which centres it on `PAGE.lineX`; the row says how far down. It carries
 * `knot`, as the mockup's `.e-knot` marks both.
 */

import { memo } from "react";
import { View } from "react-native";
import { HOLLOW_KNOT } from "../theme/parts/drawn";
import { themedStyles } from "../theme/themedStyles";
import { KNOT, STROKE } from "../theme/tokens";

/** Which knot: the reader's, or the hollow one of the page with nobody near. */
export type KnotKind = "reader" | "hollow";

/** Props of `Knot`. */
export interface KnotProps {
  readonly kind: KnotKind;
}

const useStyles = themedStyles((theme) => ({
  reader: {
    width: KNOT.size,
    height: KNOT.size,
    backgroundColor: theme.palette.ink,
  },
  hollow: {
    width: HOLLOW_KNOT.side,
    height: HOLLOW_KNOT.side,
    borderWidth: STROKE.line,
    borderColor: theme.palette.ink,
    backgroundColor: theme.palette.paper,
  },
}));

function KnotView({ kind }: KnotProps) {
  const styles = useStyles();
  return <View style={styles[kind]} testID="knot" />;
}

/** A knot on the line, drawn again only when its kind changes. */
export const Knot = memo(KnotView);

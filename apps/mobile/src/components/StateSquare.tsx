/**
 * A message's state, drawn as a square filled as far as the message got
 * (`.e-sg`): on its way, an empty grey outline; sent, filled grey; may not have
 * arrived, an ink outline half filled; refused, an ink outline crossed by a
 * slash. On ink, as in a strip that warns of danger, it is drawn in paper.
 *
 * The slash is laid longer than the square and turned, and the square cuts it
 * at its outline, as the mockup's does; nothing else reaches outside it. It
 * draws the square alone, where its parent lays it: in a status row it stands
 * `STATE_SQUARE.topInRow` below the row's top. It carries `state-square`.
 */

import { memo } from "react";
import { View } from "react-native";
import { STATE_SQUARE } from "../theme/parts/drawn";
import { themedStyles } from "../theme/themedStyles";
import { STROKE } from "../theme/tokens";

/** How far a message of the reader's got: the message log's own kinds. */
export type StateSquareKind = "pending" | "sent" | "notDelivered" | "refused";

/** Props of `StateSquare`. */
export interface StateSquareProps {
  readonly kind: StateSquareKind;
  /** Whether it stands on ink: drawn in paper. */
  readonly isOnInk?: boolean;
}

const useStyles = themedStyles((theme) => ({
  square: {
    flexShrink: 0,
    width: STATE_SQUARE.side,
    height: STATE_SQUARE.side,
    borderWidth: STROKE.edge,
    overflow: "hidden",
  },
  pending: { borderColor: theme.palette.grey },
  sent: {
    borderColor: theme.palette.grey,
    backgroundColor: theme.palette.grey,
  },
  notDelivered: { borderColor: theme.palette.ink },
  refused: { borderColor: theme.palette.ink },
  onInk: { borderColor: theme.palette.paper },
  sentOnInk: { backgroundColor: theme.palette.paper },
  half: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: STATE_SQUARE.halfWidth,
  },
  slash: {
    position: "absolute",
    left: STATE_SQUARE.slashLeft,
    top: STATE_SQUARE.slashTop,
    width: STATE_SQUARE.slashLength,
    height: STROKE.edge,
    transform: [{ rotate: `${String(STATE_SQUARE.slashTurnDeg)}deg` }],
  },
  ink: { backgroundColor: theme.palette.ink },
  paper: { backgroundColor: theme.palette.paper },
}));

function StateSquareView({ kind, isOnInk = false }: StateSquareProps) {
  const styles = useStyles();
  const mark = isOnInk ? styles.paper : styles.ink;
  return (
    <View
      style={[
        styles.square,
        styles[kind],
        isOnInk ? styles.onInk : undefined,
        isOnInk && kind === "sent" ? styles.sentOnInk : undefined,
      ]}
      testID="state-square"
    >
      {kind === "notDelivered" ? <View style={[styles.half, mark]} /> : null}
      {kind === "refused" ? <View style={[styles.slash, mark]} /> : null}
    </View>
  );
}

/** A message's state square, drawn again only when its props change. */
export const StateSquare = memo(StateSquareView);

/**
 * The raised key's surface (`.e-ctl`): a raised box outlined in ink, its left
 * and bottom edges heavier and meeting in the one turned corner, as the
 * room's line turns; filled with ink when its key is open. It holds its
 * children in a row, centred across it.
 *
 * It is a surface, not a press: the key that uses it is the press, and hands
 * it `isOpen` while it is open (and while it is pressed, since a pressed key
 * fills as an open one does). What it holds is drawn by that key: on an open
 * key a figure takes `isOnInk` and words are set in paper.
 *
 * It fills the box it is placed in, which sets its width and height, and is
 * never under `PRESS_MIN` high. It does nothing to what it holds: the key that
 * uses it puts any words in a box that may shrink (`flexShrink: 1`), since on
 * Android a text in a row keeps its own width and runs past the key's edge
 * where a browser would wrap it. The name key, the members key and the polls
 * key use it.
 */

import type { ReactNode } from "react";
import { View } from "react-native";
import { KEY } from "../theme/parts/drawn";
import { themedStyles } from "../theme/themedStyles";
import { PRESS_MIN, STROKE, TURN } from "../theme/tokens";

/** Props of `KeySurface`. */
export interface KeySurfaceProps {
  /** Whether its key is open: filled with ink. */
  readonly isOpen: boolean;
  readonly children: ReactNode;
  readonly testID?: string;
}

const useStyles = themedStyles((theme) => ({
  surface: {
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: KEY.gap,
    minHeight: PRESS_MIN,
    paddingLeft: KEY.padLeft,
    paddingRight: KEY.padRight,
    borderWidth: STROKE.edge,
    borderLeftWidth: STROKE.heavy,
    borderBottomWidth: STROKE.heavy,
    borderColor: theme.palette.ink,
    borderBottomLeftRadius: TURN.key,
    backgroundColor: theme.palette.raised,
  },
  open: { backgroundColor: theme.palette.ink },
}));

/** The raised key's surface. It takes children, which are new at every render of its key, so it is not remembered by its props. */
export function KeySurface({ isOpen, children, testID }: KeySurfaceProps) {
  const styles = useStyles();
  return (
    <View
      style={[styles.surface, isOpen ? styles.open : undefined]}
      testID={testID}
    >
      {children}
    </View>
  );
}

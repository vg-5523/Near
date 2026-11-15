/**
 * What a part of the room page is drawn as before it is built: an outlined
 * box of the part's size with the part's name in it.
 *
 * The name is a developer's label, never wording a person reads: the room
 * page is reached only through the development gallery while any part of it
 * is a placeholder.
 */

import type { ReactNode } from "react";
import { View } from "react-native";
import { PLACEHOLDER } from "../theme/parts/page";
import { themedStyles } from "../theme/themedStyles";
import { AppText } from "./AppText";

/** How a placeholder box is sized: a height of its own, and a width or its parent's, or filling what its parent gives it. */
export type PlaceholderSize =
  | { readonly height: number; readonly width?: number }
  | { readonly isFilling: true };

/** Props of `Placeholder`. */
export interface PlaceholderProps {
  /** The part's name, shown in the box. */
  readonly name: string;
  readonly size: PlaceholderSize;
  /** What the part holds that is drawn inside its box, such as a key placed in it. */
  readonly children?: ReactNode;
}

const useStyles = themedStyles((theme) => ({
  // On the paper ground, so a part laid over another, as the strip over the
  // conversation, covers what it lies on.
  box: {
    backgroundColor: theme.palette.paper,
    borderWidth: PLACEHOLDER.outline,
    borderStyle: "dashed",
    borderColor: theme.palette.faint,
    padding: PLACEHOLDER.pad,
    gap: PLACEHOLDER.pad,
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  filling: { flex: 1 },
}));

/** A part not yet built: its name in an outlined box of its size. */
export function Placeholder({ name, size, children }: PlaceholderProps) {
  const styles = useStyles();
  return (
    <View
      style={[
        styles.box,
        "isFilling" in size
          ? styles.filling
          : { height: size.height, width: size.width },
      ]}
      testID={`placeholder-${name}`}
    >
      <AppText variant="caption">{name}</AppText>
      {children}
    </View>
  );
}

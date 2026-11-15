/**
 * What a part of the room page is drawn as before it is built: an outlined
 * box of the part's size with the part's name in it, and the sheet's form of
 * it, a box at the page's foot over the dimmed page.
 *
 * The name is a developer's label, never wording a person reads: the room
 * page is reached only through the development gallery while any part of it
 * is a placeholder.
 */

import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { PLACEHOLDER } from "../theme/parts/page";
import { themedStyles } from "../theme/themedStyles";
import { say } from "../wording";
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
  layer: { flex: 1, justifyContent: "flex-end" },
  dim: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: theme.palette.dim,
  },
  sheet: {
    backgroundColor: theme.palette.raised,
    borderWidth: PLACEHOLDER.outline,
    borderStyle: "dashed",
    borderColor: theme.palette.faint,
    padding: PLACEHOLDER.pad,
    gap: PLACEHOLDER.pad,
  },
  fromTop: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    top: PLACEHOLDER.membersSheetTop,
  },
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

/** How a placeholder sheet stands: from the members sheet's top edge to the page's foot, or at the foot with a height of its own. */
export type PlaceholderSheetPlace =
  | { readonly isFromTop: true }
  | { readonly height: number }
  | { readonly minHeight: number };

/** Props of `PlaceholderSheet`. */
export interface PlaceholderSheetProps {
  readonly name: string;
  readonly place: PlaceholderSheetPlace;
  /** Closes the sheet: a press on the dim. */
  readonly close: () => void;
  readonly children?: ReactNode;
}

function sheetSize(place: PlaceholderSheetPlace) {
  if ("height" in place) {
    return { height: place.height };
  }
  if ("minHeight" in place) {
    return { minHeight: place.minHeight };
  }
  return null;
}

/** A sheet not yet built: the page dimmed, a press on the dim closing it, and its name in a box at the page's foot. */
export function PlaceholderSheet({
  name,
  place,
  close,
  children,
}: PlaceholderSheetProps) {
  const styles = useStyles();
  return (
    <View style={styles.layer}>
      <Pressable
        style={styles.dim}
        onPress={close}
        accessibilityRole="button"
        accessibilityLabel={say("sheet.close")}
        testID="sheet-dim"
      />
      <View
        style={[
          styles.sheet,
          "isFromTop" in place ? styles.fromTop : sheetSize(place),
        ]}
        testID={`placeholder-${name}`}
      >
        <AppText variant="caption">{name}</AppText>
        {children}
      </View>
    </View>
  );
}

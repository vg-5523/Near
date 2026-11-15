/**
 * A sheet over the room page (`.e-layer`, `.e-dim`, `.e-sheet`): the page
 * dimmed, and from the page's foot a raised sheet with an ink edge along its
 * top, its top-left corner turned and one soft shadow; in its head a title
 * block and a Close key, then what it holds.
 *
 * The dim fills the whole layer, so nothing under it can be pressed while a
 * sheet is open, the debug corner included; a press on the dim closes the
 * sheet. The Close key is the labelled way to close it, and the dim is not
 * told to a screen reader. The phone's back closes it, and Escape in a
 * browser (`useBackToClose`).
 *
 * How a sheet stands is its `form`:
 * - `tall`, from the highest top a sheet takes to the page's foot. What it
 *   holds stands in the sheet's own scroll, made at least as high as the room
 *   under the head, so a body whose style is `flex: 1`, as the polls panel's
 *   is, fills the sheet and scrolls itself, and any other body taller than
 *   the sheet scrolls in it. The shell places the polls panel in this form.
 * - `fit`, as high as what it holds, growing no higher than a tall sheet's
 *   top, and scrolling what it holds beyond that.
 * - `list`, as high as a tall sheet, with what it holds given the room under
 *   the head and never put in the sheet's scroll: for a body that is a list
 *   which scrolls itself, since a virtualized list must not stand inside
 *   another scroll of its direction.
 *
 * Owns: how a sheet stands over the page, and its dim.
 * Delegates: the Close key to `AppButton`, closing by a key to
 * `useBackToClose`.
 */

import type { ReactElement, ReactNode } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useBackToClose } from "../hooks/useBackToClose";
import { SHEET } from "../theme/parts/sheets";
import { themedStyles } from "../theme/themedStyles";
import { PAGE, STROKE, TURN } from "../theme/tokens";
import { say } from "../wording";
import { AppButton } from "./AppButton";
import { AppText } from "./AppText";

/** How a sheet stands; `Sheet`'s header says what each does. */
export type SheetForm = "tall" | "fit" | "list";

/** Props of `Sheet`. */
export interface SheetProps {
  /**
   * The sheet's title block, beside the Close key: a title, drawn as a
   * sheet's title, or the block itself, whose lines the sheet stacks with
   * the title block's gap.
   */
  readonly title: string | ReactElement;
  /** Closes the sheet. */
  readonly close: () => void;
  /** How it stands; `tall` when absent. */
  readonly form?: SheetForm;
  readonly children: ReactNode;
}

const useStyles = themedStyles((theme) => ({
  layer: { flex: 1 },
  dim: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: theme.palette.dim,
  },
  aboveTall: { height: SHEET.highestTop, flexShrink: 0 },
  aboveFit: { flexGrow: 1, flexShrink: 0, minHeight: SHEET.highestTop },
  sheet: {
    backgroundColor: theme.palette.raised,
    borderTopWidth: STROKE.line,
    borderTopColor: theme.palette.ink,
    borderTopLeftRadius: TURN.sheet,
    boxShadow: [
      {
        offsetX: 0,
        offsetY: SHEET.shadowOffsetY,
        blurRadius: SHEET.shadowBlur,
        color: theme.palette.shadow,
      },
    ],
  },
  sheetTall: { flex: 1 },
  sheetFit: { flexGrow: 0, flexShrink: 1 },
  head: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: SHEET.headGap,
    paddingTop: SHEET.headPadTop,
    paddingRight: SHEET.headPadRight,
    paddingBottom: SHEET.headPadBottom,
    paddingLeft: PAGE.sheetSide,
    borderBottomWidth: STROKE.hair,
    borderBottomColor: theme.palette.rule,
  },
  titles: { flex: 1, minWidth: 0, gap: SHEET.titlesGap },
  scroll: { flexGrow: 1, flexShrink: 1 },
  scrollFit: { flexGrow: 0, flexShrink: 1 },
  scrollContent: { flexGrow: 1 },
  body: { flex: 1 },
}));

/** A sheet over the page. */
export function Sheet({ title, close, form = "tall", children }: SheetProps) {
  const styles = useStyles();
  useBackToClose(close);
  return (
    <View style={styles.layer}>
      <Pressable
        style={styles.dim}
        onPress={close}
        accessible={false}
        focusable={false}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        aria-hidden
        testID="sheet-dim"
      />
      <View
        style={form === "fit" ? styles.aboveFit : styles.aboveTall}
        pointerEvents="none"
      />
      <View
        style={[
          styles.sheet,
          form === "fit" ? styles.sheetFit : styles.sheetTall,
        ]}
        role="dialog"
        aria-modal
        testID="sheet"
      >
        <View style={styles.head} testID="sheet-head">
          <View style={styles.titles}>
            {typeof title === "string" ? (
              <AppText variant="title">{title}</AppText>
            ) : (
              title
            )}
          </View>
          <AppButton
            label={say("sheet.close")}
            kind="secondary"
            onPress={close}
            testID="sheet-close"
          />
        </View>
        {form === "list" ? (
          <View style={styles.body}>{children}</View>
        ) : (
          <ScrollView
            style={form === "fit" ? styles.scrollFit : styles.scroll}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled
          >
            {children}
          </ScrollView>
        )}
      </View>
    </View>
  );
}

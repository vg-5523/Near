/**
 * The room page's top bar (`.e-bar`): the age gauge down its left column, the
 * room's name row, and under it the keys' row with the name key, a third key
 * placed after it, and the members key at the row's right end.
 *
 * The name row holds the room's name at its left, in brass, and the room's
 * age in words at its right end, never side by side; with no name the age
 * stands at the row's left. Its rows' heights and what it sheds at a larger
 * text scale are `barShedding`'s, from the theme's text scale and whether a
 * room name stands: above the scale at which the age takes a row of its own,
 * the age stands at the right end of a row under the room's name; with no
 * name it stays on the name row, at its left, and the bar has no age's row.
 * Beside a name the age keeps its own width; alone in its row it is cut short
 * on a bar too narrow for it, since the gauge tells the age as well. The bar
 * has no row for the room's reach.
 *
 * The third key stands between the two keys, never at the row's right end:
 * Expo Go's floating gear lies over a phone's top right corner, and the
 * members key there has its count again in the members sheet, while the
 * third key has no other way in.
 *
 * Whether the members key draws its figures is `barFit`'s: the bar measures
 * its own width, the third key's width and the members key's counts at their
 * widest, each at once after every commit, before the screen is painted, and
 * again on every layout after.
 *
 * Nothing in it is pressable left of `PAGE.keysLeft`, where the keys' row
 * begins: the page's top-left corner, which opens the debug screen, lies
 * under the gauge's column.
 *
 * Delegates: the gauge to `AgeGauge`, the keys to `NameKey` and `MembersKey`,
 * the rows' heights and what is shed to `barShedding`, the members' figures
 * to `barFit`, the age's words to the wording module.
 */

import {
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
  type RefObject,
} from "react";
import { Text, View, type HostInstance } from "react-native";
import { showsMemberFigures } from "../lib/barFit";
import { barShedding } from "../lib/barShedding";
import type { RoomPageActions, TopBarPart } from "../lib/roomPage";
import {
  AGE_FOOT_GAP,
  KEYS_GAP,
  NAME_ROW,
  WIDEST_COUNT,
} from "../theme/parts/topBar";
import { typeStyle } from "../theme/theme";
import { themedStyles } from "../theme/themedStyles";
import { useTheme } from "../theme/ThemeProvider";
import { PAGE, TYPE } from "../theme/tokens";
import { say } from "../wording";
import { AgeGauge } from "./AgeGauge";
import { MemberCounts, MembersKey } from "./MembersKey";
import { NameKey } from "./NameKey";

/** Props of `TopBar`. */
export interface TopBarProps {
  readonly bar: TopBarPart;
  readonly actions: RoomPageActions;
  /** A third key in the keys' row, between the name key and the members key; `null` for none. */
  readonly thirdKey: ReactElement | null;
}

/** A box's laid-out width, and what to hand the box to measure it. */
interface MeasuredWidth {
  readonly ref: RefObject<HostInstance | null>;
  /** The box's width; `null` until it has been measured. */
  readonly width: number | null;
  /** Measures again, after the box was laid out anew. */
  readonly measure: () => void;
}

const useStyles = themedStyles((theme) => ({
  bar: { backgroundColor: theme.palette.paper },
  nameRow: {
    position: "absolute",
    left: PAGE.gutter,
    right: PAGE.rowRight,
    top: NAME_ROW.top,
    flexDirection: "row",
    alignItems: "flex-end",
    overflow: "hidden",
  },
  namedRow: { justifyContent: "space-between", gap: NAME_ROW.gap },
  ageRow: {
    position: "absolute",
    left: PAGE.gutter,
    right: PAGE.rowRight,
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  roomName: {
    ...typeStyle(TYPE.roomName, theme),
    flexShrink: 1,
    minWidth: 0,
    color: theme.palette.line,
  },
  age: {
    ...typeStyle(TYPE.roomAge, theme),
    flexShrink: 0,
    color: theme.palette.line,
  },
  ageAlone: { flexShrink: 1, minWidth: 0 },
  ageOnNameRow: { marginBottom: AGE_FOOT_GAP },
  keys: {
    position: "absolute",
    left: PAGE.keysLeft,
    right: PAGE.inset,
    flexDirection: "row",
    gap: KEYS_GAP,
  },
  measure: { position: "absolute", left: 0, top: 0, opacity: 0 },
}));

/** The width of the box the returned `ref` is given: measured after every commit, before the screen is painted, and again when `measure` is called on a later layout. */
function useMeasuredWidth(): MeasuredWidth {
  const ref = useRef<HostInstance>(null);
  const [width, setWidth] = useState<number | null>(null);
  const measure = () => {
    const node = ref.current;
    if (node === null) {
      return;
    }
    const now = node.getBoundingClientRect().width;
    setWidth((was) => (was === now ? was : now));
  };
  useLayoutEffect(measure);
  return { ref, width, measure };
}

/** The top bar. */
export function TopBar({ bar, actions, thirdKey }: TopBarProps) {
  const theme = useTheme();
  const styles = useStyles();
  const { roomName } = bar;
  const shedding = barShedding(theme.fontScale, roomName !== null);
  const barBox = useMeasuredWidth();
  const thirdBox = useMeasuredWidth();
  const countsBox = useMeasuredWidth();
  const showsFigures = showsMemberFigures({
    barWidth: barBox.width,
    textScale: theme.fontScale,
    thirdKey: thirdKey === null ? null : { width: thirdBox.width },
    widestCountsWidth: countsBox.width,
  });
  const isAgeOwnRow = shedding.ageRowHeight !== null;
  const age = (
    <Text
      style={[
        styles.age,
        roomName === null || isAgeOwnRow ? styles.ageAlone : undefined,
        isAgeOwnRow ? undefined : styles.ageOnNameRow,
      ]}
      numberOfLines={NAME_ROW.lines}
      testID="room-age"
    >
      {say("room.age", { ageMs: bar.ageMs })}
    </Text>
  );
  return (
    <View
      ref={barBox.ref}
      style={[styles.bar, { height: shedding.height }]}
      onLayout={barBox.measure}
      testID="top-bar"
    >
      <AgeGauge gauge={bar.gauge} />
      <View
        ref={countsBox.ref}
        style={styles.measure}
        onLayout={countsBox.measure}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        aria-hidden
      >
        <MemberCounts
          hereCount={WIDEST_COUNT}
          awayCount={WIDEST_COUNT}
          isOnInk={false}
          testIDs={null}
        />
      </View>
      <View
        style={[
          styles.nameRow,
          roomName === null ? undefined : styles.namedRow,
          { height: shedding.nameRowHeight },
        ]}
      >
        {roomName === null ? null : (
          <Text
            style={styles.roomName}
            numberOfLines={NAME_ROW.lines}
            testID="room-name"
          >
            {roomName}
          </Text>
        )}
        {isAgeOwnRow ? null : age}
      </View>
      {shedding.ageRowHeight === null ? null : (
        <View
          style={[
            styles.ageRow,
            { top: shedding.nameRowHeight, height: shedding.ageRowHeight },
          ]}
        >
          {age}
        </View>
      )}
      <View
        style={[
          styles.keys,
          { top: shedding.keysTop, height: shedding.keysHeight },
        ]}
      >
        <NameKey
          nameKey={bar.nameKey}
          actions={actions}
          isNameAlone={shedding.isNameAlone}
        />
        {thirdKey === null ? null : (
          <View ref={thirdBox.ref} onLayout={thirdBox.measure}>
            {thirdKey}
          </View>
        )}
        <MembersKey
          membersKey={bar.membersKey}
          actions={actions}
          showsFigures={showsFigures}
        />
      </View>
    </View>
  );
}

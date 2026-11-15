/**
 * The room page's top bar (`.e-bar`): the age gauge down its left column, the
 * room's name row, and under it the keys' row with the name key, the members
 * key and a third key placed in the row after them.
 *
 * The name row holds the room's name at its left, in brass, and the room's
 * age in words at its right end, never side by side; with no name the age
 * stands at the row's left. Its rows' heights and what it sheds at a larger
 * text scale are `barShedding`'s, from the theme's text scale: above the
 * scale at which the age takes a row of its own, the age stands at the right
 * end of a row under the name; with no name it stays on the name row, at its
 * left, and the row under it stays empty. The bar has no row for the room's
 * reach.
 *
 * Nothing in it is pressable left of `PAGE.keysLeft`, where the keys' row
 * begins: the page's top-left corner, which opens the debug screen, lies
 * under the gauge's column.
 *
 * Delegates: the gauge to `AgeGauge`, the keys to `NameKey` and `MembersKey`,
 * the rows' heights and what is shed to `barShedding`, the age's words to the
 * wording module.
 */

import type { ReactElement } from "react";
import { Text, View } from "react-native";
import { barShedding } from "../lib/barShedding";
import type { RoomPageActions, TopBarPart } from "../lib/roomPage";
import { AGE_FOOT_GAP, KEYS_GAP, NAME_ROW } from "../theme/parts/topBar";
import { typeStyle } from "../theme/theme";
import { themedStyles } from "../theme/themedStyles";
import { useTheme } from "../theme/ThemeProvider";
import { PAGE, TYPE } from "../theme/tokens";
import { say } from "../wording";
import { AgeGauge } from "./AgeGauge";
import { MembersKey } from "./MembersKey";
import { NameKey } from "./NameKey";

/** Props of `TopBar`. */
export interface TopBarProps {
  readonly bar: TopBarPart;
  readonly actions: RoomPageActions;
  /** A third key in the keys' row, after the members key; `null` for none. */
  readonly thirdKey: ReactElement | null;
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
  ageOnNameRow: { marginBottom: AGE_FOOT_GAP },
  keys: {
    position: "absolute",
    left: PAGE.keysLeft,
    right: PAGE.inset,
    flexDirection: "row",
    gap: KEYS_GAP,
  },
}));

/** The top bar. */
export function TopBar({ bar, actions, thirdKey }: TopBarProps) {
  const theme = useTheme();
  const styles = useStyles();
  const shedding = barShedding(theme.fontScale);
  const { roomName } = bar;
  const ageRowHeight = roomName === null ? null : shedding.ageRowHeight;
  const age = (isOnNameRow: boolean) => (
    <Text
      style={[styles.age, isOnNameRow ? styles.ageOnNameRow : undefined]}
      testID="room-age"
    >
      {say("room.age", { ageMs: bar.ageMs })}
    </Text>
  );
  return (
    <View style={[styles.bar, { height: shedding.height }]} testID="top-bar">
      <AgeGauge gauge={bar.gauge} />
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
        {ageRowHeight === null ? age(true) : null}
      </View>
      {ageRowHeight === null ? null : (
        <View
          style={[
            styles.ageRow,
            { top: shedding.nameRowHeight, height: ageRowHeight },
          ]}
        >
          {age(false)}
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
        <MembersKey
          membersKey={bar.membersKey}
          actions={actions}
          showsFigures={shedding.showsMemberFigures}
        />
        {thirdKey}
      </View>
    </View>
  );
}

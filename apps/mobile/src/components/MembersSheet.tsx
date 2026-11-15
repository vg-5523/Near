/**
 * The members sheet (`.e-sheet-members`): how many people are in the room
 * and the room's sentence, then every member in the room's order, each by
 * their figure and their label.
 *
 * The reader and someone away are marked as the app's member label marks
 * them, "(you)" and "(away)", and as the mockup draws them: the reader's
 * label underlined, an away member's label in grey and lighter and their
 * figure in outline.
 *
 * The list scrolls itself and draws only the rows near what is in view, a
 * screenful first, so a room of hundreds is never drawn whole. A row grows
 * with a name that wraps, so no name is cut. The reader's underline is a bar
 * under their label while it stands on one line, drawn at the face's
 * baseline and `TEXT_LINE`'s offset below it; once it wraps it is the
 * platform's own underline, under every line.
 *
 * Delegates: how the sheet stands to `Sheet`, a figure to `Figure`, the
 * sentences to the wording module.
 */

import { memo, useCallback, useState } from "react";
import {
  FlatList,
  Text,
  View,
  type LayoutChangeEvent,
  type ListRenderItem,
} from "react-native";
import type {
  MemberEntry,
  MembersSheetPart,
  RoomPageActions,
} from "../lib/roomPage";
import { MEMBER_FIGURE, MEMBER_ROW } from "../theme/parts/sheets";
import { typeStyle } from "../theme/theme";
import { themedStyles } from "../theme/themedStyles";
import { useTheme } from "../theme/ThemeProvider";
import { PAGE, TEXT_LINE, TYPE } from "../theme/tokens";
import { say } from "../wording";
import { AppText } from "./AppText";
import { Figure } from "./Figure";
import { Sheet } from "./Sheet";

/** Props of `MembersSheet`. */
export interface MembersSheetProps {
  readonly members: MembersSheetPart;
  readonly actions: RoomPageActions;
}

/** The rows drawn first: more than one screenful of the tallest frame holds at a text scale of 1. */
const FIRST_ROWS = 20;

/** How many screenfuls of rows are kept drawn round the one in view, that one included. */
const SCREENS_KEPT = 5;

/** How many rows are drawn at a time while the list catches up with a scroll. */
const ROWS_PER_BATCH = 10;

const useStyles = themedStyles((theme) => ({
  list: { flex: 1 },
  listContent: { paddingVertical: MEMBER_ROW.listPadY },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: MEMBER_ROW.gap,
    paddingVertical: MEMBER_ROW.padY,
    paddingHorizontal: PAGE.sheetSide,
  },
  // On Android a text in a row keeps the width of its words: its box shrinks.
  name: { flexShrink: 1 },
  here: { color: theme.palette.ink },
  away: { color: theme.palette.grey },
  wrappedUnderline: {
    textDecorationLine: "underline",
    textDecorationColor: theme.palette.ink,
  },
  underline: {
    position: "absolute",
    left: 0,
    right: 0,
    height: TEXT_LINE.underline,
    backgroundColor: theme.palette.ink,
  },
}));

/** A member's label, set as the mockup sets it, and underlined when it is the reader's. */
function MemberLabel({ member }: { readonly member: MemberEntry }) {
  const theme = useTheme();
  const styles = useStyles();
  const [isWrapped, setIsWrapped] = useState(false);
  const role = member.isAway ? TYPE.memberNameAway : TYPE.memberName;
  // What the platform draws: the role's size and line at the text scale in force.
  const drawnLine = role.line * theme.fontScale;
  const onLayout = useCallback(
    (event: LayoutChangeEvent) => {
      setIsWrapped(Math.round(event.nativeEvent.layout.height / drawnLine) > 1);
    },
    [drawnLine],
  );
  const label = say("chat.member", {
    nickname: member.nickname,
    isReader: member.isReader,
    isAway: member.isAway,
  });
  return (
    <View style={styles.name}>
      <Text
        style={[
          typeStyle(role, theme),
          member.isAway ? styles.away : styles.here,
          member.isReader && isWrapped ? styles.wrappedUnderline : null,
        ]}
        onLayout={member.isReader ? onLayout : undefined}
        testID="member-name"
      >
        {label}
      </Text>
      {member.isReader && !isWrapped ? (
        <View
          style={[
            styles.underline,
            {
              top:
                MEMBER_ROW.nameBaseline * theme.fontScale +
                TEXT_LINE.underlineOffset,
            },
          ]}
          testID="member-underline"
        />
      ) : null}
    </View>
  );
}

/** One member's row: their figure, in outline when away, and their label. */
const MemberRow = memo(function MemberRow({
  member,
}: {
  readonly member: MemberEntry;
}) {
  const styles = useStyles();
  return (
    <View style={styles.row} testID="member-row">
      <Figure
        number={member.figure}
        size={MEMBER_FIGURE}
        isAway={member.isAway}
      />
      <MemberLabel member={member} />
    </View>
  );
});

const renderMember: ListRenderItem<MemberEntry> = ({ item }) => (
  <MemberRow member={item} />
);

function memberKeyOf(member: MemberEntry): string {
  return member.memberKey;
}

/** The members sheet. */
export function MembersSheet({ members, actions }: MembersSheetProps) {
  const styles = useStyles();
  return (
    <Sheet
      title={
        <>
          <AppText variant="title">
            {say("room.members", { count: members.count })}
          </AppText>
          <AppText variant="caption">
            {say("chat.room", {
              beganAtMs: members.beganAtMs,
              memberCount: members.count,
              reachM: members.reachM,
            })}
          </AppText>
        </>
      }
      close={actions.closeSheet}
      form="list"
    >
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={members.members}
        renderItem={renderMember}
        keyExtractor={memberKeyOf}
        initialNumToRender={FIRST_ROWS}
        windowSize={SCREENS_KEPT}
        maxToRenderPerBatch={ROWS_PER_BATCH}
        nestedScrollEnabled
        testID="members-list"
      />
    </Sheet>
  );
}

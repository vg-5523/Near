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
 * screenful first, so a room of hundreds is never drawn whole; its foot is
 * clear of the page's bottom inset. A row grows with a name that wraps, so
 * no name is cut. The reader's underline is a bar under their label while it
 * stands on one line, drawn at the face's baseline and `TEXT_LINE`'s offset
 * below it; once it wraps it is the platform's own underline, under every
 * line. Whether it wraps is measured after every commit, before the screen is
 * painted, and again when the label is laid out anew.
 *
 * Delegates: how the sheet stands to `Sheet`, a figure to `Figure`, the
 * sentences to the wording module, lines from a height to `linesIn`.
 */

import { memo, useLayoutEffect, useRef, useState } from "react";
import {
  FlatList,
  Text,
  View,
  type HostInstance,
  type ListRenderItem,
} from "react-native";
import { drawnLineHeight } from "../lib/composerHeight";
import { linesFor, linesIn, type MeasuredLines } from "../lib/nameKeyForm";
import type {
  MemberEntry,
  MembersSheetPart,
  RoomPageActions,
} from "../lib/roomPage";
import { MEMBER_FIGURE, MEMBER_ROW, MEMBERS_LIST } from "../theme/parts/sheets";
import { typeStyle } from "../theme/theme";
import { themedStyles } from "../theme/themedStyles";
import { useTheme } from "../theme/ThemeProvider";
import { PAGE, TEXT_LINE, TYPE } from "../theme/tokens";
import { say } from "../wording";
import { AppText } from "./AppText";
import { Figure } from "./Figure";
import { Sheet } from "./Sheet";
import { isScrollBarShown } from "./transcriptScrollBar";

/** Props of `MembersSheet`. */
export interface MembersSheetProps {
  readonly members: MembersSheetPart;
  readonly actions: RoomPageActions;
  /** The page's bottom inset, which the list's foot stays clear of. */
  readonly bottomInset: number;
}

/** The lines a label fills to stand on one line. */
const ONE_LINE = 1;

const useStyles = themedStyles((theme) => ({
  list: { flex: 1 },
  listContent: { paddingTop: MEMBER_ROW.listPadY },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: MEMBER_ROW.gap,
    paddingVertical: MEMBER_ROW.padY,
    paddingHorizontal: PAGE.sheetSide,
  },
  // On Android a text in a row keeps the width of its words: its box shrinks.
  name: { flexShrink: 1 },
  here: { ...typeStyle(TYPE.memberName, theme), color: theme.palette.ink },
  away: {
    ...typeStyle(TYPE.memberNameAway, theme),
    color: theme.palette.grey,
  },
  wrappedUnderline: {
    textDecorationLine: "underline",
    textDecorationColor: theme.palette.ink,
  },
  underline: {
    position: "absolute",
    left: 0,
    right: 0,
    // The label is drawn at the theme's text scale, and its baseline moves
    // down with it.
    top: MEMBER_ROW.nameBaseline * theme.fontScale + TEXT_LINE.underlineOffset,
    height: TEXT_LINE.underline,
    backgroundColor: theme.palette.ink,
  },
}));

/** A member's label, as the app's member label words it. */
function labelOf(member: MemberEntry): string {
  return say("chat.member", {
    nickname: member.nickname,
    isReader: member.isReader,
    isAway: member.isAway,
    isSilenced: member.isSilenced,
  });
}

/** The label of someone other than the reader: no underline, so nothing is measured. */
function OtherLabel({ member }: { readonly member: MemberEntry }) {
  const styles = useStyles();
  return (
    <View style={styles.name}>
      <Text
        style={member.isAway ? styles.away : styles.here}
        testID="member-name"
      >
        {labelOf(member)}
      </Text>
    </View>
  );
}

/** The reader's label, underlined: by a bar while it stands on one line, by the platform's underline once it wraps. */
function ReaderLabel({ member }: { readonly member: MemberEntry }) {
  const theme = useTheme();
  const styles = useStyles();
  const label = labelOf(member);
  const line = drawnLineHeight(TYPE.memberName, theme);
  const ref = useRef<HostInstance>(null);
  const drawn = useRef({ label, line });
  const [measured, setMeasured] = useState<MeasuredLines | null>(null);
  const measure = () => {
    const node = ref.current;
    if (node === null) {
      return;
    }
    const now = drawn.current;
    const lines = linesIn(node.getBoundingClientRect().height, now.line);
    setMeasured((was) =>
      was !== null && was.text === now.label && was.lines === lines
        ? was
        : { text: now.label, lines },
    );
  };
  useLayoutEffect(() => {
    drawn.current = { label, line };
    measure();
  });
  const lines = linesFor(measured, label);
  const isWrapped = lines !== null && lines > ONE_LINE;
  return (
    <View style={styles.name}>
      <Text
        ref={ref}
        style={[styles.here, isWrapped ? styles.wrappedUnderline : null]}
        onLayout={measure}
        testID="member-name"
      >
        {label}
      </Text>
      {isWrapped ? null : (
        <View style={styles.underline} testID="member-underline" />
      )}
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
      {member.isReader ? (
        <ReaderLabel member={member} />
      ) : (
        <OtherLabel member={member} />
      )}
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
export function MembersSheet({
  members,
  actions,
  bottomInset,
}: MembersSheetProps) {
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
      bottomInset={bottomInset}
    >
      <FlatList
        style={styles.list}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: MEMBER_ROW.listPadY + bottomInset },
        ]}
        data={members.members}
        renderItem={renderMember}
        keyExtractor={memberKeyOf}
        initialNumToRender={MEMBERS_LIST.firstRows}
        windowSize={MEMBERS_LIST.screensKept}
        maxToRenderPerBatch={MEMBERS_LIST.rowsPerBatch}
        showsVerticalScrollIndicator={isScrollBarShown}
        nestedScrollEnabled
        testID="members-list"
      />
    </Sheet>
  );
}

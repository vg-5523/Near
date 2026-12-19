/**
 * The conversation: every row of it in order, its foot, and what keeps the
 * newest message in view while the reader is at the end. The list, what it
 * follows and when it is shown are the hooks' work; this draws the rows.
 */

import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type ReactElement,
} from "react";
import {
  FlatList,
  StyleSheet,
  View,
  type ListRenderItemInfo,
  type ListViewToken,
} from "react-native";
import { useShownAtTarget } from "../../hooks/useShownAtTarget";
import { useTranscriptFollow } from "../../hooks/useTranscriptFollow";
import { brickPlace } from "../../lib/brickRows";
import type { RoomPageActions, TranscriptPart } from "../../lib/roomPage";
import type { TranscriptRow } from "../../lib/transcriptRows";
import { BRICK_PAGE, CONVERSATION } from "../../theme/parts/brick";
import { TRANSCRIPT_LIST } from "../../theme/parts/transcript";
import { say } from "../../wording";
import { isScrollBarShown } from "../transcriptScrollBar";
import { BrickText } from "./BrickText";
import { ChangeRow, GapRow, JoinRow } from "./EventRow";
import { MessageBrick } from "./MessageBrick";
import { PollBrick } from "./PollBrick";
import { useGround } from "./useGround";

/** Props of `Conversation`. */
export interface ConversationProps {
  readonly transcript: TranscriptPart;
  readonly actions: RoomPageActions;
}

const styles = StyleSheet.create({
  conversation: { flex: 1 },
  list: { flex: 1 },
  unseen: { opacity: 0 },
  content: {
    flexGrow: 1,
    justifyContent: "flex-end",
    paddingHorizontal: BRICK_PAGE.side,
    paddingTop: BRICK_PAGE.listPad,
  },
  foot: { paddingBottom: BRICK_PAGE.listPad },
  empty: {
    paddingTop: CONVERSATION.emptyPadTop,
    maxWidth: CONVERSATION.emptyMaxWidth,
  },
});

/** A row's key. */
function rowKey(row: TranscriptRow): string {
  return row.key;
}

/** One row: `index` of `rows`, dropping into place if it `isNew`. */
function Row({
  rows,
  index,
  isNew,
  actions,
}: {
  readonly rows: readonly TranscriptRow[];
  readonly index: number;
  readonly isNew: boolean;
  readonly actions: RoomPageActions;
}): ReactElement | null {
  const row = rows[index];
  if (row === undefined) {
    return null;
  }
  const { isHead, timeAtMs } = brickPlace(rows, index);
  switch (row.kind) {
    case "message":
      return (
        <>
          <GapRow gap={null} timeAtMs={timeAtMs} />
          <MessageBrick
            row={row}
            isHead={isHead}
            isNew={isNew}
            tryAgain={actions.tryAgain}
            playVoice={actions.playVoice}
            seekVoice={actions.seekVoice}
            voicePositionMs={actions.voicePositionMs}
          />
        </>
      );
    case "silence":
    case "notHeard":
      return <GapRow gap={row} timeAtMs={timeAtMs} />;
    case "marker":
      return row.sentence === "chat.pollOpened" ? (
        <PollBrick row={row} isNew={isNew} />
      ) : (
        <JoinRow row={row} />
      );
  }
}

/** What stands under the last row: what changed last in the room, and the sentence of a conversation with no message. */
const Foot = memo(function Foot({
  quiet,
  emptySentence,
}: Pick<TranscriptPart, "quiet" | "emptySentence">) {
  const { soft } = useGround();
  return (
    <View style={styles.foot}>
      {quiet?.map((row) => (
        <ChangeRow key={row.kind} row={row} />
      ))}
      {emptySentence === null ? null : (
        <View style={styles.empty}>
          <BrickText role="body" color={soft} testID="no-messages">
            {say(emptySentence)}
          </BrickText>
        </View>
      )}
    </View>
  );
});

function ConversationView({ transcript, actions }: ConversationProps) {
  const { rows, pull, quiet, emptySentence } = transcript;
  // The rows that have been drawn: what was there when the page opened does not drop in.
  const [drawn] = useState(() => new Set(rows.map(rowKey)));
  useEffect(() => {
    for (const row of rows) {
      drawn.add(row.key);
    }
  }, [rows, drawn]);
  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<TranscriptRow>) => (
      <Row
        rows={rows}
        index={index}
        isNew={!drawn.has(item.key)}
        actions={actions}
      />
    ),
    [rows, drawn, actions],
  );
  const list = useRef<ComponentRef<typeof FlatList<TranscriptRow>>>(null);
  const [startKey] = useState(() => pull.toKey);
  // A list that starts at a row is shown when it has gone there, by the timer.
  const { isShown, noteViewable: noteShown } = useShownAtTarget(
    rows.length,
    startKey === null ? (rows.at(-1)?.key ?? null) : null,
  );
  const {
    follow,
    noteContentSize,
    noteScroll,
    noteInView,
    noteScrollToIndexFailed,
  } = useTranscriptFollow({
    list,
    rows,
    pull,
    footInset: 0,
    startKey,
    noteView: actions.noteView,
  });
  // One callback for the list's whole life, which refuses another.
  const noteViewable = useCallback(
    (info: { readonly viewableItems: readonly ListViewToken[] }) => {
      noteShown(info);
      noteInView(info);
    },
    [noteShown, noteInView],
  );
  const foot = useMemo(
    () => <Foot quiet={quiet} emptySentence={emptySentence} />,
    [quiet, emptySentence],
  );
  return (
    <View
      style={[styles.conversation, { backgroundColor: useGround().ground }]}
    >
      <FlatList
        ref={list}
        style={[styles.list, isShown ? null : styles.unseen]}
        contentContainerStyle={styles.content}
        data={rows}
        renderItem={renderItem}
        keyExtractor={rowKey}
        ListFooterComponent={foot}
        initialNumToRender={TRANSCRIPT_LIST.firstRows}
        windowSize={TRANSCRIPT_LIST.windowScreens}
        maxToRenderPerBatch={TRANSCRIPT_LIST.rowsPerBatch}
        showsVerticalScrollIndicator={isScrollBarShown}
        onContentSizeChange={noteContentSize}
        onLayout={follow}
        onScroll={noteScroll}
        onViewableItemsChanged={noteViewable}
        onScrollToIndexFailed={noteScrollToIndexFailed}
        keyboardShouldPersistTaps="handled"
        testID="transcript"
      />
    </View>
  );
}

/** The conversation, drawn again only when its part of the model changes. */
export const Conversation = memo(ConversationView);

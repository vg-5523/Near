/**
 * The conversation: every row of it in order, its foot, and what keeps the
 * newest message in view while the reader is at the end. The list, what it
 * follows and when it is shown are the hooks' work; this draws the rows.
 */

import {
  memo,
  use,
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
import { MotionContext } from "../../hooks/useReducedMotion";
import { useShownAtTarget } from "../../hooks/useShownAtTarget";
import { useTranscriptFollow } from "../../hooks/useTranscriptFollow";
import { brickPlace } from "../../lib/brickRows";
import type { RoomPageActions, TranscriptPart } from "../../lib/roomPage";
import type { QuietRow } from "../../lib/roomChange";
import type { TranscriptRow } from "../../lib/transcriptRows";
import { BRICK_PAGE, CONVERSATION } from "../../theme/parts/brick";
import { NEW_FOR_MS } from "../../theme/parts/motion";
import { TRANSCRIPT_LIST } from "../../theme/parts/transcript";
import { say } from "../../wording";
import { isScrollBarShown } from "../transcriptScrollBar";
import { BrickKey } from "./BrickKey";
import { BrickText } from "./BrickText";
import { ChangeRow, GapRow, JoinRow } from "./EventRow";
import { LifeContext } from "./lifeContext";
import { LightBrick } from "./LightBrick";
import { MessageBrick } from "./MessageBrick";
import { PollBrick } from "./PollBrick";
import { ShoutBrick } from "./ShoutBrick";
import { WaveRow } from "./WaveRow";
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
  wave: { alignItems: "flex-start", paddingTop: CONVERSATION.wavePadTop },
});

/** What the list knows a row by. */
function rowKey(row: TranscriptRow): string {
  return row.kind === "message" ? row.listKey : row.key;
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
            pickMember={actions.pickMember}
          />
        </>
      );
    case "silence":
    case "notHeard":
      return <GapRow gap={row} timeAtMs={timeAtMs} />;
    case "marker":
      switch (row.sentence) {
        case "chat.pollOpened":
          return <PollBrick row={row} isNew={isNew} />;
        case "chat.shout":
          return <ShoutBrick row={row} isNew={isNew} />;
        case "chat.light":
          return <LightBrick row={row} isNew={isNew} />;
        case "chat.waves":
          return (
            <WaveRow
              row={row}
              isNew={isNew}
              isLast={
                !rows
                  .slice(index + 1)
                  .some(
                    (later) =>
                      later.kind === "marker" &&
                      later.sentence === "chat.waves",
                  )
              }
            />
          );
        default:
          return <JoinRow row={row} isNew={isNew} />;
      }
  }
}

/** A quiet row's key, another one when what it tells is another thing. */
function changeKey(row: QuietRow): string {
  return "count" in row
    ? `${row.kind}:${String(row.count)}:${row.figures.join()}`
    : `${row.kind}:${String(row.figure)}`;
}

/** The key to wave while nobody has written, unless the card under it has one. */
function EmptyWave() {
  const {
    life: { canWave, wave },
    isWaveOnCard,
  } = use(LifeContext);
  return canWave && !isWaveOnCard ? (
    <View style={styles.wave}>
      <BrickKey
        look="white"
        size="small"
        word={say("wave.do")}
        sign="wave"
        onPress={wave}
        testID="empty-wave"
      />
    </View>
  ) : null;
}

/** What stands under the last row: what changed last in the room, and the sentence of a conversation with no message. */
const Foot = memo(function Foot({
  quiet,
  emptySentence,
}: Pick<TranscriptPart, "quiet" | "emptySentence">) {
  const { soft } = useGround();
  const [atFirst] = useState(quiet);
  return (
    <View style={styles.foot}>
      {quiet?.map((row) => (
        <ChangeRow key={changeKey(row)} row={row} isNew={quiet !== atFirst} />
      ))}
      {emptySentence === null ? null : (
        <View style={styles.empty}>
          <BrickText role="body" color={soft} testID="no-messages">
            {say(emptySentence)}
          </BrickText>
          <EmptyWave />
        </View>
      )}
    </View>
  );
});

function ConversationView({ transcript, actions }: ConversationProps) {
  const { rows, pull, quiet, emptySentence } = transcript;
  // The rows that are old: what was there when the page opened, and what came
  // a moment ago. The list draws a new row a little after it is handed it.
  const [old] = useState(() => new Set(rows.map(rowKey)));
  useEffect(() => {
    setTimeout(() => {
      for (const row of rows) {
        old.add(rowKey(row));
      }
    }, NEW_FOR_MS);
  }, [rows, old]);
  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<TranscriptRow>) => (
      <Row
        rows={rows}
        index={index}
        isNew={!old.has(rowKey(item))}
        actions={actions}
      />
    ),
    [rows, old, actions],
  );
  const isStill = use(MotionContext);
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
    noteDrag,
    noteInView,
    noteScrollToIndexFailed,
  } = useTranscriptFollow({
    list,
    rows,
    pull,
    footInset: 0,
    startKey,
    isGliding: isShown && isStill === false,
    noteView: actions.noteView,
  });
  // One callback for the list's whole life, which refuses another.
  const noteViewable = useCallback(
    ({
      viewableItems: tokens,
    }: {
      readonly viewableItems: readonly ListViewToken[];
    }) => {
      // The page goes by the rows' own keys, and the list by what it knows them by.
      const viewableItems = tokens.map((token) => ({
        ...token,
        key: (token.item as TranscriptRow).key,
      }));
      noteShown({ viewableItems });
      noteInView({ viewableItems });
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
        onScrollBeginDrag={noteDrag}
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

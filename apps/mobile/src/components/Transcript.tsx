/**
 * The conversation: the room's still line the height of the conversation,
 * and over it the list of rows, running under the stack over the
 * conversation's foot; the list's own content ends in a space as tall as the
 * stack, as the mockup's hidden copy of the stack ends its rows, so the last
 * row can be read clear of it.
 *
 * The still line is drawn here and nowhere else, as the lowest layer. The
 * rows lie over it and are see-through but for what they draw; a silence and
 * a not-heard stretch cover it and draw their own piece. Under the last row
 * stand the row to the present, the quiet rows that tell the newest change of
 * who is here, the sentence of a conversation with no message yet, and the
 * space for the stack. A short conversation stands at the
 * foot, with the line running on above it.
 *
 * The list draws only the rows near the view, each keyed by its row's key and
 * drawn again only when its row changes. It follows the newest only while the
 * reader stands at the end (`useTranscriptFollow`): a new row, the row to the
 * present and a taller stack are followed there; away from it, nothing moves
 * the list but the reader, a line the reader writes, and the page sending it
 * to the newest. It tells the page where it stands, at the end or with which
 * row last in view, and the page counts what arrived below. Scrolled away
 * from the end, a row drawn or dropped above the view keeps the rows in view
 * still only where the browser anchors its scroll; a phone keeps nothing in
 * place, since the list sets no `maintainVisibleContentPosition`.
 *
 * It first draws a few rows from the oldest and then goes to the end, never
 * starting from a row further down (`initialScrollIndex`): in the web build a
 * row's place is measured once, when it first lays out, and the newest rows
 * drawn first would keep the places they had before the space for the rows
 * above them stood, and the list would never settle. Those first rows stay
 * drawn for the list's whole life, so they are few. Until it has gone to the
 * end it would show the oldest rows and then run down through the whole
 * conversation as the rows on the way are drawn, so a conversation longer
 * than those first rows is laid out unseen until its last row is in view, or
 * until `TRANSCRIPT_LIST.revealWithinMs` has passed, whichever is first; the
 * still line shows meanwhile. The list's scroll bar is hidden in the web
 * build, where a desktop browser's bar would take the text's width
 * (`transcriptScrollBar`).
 *
 * Owns: whether the list is shown yet, and the row it starts at.
 * Delegates: following the newest and telling where the list stands to
 * `useTranscriptFollow`.
 */

import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type ReactElement,
} from "react";
import {
  FlatList,
  Text,
  View,
  type ListRenderItemInfo,
  type ListViewToken,
} from "react-native";
import { useTranscriptFollow } from "../hooks/useTranscriptFollow";
import type { RoomPageActions, TranscriptPart } from "../lib/roomPage";
import type { TranscriptRow, TranscriptTail } from "../lib/transcriptRows";
import {
  EMPTY_ROW,
  TRANSCRIPT_FOOT,
  TRANSCRIPT_LIST,
} from "../theme/parts/transcript";
import { typeStyle } from "../theme/theme";
import { themedStyles } from "../theme/themedStyles";
import { PAGE, ROOM_LINE_LEFT, STROKE, TYPE } from "../theme/tokens";
import { say } from "../wording";
import { LineSegment } from "./LineSegment";
import { MarkerRow } from "./MarkerRow";
import { MessageRow } from "./MessageRow";
import { QuietRow } from "./QuietRow";
import { SilenceRow } from "./SilenceRow";
import { isScrollBarShown } from "./transcriptScrollBar";

/** Props of `Transcript`. */
export interface TranscriptProps {
  readonly transcript: TranscriptPart;
  readonly actions: RoomPageActions;
  /** The height of the stack over the conversation's foot: the space the list's own content ends in, never a margin of the list's box. */
  readonly footInset: number;
}

const useStyles = themedStyles((theme) => ({
  conversation: { flex: 1 },
  stillLine: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: ROOM_LINE_LEFT,
    width: STROKE.line,
  },
  list: { flex: 1 },
  unseen: { opacity: 0 },
  content: { flexGrow: 1, justifyContent: "flex-end" },
  foot: { paddingBottom: TRANSCRIPT_FOOT.pad },
  empty: {
    flexDirection: "row",
    paddingTop: EMPTY_ROW.padTop,
    paddingBottom: EMPTY_ROW.padBottom,
    paddingLeft: EMPTY_ROW.textLeft,
    paddingRight: PAGE.textRight,
  },
  emptyText: {
    ...typeStyle(TYPE.noMessages, theme),
    color: theme.palette.grey,
    flexShrink: 1,
    maxWidth: EMPTY_ROW.textMaxWidth,
  },
}));

/** A row's key: a message's id, the token of the reader's line not yet delivered, a marker's, or the next line's with its prefix. */
function rowKey(row: TranscriptRow): string {
  return row.key;
}

/** The component that draws `row`; a poll's marker line runs `openPolls` when pressed, a failed line's key `tryAgain`, and a voice memo's `playVoice`, or `seekVoice` on its waveform. */
function renderRow(
  { item }: ListRenderItemInfo<TranscriptRow>,
  openPolls: () => void,
  keys: Pick<
    RoomPageActions,
    "tryAgain" | "playVoice" | "seekVoice" | "voicePositionMs"
  >,
): ReactElement {
  switch (item.kind) {
    case "message":
      return (
        <MessageRow
          row={item}
          tryAgain={keys.tryAgain}
          playVoice={keys.playVoice}
          seekVoice={keys.seekVoice}
          voicePositionMs={keys.voicePositionMs}
        />
      );
    case "silence":
    case "notHeard":
      return <SilenceRow quiet={item} />;
    case "marker":
      return <MarkerRow row={item} openPolls={openPolls} />;
  }
}

/** Props of `Foot`. */
interface FootProps {
  readonly tail: TranscriptTail | null;
  readonly quiet: TranscriptPart["quiet"];
  readonly emptySentence: TranscriptPart["emptySentence"];
  readonly footInset: number;
}

/** What stands under the last row: the row to the present, the quiet rows of the newest change, the sentence of a conversation with no message, and the space for the stack. */
const Foot = memo(function Foot({
  tail,
  quiet,
  emptySentence,
  footInset,
}: FootProps) {
  const styles = useStyles();
  return (
    <View style={styles.foot}>
      {tail === null ? null : <SilenceRow quiet={tail} />}
      {quiet?.map((row) => (
        <QuietRow key={row.kind} row={row} />
      ))}
      {emptySentence === null ? null : (
        <View style={styles.empty}>
          <Text style={styles.emptyText} testID="no-messages">
            {say(emptySentence)}
          </Text>
        </View>
      )}
      <View style={{ height: footInset }} />
    </View>
  );
});

/**
 * Whether the list is shown yet, and the callback that is told which rows
 * are in view. A list whose rows are all among the first it draws is shown at
 * once; a longer one once the row it is going to, keyed `targetKey`, is in
 * view, or when `TRANSCRIPT_LIST.revealWithinMs` has passed, by that alone
 * for a `targetKey` of `null`. Once shown it stays shown.
 */
function useShownAtTarget(rowCount: number, targetKey: string | null) {
  const [isShown, setShown] = useState(
    () => rowCount <= TRANSCRIPT_LIST.firstRows,
  );
  const lastKeyNow = useRef(targetKey);
  useLayoutEffect(() => {
    lastKeyNow.current = targetKey;
  }, [targetKey]);
  useEffect(() => {
    if (isShown) {
      return;
    }
    const timer = setTimeout(() => {
      setShown(true);
    }, TRANSCRIPT_LIST.revealWithinMs);
    return () => {
      clearTimeout(timer);
    };
  }, [isShown]);
  // The list refuses a new callback once it is drawn, so this one never changes.
  const noteViewable = useCallback(
    ({
      viewableItems,
    }: {
      readonly viewableItems: readonly ListViewToken[];
    }) => {
      if (viewableItems.some((token) => token.key === lastKeyNow.current)) {
        setShown(true);
      }
    },
    [],
  );
  return { isShown, noteViewable };
}

function TranscriptView({ transcript, actions, footInset }: TranscriptProps) {
  const styles = useStyles();
  const { openSheet } = actions;
  // One function while the actions last, so a marker row is not drawn again.
  const openPolls = useCallback(() => {
    openSheet("polls");
  }, [openSheet]);
  const { tryAgain, playVoice, seekVoice, voicePositionMs } = actions;
  const renderItem = useCallback(
    (info: ListRenderItemInfo<TranscriptRow>) =>
      renderRow(info, openPolls, {
        tryAgain,
        playVoice,
        seekVoice,
        voicePositionMs,
      }),
    [openPolls, tryAgain, playVoice, seekVoice, voicePositionMs],
  );
  const list = useRef<ComponentRef<typeof FlatList<TranscriptRow>>>(null);
  const lastKey = transcript.rows.at(-1)?.key ?? null;
  const [startKey] = useState(() => transcript.pull.toKey);
  // A list that starts at a row is shown when it has gone there, by the timer.
  const { isShown, noteViewable: noteShown } = useShownAtTarget(
    transcript.rows.length,
    startKey === null ? lastKey : null,
  );
  const {
    follow,
    noteContentSize,
    noteScroll,
    noteInView,
    noteScrollToIndexFailed,
  } = useTranscriptFollow({
    list,
    rows: transcript.rows,
    pull: transcript.pull,
    footInset,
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
    () => (
      <Foot
        tail={transcript.tail}
        quiet={transcript.quiet}
        emptySentence={transcript.emptySentence}
        footInset={footInset}
      />
    ),
    [transcript.tail, transcript.quiet, transcript.emptySentence, footInset],
  );
  return (
    <View style={styles.conversation}>
      <View style={styles.stillLine} pointerEvents="none">
        <LineSegment
          kind="room"
          direction="upright"
          length="fill"
          testID="room-line"
        />
      </View>
      <FlatList
        ref={list}
        style={[styles.list, isShown ? null : styles.unseen]}
        contentContainerStyle={styles.content}
        data={transcript.rows}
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

/** The conversation, drawn again only when its part of the model or the stack's height changes. */
export const Transcript = memo(TranscriptView);

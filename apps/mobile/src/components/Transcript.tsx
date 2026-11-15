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
 * drawn again only when its row changes. It follows the newest: once laid
 * out, and whenever a new last row arrives or the stack's height changes, it
 * goes to the end, and while it stands at the end it stays there as the rows
 * near it are drawn and measured and as the row to the present changes. The
 * foot's clock, or a row that changes in place, moves it only while it stands
 * at the end. Scrolled away from the end, a row drawn above the view keeps
 * the rows in view still only where the browser anchors its scroll; a phone
 * keeps nothing in place, since the list sets no
 * `maintainVisibleContentPosition`.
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
 * Owns: where the list stands, whether it follows the end, and whether it is
 * shown yet.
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
  type RefObject,
} from "react";
import {
  FlatList,
  Text,
  View,
  type ListRenderItemInfo,
  type ListViewToken,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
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

/** The component that draws `row`; a poll's marker line runs `openPolls` when pressed. */
function renderRow(
  { item }: ListRenderItemInfo<TranscriptRow>,
  openPolls: () => void,
): ReactElement {
  switch (item.kind) {
    case "message":
      return <MessageRow row={item} />;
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
 * How the list follows the newest: `follow`, for every change of the list's
 * size or of its content's, goes to the end when a new last row, keyed
 * `lastKey`, or a new stack height came since the last such change, or the
 * view stood at the end; `noteScroll` keeps whether it does.
 *
 * The view stands at the end when it reaches the end of the content as last
 * laid out, or as the scroll found it. A browser that keeps the rows in view
 * still while the content grows round them, as when the font arrives and
 * every row grows, scrolls before the list hears of the new size: judged
 * against the new size alone, the view would be found short of the end and
 * would stay there.
 */
function useFollowNewest(
  list: RefObject<ComponentRef<typeof FlatList<TranscriptRow>> | null>,
  lastKey: string | null,
  footInset: number,
) {
  const isAtEnd = useRef(true);
  const hasChanged = useRef(true);
  const laidOutLength = useRef<number | null>(null);
  useLayoutEffect(() => {
    hasChanged.current = true;
  }, [lastKey, footInset]);
  const follow = useCallback(() => {
    if (!isAtEnd.current && !hasChanged.current) {
      return;
    }
    hasChanged.current = false;
    isAtEnd.current = true;
    list.current?.getNativeScrollRef()?.scrollToEnd({ animated: false });
  }, [list]);
  const noteContentSize = useCallback(
    (_width: number, height: number) => {
      laidOutLength.current = height;
      follow();
    },
    [follow],
  );
  const noteScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { contentOffset, contentSize, layoutMeasurement } =
        event.nativeEvent;
      const end = Math.min(
        laidOutLength.current ?? contentSize.height,
        contentSize.height,
      );
      isAtEnd.current =
        end - layoutMeasurement.height - contentOffset.y <=
        TRANSCRIPT_LIST.atEndWithin;
    },
    [],
  );
  return { follow, noteContentSize, noteScroll };
}

/**
 * Whether the list is shown yet, and the callback that is told which rows
 * are in view. A list whose rows are all among the first it draws is shown at
 * once; a longer one once its last row, keyed `lastKey`, is in view, or when
 * `TRANSCRIPT_LIST.revealWithinMs` has passed. Once shown it stays shown.
 */
function useShownAtEnd(rowCount: number, lastKey: string | null) {
  const [isShown, setShown] = useState(
    () => rowCount <= TRANSCRIPT_LIST.firstRows,
  );
  const lastKeyNow = useRef(lastKey);
  useLayoutEffect(() => {
    lastKeyNow.current = lastKey;
  }, [lastKey]);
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
  const renderItem = useCallback(
    (info: ListRenderItemInfo<TranscriptRow>) =>
      renderRow(info, () => {
        openSheet("polls");
      }),
    [openSheet],
  );
  const list = useRef<ComponentRef<typeof FlatList<TranscriptRow>>>(null);
  const lastKey = transcript.rows.at(-1)?.key ?? null;
  const { follow, noteContentSize, noteScroll } = useFollowNewest(
    list,
    lastKey,
    footInset,
  );
  const { isShown, noteViewable } = useShownAtEnd(
    transcript.rows.length,
    lastKey,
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
        keyboardShouldPersistTaps="handled"
        testID="transcript"
      />
    </View>
  );
}

/** The conversation, drawn again only when its part of the model or the stack's height changes. */
export const Transcript = memo(TranscriptView);

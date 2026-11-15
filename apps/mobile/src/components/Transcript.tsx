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
 * stand the row to the present, the sentence of a conversation with no
 * message yet, and the space for the stack. A short conversation stands at the
 * foot, with the line running on above it.
 *
 * The list draws only the rows near the view, each keyed by its row's key and
 * drawn again only when its row changes. It follows the newest: once laid
 * out, and whenever the conversation changes, it goes to the end, and while
 * it stands at the end it stays there as the rows near it are drawn and
 * measured. Scrolled away from the end, a row drawn above the view does not
 * move it.
 *
 * It first draws a screenful from the oldest row and then goes to the end,
 * never starting from a row further down (`initialScrollIndex`): in the web
 * build a row's place is measured once, when it first lays out, and the
 * newest rows drawn first would keep the places they had before the space
 * for the rows above them stood, and the list would never settle.
 *
 * Owns: where the list stands, and whether it follows the end.
 */

import {
  memo,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  type ComponentRef,
  type ReactElement,
  type RefObject,
} from "react";
import {
  FlatList,
  Text,
  View,
  type ListRenderItemInfo,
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
import { SilenceRow } from "./SilenceRow";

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

/** The component that draws `row`. */
function renderRow({ item }: ListRenderItemInfo<TranscriptRow>): ReactElement {
  switch (item.kind) {
    case "message":
      return <MessageRow row={item} />;
    case "silence":
    case "notHeard":
      return <SilenceRow quiet={item} />;
    case "marker":
      return <MarkerRow row={item} />;
  }
}

/** Props of `Foot`. */
interface FootProps {
  readonly tail: TranscriptTail | null;
  readonly emptySentence: TranscriptPart["emptySentence"];
  readonly footInset: number;
}

/** What stands under the last row: the row to the present, the sentence of a conversation with no message, and the space for the stack. */
const Foot = memo(function Foot({ tail, emptySentence, footInset }: FootProps) {
  const styles = useStyles();
  return (
    <View style={styles.foot}>
      {tail === null ? null : <SilenceRow quiet={tail} />}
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
 * size or of its content's, goes to the end when the conversation changed
 * since the last such change or the view stood at the end; `noteScroll`
 * keeps whether it does.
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
  transcript: TranscriptPart,
  footInset: number,
) {
  const isAtEnd = useRef(true);
  const hasChanged = useRef(true);
  const laidOutLength = useRef<number | null>(null);
  useLayoutEffect(() => {
    hasChanged.current = true;
  }, [transcript, footInset]);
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

function TranscriptView({ transcript, footInset }: TranscriptProps) {
  const styles = useStyles();
  const list = useRef<ComponentRef<typeof FlatList<TranscriptRow>>>(null);
  const { follow, noteContentSize, noteScroll } = useFollowNewest(
    list,
    transcript,
    footInset,
  );
  const foot = useMemo(
    () => (
      <Foot
        tail={transcript.tail}
        emptySentence={transcript.emptySentence}
        footInset={footInset}
      />
    ),
    [transcript.tail, transcript.emptySentence, footInset],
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
        style={styles.list}
        contentContainerStyle={styles.content}
        data={transcript.rows}
        renderItem={renderRow}
        keyExtractor={rowKey}
        ListFooterComponent={foot}
        initialNumToRender={TRANSCRIPT_LIST.firstRows}
        windowSize={TRANSCRIPT_LIST.windowScreens}
        maxToRenderPerBatch={TRANSCRIPT_LIST.rowsPerBatch}
        onContentSizeChange={noteContentSize}
        onLayout={follow}
        onScroll={noteScroll}
        keyboardShouldPersistTaps="handled"
        testID="transcript"
      />
    </View>
  );
}

/** The conversation, drawn again only when its part of the model or the stack's height changes. */
export const Transcript = memo(TranscriptView);

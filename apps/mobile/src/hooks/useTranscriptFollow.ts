/**
 * Where the conversation's list stands, wired: the list's side, which follows
 * the newest only while the reader stands there and tells the page where it
 * stands (`useTranscriptFollow`), and the page's side, which holds that place
 * and sends the list to the newest (`useListHold`). The rules are
 * `listPlace.ts`'s; these hooks only wire them.
 *
 * The list's side. The view stands at the end when it reaches the end of the
 * content as last laid out, or as the scroll found it: a browser that keeps
 * the rows in view still while the content grows round them, as when the
 * font arrives and every row grows, scrolls before the list hears of the new
 * size, and judged against the new size alone the view would be found short
 * of the end. While the view stands at the end, every new size of the list or
 * of its content takes it to the end again, so a new row, the row to the
 * present and a taller stack over the foot are followed; away from the end,
 * nothing moves it but the reader, a line the reader writes, and the page's
 * pull. The list goes to its end with the scroll view's own `scrollToEnd`,
 * never the list's, which reckons the end from rows measured or guessed.
 *
 * A list that starts away from the newest, as a gallery scene of reading
 * older does, goes to the row the place names, last in view above the stack
 * over the foot, and goes there again at every new size while it is not yet
 * shown: the rows on the way are measured as they are drawn. Once shown it
 * goes there once more and stops, since the web build cannot tell the
 * reader's own scroll from the list's.
 *
 * The page's side holds the place from the list's word, with the rows the
 * page last made, and sends the list to the newest when the reader asks and
 * when a new conversation begins: a change of room that is not a merge. A
 * merge keeps the place.
 *
 * Owns: whether the list follows the end, the row it is going to, and what
 * it last told the page; on the page's side, the hold.
 */

import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentRef,
  type RefObject,
} from "react";
import type {
  FlatList,
  ListViewToken,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from "react-native";
import {
  FIRST_HOLD,
  continuesConversation,
  isNewSend,
  nextListPlace,
  pulledToNewest,
  type ListHold,
  type ListView,
} from "../lib/listPlace";
import type { TranscriptRow } from "../lib/transcriptRows";
import { TRANSCRIPT_FOOT, TRANSCRIPT_LIST } from "../theme/parts/transcript";

/** The conversation's list, as its ref holds it. */
type TranscriptList = ComponentRef<typeof FlatList<TranscriptRow>>;

/** What the list's side is handed. */
export interface TranscriptFollowInput {
  readonly list: RefObject<TranscriptList | null>;
  readonly rows: readonly TranscriptRow[];
  readonly hold: ListHold;
  /** The height of the stack over the conversation's foot. */
  readonly footInset: number;
  /** The key of the row the list starts at, last in view; `null` to start at the newest. */
  readonly startKey: string | null;
  /** Whether the list is shown yet. */
  readonly isShown: boolean;
  readonly noteView: (view: ListView) => void;
}

/** What a list's scroll to a row it has not measured tells. */
interface ScrollToIndexFailure {
  readonly index: number;
  readonly averageItemLength: number;
}

/** The view at the list's end. */
const AT_END: ListView = { isAtEnd: true };

/** Whether two views say the same. */
function isSameView(a: ListView | null, b: ListView): boolean {
  if (a === null || a.isAtEnd !== b.isAtEnd) {
    return false;
  }
  return a.isAtEnd || b.isAtEnd || a.lastKeyInView === b.lastKeyInView;
}

/** The key of the row with the highest index among `tokens`; `null` with none. */
function lastKeyAmong(tokens: readonly ListViewToken[]): string | null {
  let lastKey: string | null = null;
  let lastIndex = -1;
  for (const { index, key } of tokens) {
    if (typeof index === "number" && index > lastIndex) {
      lastIndex = index;
      lastKey = key;
    }
  }
  return lastKey;
}

/**
 * The list's side: the callbacks the conversation's list is given, which
 * follow the newest while the view stands at the end, go to the row the
 * list starts at, and tell the page where the list stands each time that
 * changes. Every callback keeps its identity for the list's whole life, as
 * the list refuses a new `onViewableItemsChanged`.
 */
export function useTranscriptFollow(input: TranscriptFollowInput) {
  const { list, rows, hold, footInset, startKey, isShown, noteView } = input;
  const isAtEnd = useRef(startKey === null);
  const aimKey = useRef(startKey);
  const laidOutLength = useRef<number | null>(null);
  const lastInView = useRef<string | null>(null);
  const told = useRef<ListView | null>(null);
  const lastKeyBefore = useRef(rows.at(-1)?.key ?? null);
  const pullsSeen = useRef(hold.pulls);
  // What the callbacks read, as last drawn.
  const now = useRef({ rows, footInset, noteView });
  useLayoutEffect(() => {
    now.current = { rows, footInset, noteView };
  }, [rows, footInset, noteView]);

  const tell = useCallback(() => {
    const key = lastInView.current;
    const view: ListView | null = isAtEnd.current
      ? AT_END
      : key === null
        ? null
        : { isAtEnd: false, lastKeyInView: key };
    if (view === null || isSameView(told.current, view)) {
      return;
    }
    told.current = view;
    now.current.noteView(view);
  }, []);

  const goToEnd = useCallback(() => {
    aimKey.current = null;
    isAtEnd.current = true;
    list.current?.getNativeScrollRef()?.scrollToEnd({ animated: false });
  }, [list]);

  const aim = useCallback(
    (key: string) => {
      const index = now.current.rows.findIndex((row) => row.key === key);
      if (index < 0) {
        aimKey.current = null;
        return;
      }
      list.current?.scrollToIndex({
        index,
        viewPosition: 1,
        viewOffset: -(now.current.footInset + TRANSCRIPT_FOOT.pad),
        animated: false,
      });
    },
    [list],
  );

  const follow = useCallback(() => {
    if (aimKey.current !== null) {
      aim(aimKey.current);
    } else if (isAtEnd.current) {
      goToEnd();
    }
  }, [aim, goToEnd]);

  // A line the reader has just written takes the list to the newest.
  useLayoutEffect(() => {
    const lastKey = rows.at(-1)?.key ?? null;
    if (lastKey === lastKeyBefore.current) {
      return;
    }
    if (isNewSend(lastKeyBefore.current, rows)) {
      goToEnd();
    }
    lastKeyBefore.current = lastKey;
  }, [rows, goToEnd]);

  // The page's pull takes the list to the newest.
  useLayoutEffect(() => {
    if (hold.pulls === pullsSeen.current) {
      return;
    }
    pullsSeen.current = hold.pulls;
    goToEnd();
    told.current = AT_END;
  }, [hold.pulls, goToEnd]);

  // Once shown, the list goes to the row it starts at once more, and stops.
  useLayoutEffect(() => {
    if (isShown && aimKey.current !== null) {
      aim(aimKey.current);
      aimKey.current = null;
    }
  }, [isShown, aim]);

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
      tell();
    },
    [tell],
  );

  const noteInView = useCallback(
    ({
      viewableItems,
    }: {
      readonly viewableItems: readonly ListViewToken[];
    }) => {
      lastInView.current = lastKeyAmong(viewableItems);
      tell();
    },
    [tell],
  );

  // A row the list has not measured yet: go to where it is reckoned to be,
  // and to the row itself at the next new size.
  const noteScrollToIndexFailed = useCallback(
    ({ index, averageItemLength }: ScrollToIndexFailure) => {
      list.current?.scrollToOffset({
        offset: index * averageItemLength,
        animated: false,
      });
    },
    [list],
  );

  return {
    follow,
    noteContentSize,
    noteScroll,
    noteInView,
    noteScrollToIndexFailed,
  };
}

/** A hold and the room it is held for. */
interface HeldPlace {
  readonly roomId: string | null;
  readonly hold: ListHold;
}

/** The page's side of where the list stands. */
export interface ListHolding {
  readonly hold: ListHold;
  /** Takes the list's word on where it stands. */
  readonly noteView: (view: ListView) => void;
  /** Sends the list to the newest. */
  readonly goToNewest: () => void;
}

/**
 * The page's side: where the list stands in room `roomId`, from the list's
 * word and the rows `rowsNow` gives, the rows the page last made. A change
 * of room that does not keep the conversation, by `mergedFrom`, the room
 * state's, sends the list to the newest. The callbacks keep their identity.
 */
export function useListHold(
  roomId: string | null,
  mergedFrom: readonly string[],
  rowsNow: () => readonly TranscriptRow[],
): ListHolding {
  const [held, setHeld] = useState<HeldPlace>({ roomId, hold: FIRST_HOLD });
  let hold = held.hold;
  if (held.roomId !== roomId) {
    hold = continuesConversation(held.roomId, roomId, mergedFrom)
      ? held.hold
      : pulledToNewest(held.hold);
    setHeld({ roomId, hold });
  }
  const rowsOf = useRef(rowsNow);
  useLayoutEffect(() => {
    rowsOf.current = rowsNow;
  }, [rowsNow]);
  const noteView = useCallback((view: ListView) => {
    setHeld((was) => {
      const place = nextListPlace(was.hold.place, view, rowsOf.current());
      return place === was.hold.place
        ? was
        : { roomId: was.roomId, hold: { place, pulls: was.hold.pulls } };
    });
  }, []);
  const goToNewest = useCallback(() => {
    setHeld((was) => ({ roomId: was.roomId, hold: pulledToNewest(was.hold) }));
  }, []);
  return { hold, noteView, goToNewest };
}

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
 * of the end. While the view stands at the end, every change of the rows and
 * every new size of the list or of its content takes it to the end again, so
 * a new row, the row to the present and a taller stack over the foot are
 * followed; away from the end, nothing moves it but the reader, a line the
 * reader writes, and the page's pull. A change of the rows is followed from
 * where the view stood as it came, in the commit itself: at the log's limit a
 * new row drops the oldest, the browser's scroll anchoring answers the row
 * gone above with a scroll that reads as short of the end, and judged by
 * that scroll the list would stop following. The list goes to its end with the scroll view's own `scrollToEnd`,
 * never the list's, which reckons the end from rows measured or guessed.
 *
 * A list that starts away from the newest, as a gallery scene of reading
 * older does, goes to the row the place names, last in view above the stack
 * over the foot, and goes there again at every new size for
 * `TRANSCRIPT_LIST.revealWithinMs`, while it is laid out unseen: the rows on
 * the way are measured as they are drawn. Then it goes there once more and
 * stops, since the web build cannot tell the reader's own scroll from the
 * list's. Meanwhile a scroll neither judges the end nor tells the page: while
 * the list holds fewer rows than its height, every place is its end.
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
  type ListPull,
  type ListView,
} from "../lib/listPlace";
import type { TranscriptRow } from "../lib/transcriptRows";
import { GLIDE_MOST, MOTION_MS } from "../theme/parts/motion";
import { TRANSCRIPT_FOOT, TRANSCRIPT_LIST } from "../theme/parts/transcript";

/** The conversation's list, as its ref holds it. */
type TranscriptList = ComponentRef<typeof FlatList<TranscriptRow>>;

/** What the list's side is handed. */
export interface TranscriptFollowInput {
  readonly list: RefObject<TranscriptList | null>;
  readonly rows: readonly TranscriptRow[];
  /** Where the page has last sent the list. */
  readonly pull: ListPull;
  /** The height of the stack over the conversation's foot. */
  readonly footInset: number;
  /** The key of the row the list starts at, last in view; `null` to start at the newest. */
  readonly startKey: string | null;
  /** Whether the list glides to a new row at its end instead of jumping. */
  readonly isGliding?: boolean;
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

/** What the callbacks of the list's side read, as last drawn. */
interface DrawnNow {
  readonly rows: readonly TranscriptRow[];
  readonly footInset: number;
  readonly isGliding: boolean;
  readonly noteView: (view: ListView) => void;
}

/**
 * Going to the row the list starts at, keyed `startKey`: `aimKey`, the row
 * while the list is still going there and `null` after; `aim`, which goes
 * there; the answer to a scroll to a row not yet measured; and the timer
 * that goes there once more and stops.
 */
function useStartRow(
  list: RefObject<TranscriptList | null>,
  now: RefObject<DrawnNow>,
  startKey: string | null,
) {
  const aimKey = useRef(startKey);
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
    [list, now],
  );
  useLayoutEffect(() => {
    if (aimKey.current === null) {
      return;
    }
    const timer = setTimeout(() => {
      if (aimKey.current !== null) {
        aim(aimKey.current);
        aimKey.current = null;
      }
    }, TRANSCRIPT_LIST.revealWithinMs);
    return () => {
      clearTimeout(timer);
    };
  }, [aim]);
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
  return { aimKey, aim, noteScrollToIndexFailed };
}

/**
 * The list's side: the callbacks the conversation's list is given, which
 * follow the newest while the view stands at the end, go to the row the
 * list starts at, and tell the page where the list stands each time that
 * changes. Every callback keeps its identity for the list's whole life, as
 * the list refuses a new `onViewableItemsChanged`.
 */
export function useTranscriptFollow(input: TranscriptFollowInput) {
  const { list, rows, pull, footInset, startKey, noteView } = input;
  const isGliding = input.isGliding ?? false;
  // When the list gets where it is gliding; a scroll told before then is the glide's own.
  const glidesUntil = useRef(0);
  const isAtEnd = useRef(startKey === null);
  const laidOutLength = useRef<number | null>(null);
  const lastInView = useRef<string | null>(null);
  const told = useRef<ListView | null>(null);
  const lastKeyBefore = useRef(rows.at(-1)?.key ?? null);
  const pullsSeen = useRef(pull.count);
  const now = useRef<DrawnNow>({ rows, footInset, isGliding, noteView });
  useLayoutEffect(() => {
    now.current = { rows, footInset, isGliding, noteView };
  }, [rows, footInset, isGliding, noteView]);
  const { aimKey, aim, noteScrollToIndexFailed } = useStartRow(
    list,
    now,
    startKey,
  );

  // Away from the end with no row told in view yet is still away from it.
  const tell = useCallback(() => {
    const view: ListView = isAtEnd.current
      ? AT_END
      : { isAtEnd: false, lastKeyInView: lastInView.current };
    if (isSameView(told.current, view)) {
      return;
    }
    told.current = view;
    now.current.noteView(view);
  }, []);

  const goToEnd = useCallback(
    (animated = false) => {
      aimKey.current = null;
      isAtEnd.current = true;
      glidesUntil.current = animated ? Date.now() + MOTION_MS.glide : 0;
      list.current?.getNativeScrollRef()?.scrollToEnd({ animated });
    },
    [list, aimKey],
  );

  const follow = useCallback(() => {
    if (aimKey.current !== null) {
      aim(aimKey.current);
    } else if (isAtEnd.current) {
      goToEnd();
    }
  }, [aim, aimKey, goToEnd]);

  // New rows are followed from where the view stood as they came, before
  // the browser's scroll anchoring answers a row dropped above with a scroll
  // that would read as short of the end; a line the reader has just written
  // takes the list to the newest wherever it stood.
  useLayoutEffect(() => {
    const isSend = isNewSend(lastKeyBefore.current, rows);
    lastKeyBefore.current = rows.at(-1)?.key ?? null;
    if (isSend || (isAtEnd.current && aimKey.current === null)) {
      goToEnd(isAtEnd.current && now.current.isGliding);
    }
  }, [rows, aimKey, goToEnd]);

  // The page's pull takes the list where it says: to the newest, or to a
  // row, once.
  useLayoutEffect(() => {
    if (pull.count === pullsSeen.current) {
      return;
    }
    pullsSeen.current = pull.count;
    if (pull.toKey === null) {
      goToEnd();
      told.current = AT_END;
    } else {
      isAtEnd.current = false;
      aim(pull.toKey);
    }
  }, [pull, aim, goToEnd]);

  const noteContentSize = useCallback(
    (_width: number, height: number) => {
      const grownBy = height - (laidOutLength.current ?? height);
      laidOutLength.current = height;
      const isNewRow = grownBy > 0 && grownBy <= GLIDE_MOST;
      if (
        isNewRow &&
        now.current.isGliding &&
        isAtEnd.current &&
        aimKey.current === null
      ) {
        goToEnd(true);
      } else {
        follow();
      }
    },
    [follow, goToEnd, aimKey],
  );

  const noteScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (aimKey.current !== null || Date.now() < glidesUntil.current) {
        return;
      }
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
    [aimKey, tell],
  );

  /** The reader's finger is on the list: where it stands is theirs to say again. */
  const noteDrag = useCallback(() => {
    glidesUntil.current = 0;
  }, []);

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

  return {
    follow,
    noteContentSize,
    noteScroll,
    noteDrag,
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
        : { roomId: was.roomId, hold: { place, pull: was.hold.pull } };
    });
  }, []);
  const goToNewest = useCallback(() => {
    setHeld((was) => ({ roomId: was.roomId, hold: pulledToNewest(was.hold) }));
  }, []);
  return { hold, noteView, goToNewest };
}

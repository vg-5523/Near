/**
 * The gallery's board for reading older messages, and the key to the newest.
 *
 * Its first section draws the key in the stack over the conversation's foot,
 * placed as the page places it, with one new message, fourteen and a count
 * of four figures. Its second plays a scene: the room page of `busy-twelve`
 * or of `long-conversation`, the longest the phone keeps, with a line of
 * another member's arriving each second, so the reader can scroll up, watch
 * the key count what arrives, press it, and send a line of their own, which
 * takes the list to the newest and is delivered a moment later, after a line
 * of another's. Past the 300th line every new line drops the oldest, which
 * is where the web build's list keeps no place. Over the page the board says
 * where the list stands, as the page holds it, and how many lines the log
 * keeps and has dropped.
 *
 * The played scene's log runs through the log's own reducer, and its place
 * through the page's own hold (`useListHold`); its clock steps a second with
 * each line from the fixture's present, never the device's clock. The
 * appearance, the face and the text scale are the gallery's controls.
 */

import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import { View } from "react-native";
import { AppButton } from "../../components/AppButton";
import { AppText } from "../../components/AppText";
import { NewMessagesKey } from "../../components/NewMessagesKey";
import { Overlay } from "../../components/Overlay";
import { RoomPage } from "../../components/RoomPage";
import { useOpenDebug } from "../../hooks/useOpenDebug";
import { useListHold } from "../../hooks/useTranscriptFollow";
import { createWordHider } from "../../lib/cussFilter";
import { CUSS_LIST } from "../../lib/cussList";
import type { ListPlace } from "../../lib/listPlace";
import {
  messageLogReducer,
  type LogEntry,
  type MessageLog,
} from "../../lib/messageLog";
import {
  nextRoomPage,
  type OpenSheet,
  type RoomPageActions,
  type RoomPageResult,
} from "../../lib/roomPage";
import { GALLERY_FRAMES, GALLERY_SPACE } from "../../theme/parts/gallery";
import { PLAYED_SCENE } from "../../theme/parts/readingOlder";
import { themedStyles } from "../../theme/themedStyles";
import {
  STILL_FEATURES,
  sceneHide,
  sceneInputs,
  sceneInsets,
  sceneStart,
} from "../galleryScenes";
import { OwnScroll } from "../OwnScroll";
import { PhoneFrame } from "../PhoneFrame";
import { SCENE_FIXTURES, type SceneFixture } from "../scenes";

/** The scenes that can be played. */
const PLAYED = ["busy-twelve", "long-conversation"] as const;

type PlayedName = (typeof PLAYED)[number];

/** The counts the key is drawn with. */
const KEY_COUNTS = [1, 14, 1_024] as const;

/** What the members say in a played scene, in turn: made-up lines. */
const PLAYED_TEXTS = [
  "Anyone near the east doors?",
  "The queue is moving now",
  "Two more seats by the window",
  "Has the band started yet?",
  "Meet you by the stairs in five",
  "It is louder up here than I thought it would be, but the view of the whole hall is worth it",
  "ok",
];

const useStyles = themedStyles(() => ({
  board: { gap: GALLERY_SPACE.sectionGap },
  section: { gap: GALLERY_SPACE.rowGap },
  sample: { gap: GALLERY_SPACE.labelGap },
  options: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: GALLERY_SPACE.controlGap,
  },
  stack: { width: GALLERY_FRAMES["412x915"].width },
}));

/** A press that does nothing on the board. */
function nothing() {
  // The board has no server, storage or settings behind its presses.
}

const STILL_ACTIONS: RoomPageActions = {
  send: nothing,
  changeDraft: nothing,
  openSheet: nothing,
  closeSheet: nothing,
  askAnotherName: nothing,
  switchFilter: nothing,
  ...STILL_FEATURES,
  goToNewest: nothing,
  noteView: nothing,
  closeCard: nothing,
  tryAgain: nothing,
  openSettings: nothing,
  askLocationAgain: nothing,
  connectHere: nothing,
  goOn: nothing,
  openDebug: nothing,
};

/** The key with `count`, in the stack over the foot, placed as the page places it. */
function KeyInStack({ count }: { readonly count: number }) {
  const styles = useStyles();
  return (
    <View style={styles.stack}>
      <Overlay
        overlay={{ newBelow: count, card: null }}
        actions={STILL_ACTIONS}
        pile={null}
        newMessages={
          <NewMessagesKey newBelow={count} actions={STILL_ACTIONS} />
        }
        card={null}
        onHeight={nothing}
      />
    </View>
  );
}

/** The log of `fixture`'s room as the log's reducer holds it, its own tokens made from its own lines. */
function playedLog(fixture: SceneFixture): MessageLog {
  const ownTokens = new Set<string>();
  for (const entry of fixture.log.entries) {
    if (entry.kind === "pending" || entry.kind === "sent") {
      ownTokens.add(entry.token);
    }
  }
  return {
    ...fixture.log,
    ownTokens,
    carriedTokens: new Set(),
    toldPolls: new Set(),
  };
}

/** Where the list stands, in a developer's words. */
function placeWords(place: ListPlace | null): string {
  if (place === null) {
    return "no conversation";
  }
  return place.kind === "newest"
    ? "at the newest"
    : `reading older, ${place.lastKeyInView ?? "no row"} last in view, ${place.lastSeenKey ?? "nothing"} the newest seen`;
}

/** How many lines of `entries` are not markers. */
function linesIn(entries: readonly LogEntry[]): number {
  return entries.filter((entry) => entry.kind !== "marker").length;
}

/**
 * `fixture`'s log, played: a line of another's each second while
 * `isPlaying`, the clock a second on with each, and `send`, which adds the
 * reader's own line and delivers it `PLAYED_SCENE.ownDeliveryAfterMs` later.
 * Every timer ends with the board.
 */
function usePlayedLog(fixture: SceneFixture, isPlaying: boolean) {
  const [log, dispatch] = useReducer(messageLogReducer, fixture, playedLog);
  const [steps, setSteps] = useState(0);
  // The steps as last taken, read by the timers.
  const step = useRef(0);
  const sent = useRef(0);
  const deliveries = useRef(new Set<ReturnType<typeof setTimeout>>());
  const room = fixture.roomState?.room ?? null;
  const you = fixture.roomState?.you ?? "";
  const others = useMemo(
    () => room?.members.filter((member) => member.memberKey !== you) ?? [],
    [room, you],
  );

  useEffect(() => {
    if (!isPlaying || room === null) {
      return;
    }
    const timer = setInterval(() => {
      step.current += 1;
      const next = step.current;
      const member = others[next % Math.max(1, others.length)];
      if (member !== undefined) {
        dispatch({
          type: "delivered",
          message: {
            id: `played-${String(next)}`,
            sentAtMs: fixture.nowMs + next * PLAYED_SCENE.lineEveryMs,
            roomId: room.id,
            memberKey: member.memberKey,
            nickname: member.nickname,
            text: PLAYED_TEXTS[next % PLAYED_TEXTS.length] ?? "",
            token: `played-token-${String(next)}`,
          },
        });
      }
      setSteps(next);
    }, PLAYED_SCENE.lineEveryMs);
    return () => {
      clearInterval(timer);
    };
  }, [isPlaying, room, others, fixture.nowMs]);

  useEffect(() => {
    const waiting = deliveries.current;
    return () => {
      for (const timer of waiting) {
        clearTimeout(timer);
      }
    };
  }, []);

  const send = useCallback(
    (text: string) => {
      if (room === null) {
        return;
      }
      sent.current += 1;
      const token = `own-${String(sent.current)}`;
      dispatch({ type: "sent", roomId: room.id, token, text });
      const timer = setTimeout(() => {
        deliveries.current.delete(timer);
        dispatch({
          type: "delivered",
          message: {
            id: `played-${token}`,
            sentAtMs: fixture.nowMs + step.current * PLAYED_SCENE.lineEveryMs,
            roomId: room.id,
            memberKey: you,
            nickname: fixture.seenNicknames.byKey.get(you) ?? "",
            text,
            token,
          },
        });
      }, PLAYED_SCENE.ownDeliveryAfterMs);
      deliveries.current.add(timer);
    },
    [room, you, fixture],
  );

  return {
    log,
    nowMs: fixture.nowMs + steps * PLAYED_SCENE.lineEveryMs,
    send,
  };
}

/** `fixture`'s room page, played: a line of another's each second while playing, and the reader's own lines sent and delivered. */
function PlayedScene({ fixture }: { readonly fixture: SceneFixture }) {
  const styles = useStyles();
  const [start] = useState(() =>
    sceneStart(fixture, sceneHide(createWordHider(CUSS_LIST))),
  );
  const [isPlaying, setPlaying] = useState(true);
  const { log, nowMs, send } = usePlayedLog(fixture, isPlaying);
  const [open, setOpen] = useState<OpenSheet | null>(null);
  const [draft, setDraft] = useState("");
  const draftNow = useRef("");
  const previous = useRef<RoomPageResult | null>(null);
  const openDebug = useOpenDebug();
  const rowsNow = useCallback(
    () => previous.current?.model.transcript?.rows ?? [],
    [],
  );
  const { hold, noteView, goToNewest } = useListHold(
    fixture.roomState?.room?.id ?? null,
    fixture.roomState?.mergedFrom ?? [],
    rowsNow,
  );

  const model = useMemo(() => {
    const result = nextRoomPage(previous.current, {
      ...sceneInputs(fixture, { ...start, open, draft, list: hold }, "held"),
      entries: log.entries,
      nowMs,
    });
    previous.current = result;
    return result.model;
  }, [fixture, start, open, draft, hold, log.entries, nowMs]);

  const actions = useMemo<RoomPageActions>(
    () => ({
      ...STILL_ACTIONS,
      send: () => {
        const text = draftNow.current;
        if (text.trim() === "") {
          return;
        }
        send(text);
        draftNow.current = "";
        setDraft("");
      },
      changeDraft: (text) => {
        draftNow.current = text;
        setDraft(text);
      },
      openSheet: setOpen,
      closeSheet: () => {
        setOpen(null);
      },
      ...STILL_FEATURES,
      goToNewest,
      noteView,
      openDebug,
    }),
    [send, goToNewest, noteView, openDebug],
  );

  return (
    <View style={styles.section}>
      <View style={styles.options}>
        <AppButton
          label={isPlaying ? "Pause" : "Play"}
          kind="secondary"
          onPress={() => {
            setPlaying((playing) => !playing);
          }}
        />
      </View>
      <AppText variant="caption">
        {`The list: ${placeWords(model.transcript === null ? null : hold.place)}; new below: ${String(model.overlay?.newBelow ?? "none")}. The log keeps ${String(linesIn(log.entries))} lines and has dropped ${String(log.droppedBefore)}.`}
      </AppText>
      <PhoneFrame frame={GALLERY_FRAMES["412x915"]}>
        <OwnScroll>
          <RoomPage
            model={model}
            actions={actions}
            draft={draft}
            pollsPanel={null}
            insets={sceneInsets(fixture)}
          />
        </OwnScroll>
      </PhoneFrame>
    </View>
  );
}

/** The played section: which scene, chosen by switches, played. */
function PlayedSection() {
  const styles = useStyles();
  const [name, setName] = useState<PlayedName>("busy-twelve");
  const fixture = SCENE_FIXTURES.find((each) => each.name === name) ?? null;
  return (
    <View style={styles.section}>
      <AppText variant="title">Played, a line each second</AppText>
      <View style={styles.options}>
        {PLAYED.map((option) => (
          <AppButton
            key={option}
            label={option}
            kind={option === name ? "primary" : "secondary"}
            onPress={() => {
              setName(option);
            }}
          />
        ))}
      </View>
      {fixture === null ? (
        <AppText variant="caption">{`The scene ${name} is missing.`}</AppText>
      ) : (
        <PlayedScene key={name} fixture={fixture} />
      )}
    </View>
  );
}

/** The board for reading older messages, and the key to the newest. */
export function ReadingOlderBoard() {
  const styles = useStyles();
  return (
    <View style={styles.board}>
      <View style={styles.section}>
        <AppText variant="title">The key, in the stack over the foot</AppText>
        {KEY_COUNTS.map((count) => (
          <View key={count} style={styles.sample}>
            <AppText variant="caption">{`${String(count)} below`}</AppText>
            <KeyInStack count={count} />
          </View>
        ))}
      </View>
      <PlayedSection />
    </View>
  );
}

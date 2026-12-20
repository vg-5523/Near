/**
 * The gallery's board for the polls key in the top bar, and the polls
 * panel's body in the sheet the room page places it in.
 *
 * Its first section draws the key alone, in a box as high as the keys' row
 * at the text scale in force, in each state: before the server has told the
 * room's polls, none open, one, three, twelve (more than a room's limit, as
 * after a merge), and open with and without a count. Its second draws the
 * top bar with the key as its third key, at the mockup's two phone widths,
 * beside a name that fits and a name of 40 characters, with no poll open and
 * with two: over each bar the board says the key's width, measured from an
 * unseen copy, and what `showsMemberFigures` answers from it, so the rule and
 * the bar can be seen to agree. Its third draws the room page of
 * `busy-twelve` with made-up polls, the key placed by the shell: pressing it
 * opens the polls panel's body in its sheet. The panel's presses send
 * nothing, and its times count from when the sheet opened, by the panel's
 * own clock.
 *
 * The appearance, the face and the text scale are the gallery's controls.
 */

import { useMemo, useRef, useState } from "react";
import { View } from "react-native";
import type {
  ClosedPoll,
  OpenPoll,
  PollsState,
} from "@proximity/shared/protocol";
import { AppButton } from "../../components/AppButton";
import { AppText } from "../../components/AppText";
import { MemberCounts } from "../../components/MembersKey";
import { PollsKey } from "../../components/PollsKey";
import { PollsPanel } from "../../components/PollsSheet";
import { RoomPage } from "../../components/RoomPage";
import { TopBar } from "../../components/TopBar";
import { usePanelClock, type RoomPolls } from "../../hooks/useRoomPolls";
import { useOpenDebug } from "../../hooks/useOpenDebug";
import { gaugeOf } from "../../lib/ageGauge";
import { showsMemberFigures } from "../../lib/barFit";
import { barShedding } from "../../lib/barShedding";
import { createWordHider, type WordHider } from "../../lib/cussFilter";
import { CUSS_LIST } from "../../lib/cussList";
import type { SeenNicknames } from "../../lib/memberList";
import {
  nextRoomPage,
  type OpenSheet,
  type PollsKeyPart,
  type RoomPageActions,
  type RoomPageResult,
  type TopBarPart,
} from "../../lib/roomPage";
import { GALLERY_FRAMES, GALLERY_SPACE } from "../../theme/parts/gallery";
import { WIDEST_COUNT } from "../../theme/parts/topBar";
import { themedStyles } from "../../theme/themedStyles";
import { useTheme } from "../../theme/ThemeProvider";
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

const MINUTE_MS = 60_000;

/** The phone widths the bar and the page are drawn at: the mockup's two. */
const FRAMES = ["412x915", "320x640"] as const;

type FrameName = (typeof FRAMES)[number];

/** The key's states, from made-up parts. */
const KEY_STATES: readonly {
  readonly label: string;
  readonly part: PollsKeyPart;
}[] = [
  {
    label: "Not told yet",
    part: { openCount: null, isOpen: false },
  },
  { label: "None open", part: { openCount: 0, isOpen: false } },
  { label: "One open", part: { openCount: 1, isOpen: false } },
  { label: "Three open", part: { openCount: 3, isOpen: false } },
  {
    label: "Twelve open, after merges",
    part: { openCount: 12, isOpen: false },
  },
  { label: "Open, two open", part: { openCount: 2, isOpen: true } },
  { label: "Open, none open", part: { openCount: 0, isOpen: true } },
];

/** A made-up bar: Curious Otter in Kilo 7, 38 minutes old, 11 here and 1 away. */
const BASE: TopBarPart = {
  roomName: "Kilo 7",
  ageMs: 38 * MINUTE_MS,
  gauge: gaugeOf(38 * MINUTE_MS),
  nameKey: {
    name: "Curious Otter",
    figure: 660,
    isAsking: false,
    isOpen: false,
  },
  membersKey: {
    hereCount: 11,
    awayCount: 1,
    figures: [793, 403],
    isOpen: false,
  },
};

/** The names the bar is drawn beside: one that fits, and one of 40 characters. */
const NAMES = ["Curious Otter", "Antidisestablishmentarian Hippopotamus 2"];

/** The polls key's parts the bar is drawn with: no poll open, and two. */
const BAR_POLLS: readonly PollsKeyPart[] = [
  { openCount: 0, isOpen: false },
  { openCount: 2, isOpen: false },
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
  keyRow: { flexDirection: "row", alignSelf: "flex-start" },
  unseen: { position: "absolute", left: 0, top: 0, opacity: 0 },
}));

/** A press that does nothing on the board. */
function nothing() {
  // The board has no server, storage or settings behind its presses.
}

/** The actions of the room page on the board, with sheets opened and closed by `setOpen`. */
function boardActions(
  setOpen: (open: OpenSheet | null) => void,
  openDebug: () => void,
): RoomPageActions {
  return {
    send: nothing,
    changeDraft: nothing,
    openSheet: setOpen,
    closeSheet: () => {
      setOpen(null);
    },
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
    openDebug,
  };
}

const STILL_ACTIONS = boardActions(nothing, nothing);

/** The key alone, in a box as high as the keys' row, placed as the top bar places its third key. */
function KeyAlone({ part }: { readonly part: PollsKeyPart }) {
  const styles = useStyles();
  const theme = useTheme();
  const { keysHeight } = barShedding(theme.fontScale, true);
  return (
    <View style={[styles.keyRow, { height: keysHeight }]}>
      <View>
        <PollsKey pollsKey={part} actions={STILL_ACTIONS} />
      </View>
    </View>
  );
}

/** The bar `width` wide beside `name`, with the polls key of `part`, under what the rule answers from the key's measured width. */
function BarBeside({
  width,
  name,
  part,
}: {
  readonly width: number;
  readonly name: string;
  readonly part: PollsKeyPart;
}) {
  const styles = useStyles();
  const theme = useTheme();
  const [keyWidth, setKeyWidth] = useState<number | null>(null);
  const [countsWidth, setCountsWidth] = useState<number | null>(null);
  const shows = showsMemberFigures({
    barWidth: width,
    textScale: theme.fontScale,
    thirdKey: { width: keyWidth },
    widestCountsWidth: countsWidth,
  });
  const bar: TopBarPart = { ...BASE, nameKey: { ...BASE.nameKey, name } };
  const open = part.openCount === 0 ? "no poll open" : "two open";
  const measured =
    keyWidth === null ? "not yet measured" : `${keyWidth.toFixed(1)} wide`;
  return (
    <View style={styles.sample}>
      <View
        style={styles.unseen}
        pointerEvents="none"
        aria-hidden
        onLayout={(event) => {
          setKeyWidth(event.nativeEvent.layout.width);
        }}
      >
        <PollsKey pollsKey={part} actions={STILL_ACTIONS} />
      </View>
      <View
        style={styles.unseen}
        pointerEvents="none"
        aria-hidden
        onLayout={(event) => {
          setCountsWidth(event.nativeEvent.layout.width);
        }}
      >
        <MemberCounts
          hereCount={WIDEST_COUNT}
          awayCount={WIDEST_COUNT}
          isOnInk={false}
          testIDs={null}
        />
      </View>
      <AppText variant="caption">
        {`${String(width)} wide, scale ${String(theme.fontScale)}, ${open}: the key ${measured}; the rule ${shows ? "draws" : "drops"} the members' figures`}
      </AppText>
      <View style={{ width }}>
        <TopBar
          bar={bar}
          actions={STILL_ACTIONS}
          thirdKey={<PollsKey pollsKey={part} actions={STILL_ACTIONS} />}
        />
      </View>
    </View>
  );
}

/** Made-up polls in the room of `seen`, the reader `you`, `count` of them open, their times from `startMs`: the reader's own and another member's, which the reader voted on. */
function madeUpState(
  seen: SeenNicknames,
  you: string,
  count: number,
  startMs: number,
): PollsState {
  const roomId = seen.roomId ?? "";
  const other = [...seen.byKey.keys()].find((key) => key !== you) ?? you;
  const polls: readonly OpenPoll[] = [
    {
      pollId: `${roomId}.2`,
      question: "Pizza or tacos tonight?",
      answers: [
        { text: "Pizza", count: 4 },
        { text: "Tacos", count: 2 },
      ],
      creator: you,
      closesAtMs: startMs + 4 * MINUTE_MS,
      yourAnswer: null,
    },
    {
      pollId: `${roomId}.3`,
      question: "Is the dining hall line worth it right now?",
      answers: [
        { text: "Yes", count: 3 },
        { text: "No", count: 5 },
        { text: "Only after eight", count: 1 },
      ],
      creator: other,
      closesAtMs: startMs + 2 * MINUTE_MS,
      yourAnswer: 1,
    },
  ];
  return {
    roomId,
    polls: polls.slice(0, count),
    limits: {
      maxOptions: 4,
      maxOpenPolls: 3,
      questionMax: 120,
      answerMax: 40,
      pollLengthMs: 5 * MINUTE_MS,
    },
  };
}

/** A made-up poll that closed as the sheet opened, by `creator`. */
function madeUpClosing(
  roomId: string,
  creator: string,
  startMs: number,
): ClosedPoll {
  return {
    roomId,
    pollId: `${roomId}.1`,
    question: "Coffee or tea?",
    answers: [
      { text: "Coffee", count: 6 },
      { text: "Tea", count: 3 },
    ],
    creator,
    closedAtMs: startMs,
  };
}

/** The real panel's body over made-up polls, their times from the panel's clock when it was first drawn. */
function MadeUpPanel({
  seen,
  you,
  count,
  hide,
}: {
  readonly seen: SeenNicknames;
  readonly you: string;
  readonly count: number;
  readonly hide: WordHider;
}) {
  const nowMs = usePanelClock();
  const [startMs] = useState(nowMs);
  const roomId = seen.roomId ?? "";
  const polls = useMemo<RoomPolls>(
    () => ({
      state: madeUpState(seen, you, count, startMs),
      told: madeUpState(seen, you, count, startMs),
      closings: [madeUpClosing(roomId, you, startMs)],
      you,
      notices: {
        roomId,
        notice: {
          kind: "create",
          code: "ROOM_FULL",
          liftsAtMs: startMs + 2 * MINUTE_MS,
          limit: 3,
        },
        request: 1,
      },
      canSend: true,
      isAsking: false,
      closing: new Set<string>(),
      ask: () => Promise.resolve(false),
      vote: nothing,
      close: nothing,
    }),
    [seen, you, count, startMs, roomId],
  );
  return <PollsPanel polls={polls} roomId={roomId} seen={seen} hide={hide} />;
}

/** The room page of `fixture` with `count` made-up polls open, the polls key placed by the shell, in a phone `frameName` in size. */
function OnThePage({
  fixture,
  frameName,
  count,
}: {
  readonly fixture: SceneFixture;
  readonly frameName: FrameName;
  readonly count: number;
}) {
  const [start] = useState(() =>
    sceneStart(fixture, sceneHide(createWordHider(CUSS_LIST))),
  );
  const [open, setOpen] = useState<OpenSheet | null>(null);
  const previous = useRef<RoomPageResult | null>(null);
  const openDebug = useOpenDebug();
  const you = fixture.roomState?.you ?? "";
  const seen = fixture.seenNicknames;
  const model = useMemo(() => {
    const inputs = sceneInputs(fixture, { ...start, open }, "mock");
    const result = nextRoomPage(previous.current, {
      ...inputs,
      polls: madeUpState(seen, you, count, fixture.nowMs),
    });
    previous.current = result;
    return result.model;
  }, [fixture, start, open, seen, you, count]);
  const actions = useMemo(() => boardActions(setOpen, openDebug), [openDebug]);
  return (
    <PhoneFrame frame={GALLERY_FRAMES[frameName]}>
      <OwnScroll>
        <RoomPage
          model={model}
          actions={actions}
          draft={start.draft}
          pollsPanel={
            <MadeUpPanel
              seen={seen}
              you={you}
              count={count}
              hide={start.hide}
            />
          }
          insets={sceneInsets(fixture)}
        />
      </OwnScroll>
    </PhoneFrame>
  );
}

/** A row of switches: one press for each option, the chosen one primary. */
function Switches<T>({
  label,
  options,
  chosen,
  labelOf,
  choose,
}: {
  readonly label: string;
  readonly options: readonly T[];
  readonly chosen: T;
  readonly labelOf: (option: T) => string;
  readonly choose: (option: T) => void;
}) {
  const styles = useStyles();
  return (
    <View style={styles.sample}>
      <AppText variant="caption">{label}</AppText>
      <View style={styles.options}>
        {options.map((option) => (
          <AppButton
            key={labelOf(option)}
            label={labelOf(option)}
            kind={option === chosen ? "primary" : "secondary"}
            onPress={() => {
              choose(option);
            }}
          />
        ))}
      </View>
    </View>
  );
}

/** The page section: the scene, its frame and how many polls are open, chosen by switches. */
function PageSection() {
  const styles = useStyles();
  const [frameName, setFrameName] = useState<FrameName>("412x915");
  const [count, setCount] = useState(2);
  const fixture =
    SCENE_FIXTURES.find((each) => each.name === "busy-twelve") ?? null;
  return (
    <View style={styles.section}>
      <AppText variant="title">
        On the page, with the panel in its sheet
      </AppText>
      <Switches
        label="Width"
        options={FRAMES}
        chosen={frameName}
        labelOf={(name) => String(GALLERY_FRAMES[name].width)}
        choose={setFrameName}
      />
      <Switches
        label="Open polls"
        options={[0, 2] as const}
        chosen={count}
        labelOf={String}
        choose={setCount}
      />
      {fixture === null ? (
        <AppText variant="caption">The scene busy-twelve is missing.</AppText>
      ) : (
        <OnThePage
          key={`${frameName}:${String(count)}`}
          fixture={fixture}
          frameName={frameName}
          count={count}
        />
      )}
    </View>
  );
}

/** The board for the polls key in the top bar. */
export function PollsKeyBoard() {
  const styles = useStyles();
  return (
    <View style={styles.board}>
      <View style={styles.section}>
        <AppText variant="title">The key</AppText>
        {KEY_STATES.map((state) => (
          <View key={state.label} style={styles.sample}>
            <AppText variant="caption">{state.label}</AppText>
            <KeyAlone part={state.part} />
          </View>
        ))}
      </View>
      <View style={styles.section}>
        <AppText variant="title">In the top bar, beside a long name</AppText>
        {FRAMES.map((frameName) =>
          NAMES.map((name) =>
            BAR_POLLS.map((part) => (
              <BarBeside
                key={`${frameName}:${name}:${String(part.openCount)}`}
                width={GALLERY_FRAMES[frameName].width}
                name={name}
                part={part}
              />
            )),
          ),
        )}
      </View>
      <PageSection />
    </View>
  );
}

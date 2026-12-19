/**
 * The gallery's board for the top bar, with the name key and the members key.
 *
 * Its first section draws one scene's bar alone in a phone's screen, under
 * the scene's top inset, with or without a third key, at a phone's width and
 * a text scale of the board's own switches. While the board is open the
 * browser offers `window.readParts()`, which reads that screen, so the bar is
 * measured against the mockup's frame of the same scene: the mockup has no
 * third key. Pressing a key there opens it, and pressing it again closes it.
 *
 * Its second section is the bar of `busy-twelve`, as the mockup has it, at
 * each text scale the bar sheds at, as the mockup's `shed.png` draws it. Its
 * third is the rule of the members' figures: at each phone width, with and
 * without the polls key, at a text scale of 1 and of 1.6, the board calls
 * `showsMemberFigures` with the inputs the bar measures (its width, the
 * scale, the third key's width and the counts at their widest, the last two
 * laid out unseen here), says what the rule answers, and draws the bar
 * beside it, so the two can be seen to agree. Its fourth is every state of
 * the bar and its keys, from made-up parts: the name key's three forms,
 * asking, a key open, no room name, a long age, nobody away, and no figures;
 * the width and the third key are the switches'.
 */

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { View } from "react-native";
import { AppButton } from "../../components/AppButton";
import { AppText } from "../../components/AppText";
import { MemberCounts } from "../../components/MembersKey";
import { PollsKey } from "../../components/PollsKey";
import { TopBar } from "../../components/TopBar";
import { gaugeOf } from "../../lib/ageGauge";
import { showsMemberFigures } from "../../lib/barFit";
import { barShedding } from "../../lib/barShedding";
import { createWordHider } from "../../lib/cussFilter";
import { CUSS_LIST } from "../../lib/cussList";
import {
  roomPageModel,
  type OpenSheet,
  type RoomPageActions,
  type TopBarPart,
} from "../../lib/roomPage";
import {
  GALLERY_FRAMES,
  GALLERY_SCALES,
  GALLERY_SPACE,
} from "../../theme/parts/gallery";
import { WIDEST_COUNT } from "../../theme/parts/topBar";
import { themedStyles } from "../../theme/themedStyles";
import { ThemeProvider, useTheme } from "../../theme/ThemeProvider";
import type { GalleryScale, SceneData } from "../galleryControls";
import {
  STILL_FEATURES,
  sceneHide,
  sceneInputs,
  sceneStart,
} from "../galleryScenes";
import { PhoneFrame } from "../PhoneFrame";
import { installPartReader } from "../readParts";
import { SCENE_FIXTURES, type SceneFixture } from "../scenes";

/** The scenes the bar is measured in. */
const SCENE_NAMES = [
  "busy-twelve",
  "two-hundred",
  "old-room",
  "long-names",
  "name-asking",
] as const;

type SceneName = (typeof SCENE_NAMES)[number];

/** The phone widths the bar is drawn at: the mockup's two. */
const WIDTHS = ["412x915", "320x640"] as const;

type WidthName = (typeof WIDTHS)[number];

/** The scales the shedding section draws, the phone's own first. */
const SHED_SCALES: readonly (GalleryScale | null)[] = [null, ...GALLERY_SCALES];

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;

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

/** A long age: the longest words below 100 weeks. */
const LONG_AGE_MS = 10 * HOUR_MS + 10 * MINUTE_MS;

/** Every state the bar and its keys show, from made-up parts. */
const STATES: readonly { readonly label: string; readonly bar: TopBarPart }[] =
  [
    { label: "The sentence on one line", bar: BASE },
    {
      label: "Broken before the name",
      bar: {
        ...BASE,
        nameKey: { ...BASE.nameKey, name: "Whimsical Hippopotamus" },
      },
    },
    {
      label: "The name alone on two lines",
      bar: {
        ...BASE,
        nameKey: {
          ...BASE.nameKey,
          name: "Antidisestablishmentarian Hippopotamus 2",
        },
      },
    },
    {
      label: "Asking, the sentence on one line",
      bar: { ...BASE, nameKey: { ...BASE.nameKey, isAsking: true } },
    },
    {
      label: "Asking, the name alone on one line",
      bar: {
        ...BASE,
        nameKey: {
          ...BASE.nameKey,
          name: "Whimsical Hippopotamus",
          isAsking: true,
        },
      },
    },
    {
      label: "The name key open",
      bar: { ...BASE, nameKey: { ...BASE.nameKey, isOpen: true } },
    },
    {
      label: "The members key open",
      bar: { ...BASE, membersKey: { ...BASE.membersKey, isOpen: true } },
    },
    { label: "No room name", bar: { ...BASE, roomName: null } },
    {
      label: "A long age",
      bar: { ...BASE, ageMs: LONG_AGE_MS, gauge: gaugeOf(LONG_AGE_MS) },
    },
    {
      label: "A long age, no room name",
      bar: {
        ...BASE,
        roomName: null,
        ageMs: LONG_AGE_MS,
        gauge: gaugeOf(LONG_AGE_MS),
      },
    },
    {
      label: "Nobody away",
      bar: { ...BASE, membersKey: { ...BASE.membersKey, awayCount: null } },
    },
    {
      label: "No figures: nobody else here",
      bar: {
        ...BASE,
        membersKey: { hereCount: 1, awayCount: 3, figures: [], isOpen: false },
      },
    },
  ];

const useStyles = themedStyles(() => ({
  board: { gap: GALLERY_SPACE.sectionGap },
  section: { gap: GALLERY_SPACE.rowGap },
  options: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: GALLERY_SPACE.controlGap,
  },
  sample: { gap: GALLERY_SPACE.labelGap },
  unseen: { position: "absolute", left: 0, top: 0, opacity: 0 },
}));

/** A press that does nothing on the board. */
function nothing() {
  // The board has no server, storage or sheets behind its keys.
}

/** The actions of a bar on the board, with `openSheet` as given. */
function boardActions(openSheet: (sheet: OpenSheet) => void): RoomPageActions {
  return {
    send: nothing,
    changeDraft: nothing,
    openSheet,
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
}

const STILL_ACTIONS = boardActions(nothing);

/** The polls key's part on the board: two polls open. */
const POLLS_SAMPLE = { openCount: 2, isOpen: false } as const;

/** The fixture of a scene this board measures. */
function fixtureOf(name: SceneName): SceneFixture | null {
  return SCENE_FIXTURES.find((fixture) => fixture.name === name) ?? null;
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

/** Its children at the text scale `scale`, in the appearance and face in force; as they are for `null`. */
function AtScale({
  scale,
  children,
}: {
  readonly scale: number | null;
  readonly children: ReactNode;
}) {
  const theme = useTheme();
  if (scale === null) {
    return children;
  }
  return (
    <ThemeProvider
      appearance={theme.appearance}
      fontScale={scale}
      {...(theme.fact === undefined ? { face: "system" as const } : {})}
    >
      {children}
    </ThemeProvider>
  );
}

/** A labelled box `width` wide holding one bar, with the polls key as its third key when `hasThirdKey`. */
function BarSample({
  label,
  bar,
  width,
  hasThirdKey,
}: {
  readonly label: string;
  readonly bar: TopBarPart;
  readonly width: number;
  readonly hasThirdKey: boolean;
}) {
  const styles = useStyles();
  return (
    <View style={styles.sample}>
      <AppText variant="caption">{label}</AppText>
      <View style={{ width }}>
        <TopBar
          bar={bar}
          actions={STILL_ACTIONS}
          thirdKey={
            hasThirdKey ? (
              <PollsKey pollsKey={POLLS_SAMPLE} actions={STILL_ACTIONS} />
            ) : null
          }
        />
      </View>
    </View>
  );
}

/** One scene's bar alone in a phone's screen under the scene's top inset, for `window.readParts()`. */
function MeasuredBar({
  fixture,
  data,
  width,
  hasThirdKey,
}: {
  readonly fixture: SceneFixture;
  readonly data: SceneData;
  readonly width: number;
  readonly hasThirdKey: boolean;
}) {
  const theme = useTheme();
  const [start] = useState(() =>
    sceneStart(fixture, sceneHide(createWordHider(CUSS_LIST))),
  );
  const [open, setOpen] = useState<OpenSheet | null>(null);
  const actions = useMemo(
    () =>
      boardActions((sheet) => {
        setOpen((was) => (was === sheet ? null : sheet));
      }),
    [],
  );
  const model = roomPageModel(sceneInputs(fixture, { ...start, open }, data));
  const { bar, pollsKey } = model;
  if (bar === null) {
    return <AppText variant="caption">The scene has no room.</AppText>;
  }
  const topInset = fixture.frame.topInset;
  const height =
    topInset + barShedding(theme.fontScale, bar.roomName !== null).height;
  return (
    <PhoneFrame frame={{ width, height }}>
      <View style={{ paddingTop: topInset }}>
        <TopBar
          bar={bar}
          actions={actions}
          thirdKey={
            hasThirdKey && pollsKey !== null ? (
              <PollsKey pollsKey={pollsKey} actions={actions} />
            ) : null
          }
        />
      </View>
    </PhoneFrame>
  );
}

/** The text scales the rule of the members' figures is shown at. */
const FIT_SCALES = [1, 1.6] as const;

/** One case of that rule: the bar `widthName` wide, with the polls key or none, at the text scale in force. */
function FitCase({
  widthName,
  hasThirdKey,
}: {
  readonly widthName: WidthName;
  readonly hasThirdKey: boolean;
}) {
  const styles = useStyles();
  const theme = useTheme();
  const [countsWidth, setCountsWidth] = useState<number | null>(null);
  const [thirdWidth, setThirdWidth] = useState<number | null>(null);
  const width = GALLERY_FRAMES[widthName].width;
  const shows = showsMemberFigures({
    barWidth: width,
    textScale: theme.fontScale,
    thirdKey: hasThirdKey ? { width: thirdWidth } : null,
    widestCountsWidth: countsWidth,
  });
  const third = hasThirdKey ? "the polls key" : "no third key";
  const answer = shows ? "draws" : "drops";
  return (
    <View>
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
      {hasThirdKey ? (
        <View
          style={styles.unseen}
          pointerEvents="none"
          aria-hidden
          onLayout={(event) => {
            setThirdWidth(event.nativeEvent.layout.width);
          }}
        >
          <PollsKey pollsKey={POLLS_SAMPLE} actions={STILL_ACTIONS} />
        </View>
      ) : null}
      <BarSample
        label={`${String(width)} wide, scale ${String(theme.fontScale)}, ${third}: the rule ${answer} the figures`}
        bar={BASE}
        width={width}
        hasThirdKey={hasThirdKey}
      />
    </View>
  );
}

/** The rule of the members' figures, beside the bars it is for. */
function FitRule() {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <AppText variant="title">The members' figures, by the rule</AppText>
      {FIT_SCALES.map((scale) =>
        WIDTHS.map((widthName) =>
          [false, true].map((hasThirdKey) => (
            <AtScale
              key={`${String(scale)}:${widthName}:${String(hasThirdKey)}`}
              scale={scale}
            >
              <FitCase widthName={widthName} hasThirdKey={hasThirdKey} />
            </AtScale>
          )),
        ),
      )}
    </View>
  );
}

/** The board for the top bar, with the name key and the members key. */
export function TopBarBoard() {
  const styles = useStyles();
  const [sceneName, setSceneName] = useState<SceneName>("busy-twelve");
  const [data, setData] = useState<SceneData>("mock");
  const [widthName, setWidthName] = useState<WidthName>("412x915");
  const [hasThirdKey, setHasThirdKey] = useState(false);
  const [scale, setScale] = useState<GalleryScale | null>(null);
  useEffect(() => installPartReader(), []);
  const fixture = fixtureOf(sceneName);
  const width = GALLERY_FRAMES[widthName].width;
  const shedBar = useMemo(() => {
    const shedFixture = fixtureOf("busy-twelve");
    return shedFixture === null ? null : sceneBar(shedFixture, "mock");
  }, []);
  return (
    <View style={styles.board}>
      <View style={styles.section}>
        <AppText variant="title">Against the mockup</AppText>
        <Switches
          label="Scene"
          options={SCENE_NAMES}
          chosen={sceneName}
          labelOf={(name) => name}
          choose={setSceneName}
        />
        <Switches
          label="Data"
          options={["held", "mock"] as const}
          chosen={data}
          labelOf={(option) =>
            option === "held" ? "Held: no room name" : "As the mockup has it"
          }
          choose={setData}
        />
        <Switches
          label="Width"
          options={WIDTHS}
          chosen={widthName}
          labelOf={(name) => String(GALLERY_FRAMES[name].width)}
          choose={setWidthName}
        />
        <Switches
          label="Third key"
          options={[false, true] as const}
          chosen={hasThirdKey}
          labelOf={(option) => (option ? "The polls key" : "None")}
          choose={setHasThirdKey}
        />
        <Switches
          label="Text scale"
          options={SHED_SCALES}
          chosen={scale}
          labelOf={(option) =>
            option === null ? "The gallery's" : String(option)
          }
          choose={setScale}
        />
        {fixture === null ? null : (
          <AtScale scale={scale}>
            <MeasuredBar
              key={`${sceneName}:${data}`}
              fixture={fixture}
              data={data}
              width={width}
              hasThirdKey={hasThirdKey}
            />
          </AtScale>
        )}
      </View>
      <View style={styles.section}>
        <AppText variant="title">Shedding, as shed.png draws it</AppText>
        {shedBar === null
          ? null
          : SHED_SCALES.map((shedScale) => (
              <AtScale key={String(shedScale)} scale={shedScale}>
                <BarSample
                  label={
                    shedScale === null
                      ? "The gallery's scale"
                      : `Scale ${String(shedScale)}`
                  }
                  bar={shedBar}
                  width={GALLERY_FRAMES["412x915"].width}
                  hasThirdKey={hasThirdKey}
                />
              </AtScale>
            ))}
      </View>
      <FitRule />
      <View style={styles.section}>
        <AppText variant="title">Every state</AppText>
        {STATES.map((state) => (
          <BarSample
            key={state.label}
            label={state.label}
            bar={state.bar}
            width={width}
            hasThirdKey={hasThirdKey}
          />
        ))}
      </View>
    </View>
  );
}

/** The bar of `fixture` as drawn from `data`, with nothing open; `null` when the scene has no room. */
function sceneBar(fixture: SceneFixture, data: SceneData): TopBarPart | null {
  const start = sceneStart(fixture, sceneHide(createWordHider(CUSS_LIST)));
  return roomPageModel(sceneInputs(fixture, { ...start, open: null }, data))
    .bar;
}

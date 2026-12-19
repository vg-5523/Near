/**
 * The gallery's board for the sheets: the members sheet, the name sheet,
 * and a sheet round a made-up body as the shell places it round the polls
 * panel, each over a scene of the mockup drawn as the room page.
 *
 * Every view is the room page drawn from a scene's fixture through the
 * page's own model, as a scene in the gallery is, with the sheet open; a
 * view may change the model's inputs first (the filter's choice, the last
 * request for another name) or hand the page a made-up polls panel. So each
 * sheet is drawn from its own part of the model. While a view is open the
 * browser offers `window.readParts()`.
 *
 * The view is the address's `view` value (`?board=sheets&view=name-open`);
 * the switches set it. `data` draws the scene held or as the mockup has it,
 * as for a scene. `phone` sets the phone's frame (`phone=320x640`) over the
 * scene's own: the gallery's `frame` boxes the whole board instead.
 *
 * The page stands in `OwnScroll`, so the lists on it, the members list and
 * the conversation, scroll on their own inside the gallery's scroll.
 */

import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { AppButton } from "../../components/AppButton";
import { AppText } from "../../components/AppText";
import { AppTextField } from "../../components/AppTextField";
import { RoomPage } from "../../components/RoomPage";
import { useOpenDebug } from "../../hooks/useOpenDebug";
import { createWordHider } from "../../lib/cussFilter";
import type { FilterChoice } from "../../lib/cussFilterChoice";
import { CUSS_LIST } from "../../lib/cussList";
import {
  nextRoomPage,
  type OpenSheet,
  type RoomPageActions,
  type RoomPageInputs,
  type RoomPageResult,
} from "../../lib/roomPage";
import { GALLERY_FRAMES, GALLERY_SPACE } from "../../theme/parts/gallery";
import { themedStyles } from "../../theme/themedStyles";
import { readControls, type GalleryFrameName } from "../galleryControls";
import {
  STILL_FEATURES,
  loadScenes,
  sceneHide,
  sceneInputs,
  sceneInsets,
  sceneStart,
  type GalleryScene,
} from "../galleryScenes";
import { OwnScroll } from "../OwnScroll";
import { PhoneFrame } from "../PhoneFrame";
import { installPartReader } from "../readParts";
import { SCENE_FIXTURES } from "../scenes";

/** A made-up polls panel's body, as the screen hands the page one. */
type MadeUpBody = () => ReactNode;

/** One view of the board: a scene, the sheet open over it, and what is changed. */
interface SheetView {
  readonly id: string;
  /** What the view shows, in a developer's words. */
  readonly about: string;
  readonly sceneName: string;
  readonly open: OpenSheet;
  /** Changes the model's inputs before the model is made. */
  readonly change?: (inputs: RoomPageInputs) => RoomPageInputs;
  /** The polls panel's body, for a view of the polls. */
  readonly body?: MadeUpBody;
}

function isFrameName(value: string): value is GalleryFrameName {
  return Object.hasOwn(GALLERY_FRAMES, value);
}

/** How many made-up lines a tall body holds: more than the tallest frame shows. */
const TALL_LINES = 40;

/** A made-up line of a body. */
function madeUpLine(index: number): string {
  return `Made-up line ${String(index + 1)} of a body the sheet holds.`;
}

/** The filter's choice read as `isOn`, changed once, its save failed or not. */
function filterChoice(
  isOn: boolean | null,
  isSaveFailed: boolean,
): FilterChoice {
  return { isOn, changeCount: isOn === null ? 0 : 1, isSaveFailed };
}

function withFilter(filter: FilterChoice) {
  return (inputs: RoomPageInputs): RoomPageInputs => ({ ...inputs, filter });
}

function shortBody() {
  return <ShortBody />;
}

function tallBody() {
  return <TallLines />;
}

function scrollingBody() {
  return <ScrollingBody />;
}

function fieldBody() {
  return <FieldBody />;
}

const useBodyStyles = themedStyles(() => ({
  body: { padding: GALLERY_SPACE.boardPad, gap: GALLERY_SPACE.rowGap },
  // The polls panel's own body takes the room it is given and scrolls itself.
  scrolling: { flex: 1 },
}));

/** A body of two lines. */
function ShortBody() {
  const styles = useBodyStyles();
  return (
    <View style={styles.body}>
      <AppText>A short made-up body.</AppText>
      <AppText variant="caption">It holds two lines and no more.</AppText>
    </View>
  );
}

/** A plain body taller than the sheet: the sheet scrolls it. */
function TallLines() {
  const styles = useBodyStyles();
  return (
    <View style={styles.body}>
      {Array.from({ length: TALL_LINES }, (_, index) => (
        <AppText key={index}>{madeUpLine(index)}</AppText>
      ))}
    </View>
  );
}

/** A body that scrolls itself and ends in a field, as the polls panel does. */
function ScrollingBody() {
  const styles = useBodyStyles();
  const [text, setText] = useState("");
  return (
    <ScrollView
      style={styles.scrolling}
      contentContainerStyle={styles.body}
      keyboardShouldPersistTaps="handled"
      testID="made-up-body"
    >
      {Array.from({ length: TALL_LINES }, (_, index) => (
        <AppText key={index}>{madeUpLine(index)}</AppText>
      ))}
      <AppTextField
        label="A made-up field"
        value={text}
        onChangeText={setText}
        testID="made-up-field"
      />
    </ScrollView>
  );
}

/** A short body with a field at its top, for the keyboard. */
function FieldBody() {
  const styles = useBodyStyles();
  const [text, setText] = useState("");
  return (
    <View style={styles.body}>
      <AppTextField
        label="A made-up field"
        value={text}
        onChangeText={setText}
        testID="made-up-field"
      />
      <AppText variant="caption">Under the field, a made-up line.</AppText>
    </View>
  );
}

/** The board's views, in the order its switches list them. */
const VIEWS: readonly SheetView[] = [
  {
    id: "members-open",
    about:
      "The members sheet over the room of 200: it scrolls, and draws only the rows near the view.",
    sceneName: "members-open",
    open: "members",
  },
  {
    id: "members-two",
    about: "The members sheet in a room of 2.",
    sceneName: "quiet-two",
    open: "members",
  },
  {
    id: "members-twelve",
    about: "The members sheet in a room of 12, one of them away.",
    sceneName: "busy-twelve",
    open: "members",
  },
  {
    id: "members-long-names",
    about:
      "The members sheet in a room of 4 whose reader's name has 40 characters.",
    sceneName: "long-names",
    open: "members",
  },
  {
    id: "name-open",
    about: "The name sheet: another name may be asked for; the filter on.",
    sceneName: "name-open",
    open: "name",
  },
  {
    id: "name-asking",
    about: "The name sheet while another name is being asked for.",
    sceneName: "name-asking",
    open: "name",
  },
  {
    id: "name-no-more",
    about: "The name sheet once the room allows no more names.",
    sceneName: "name-no-more",
    open: "name",
  },
  {
    id: "name-not-delivered",
    about: "The name sheet after a request the server did not answer in time.",
    sceneName: "name-open",
    open: "name",
    change: (inputs) => ({
      ...inputs,
      another: { canAsk: true, isAsking: false, result: "notDelivered" },
    }),
  },
  {
    id: "name-filter-off",
    about: "The name sheet with the filter off.",
    sceneName: "name-open",
    open: "name",
    change: withFilter(filterChoice(false, false)),
  },
  {
    id: "name-filter-not-saved",
    about: "The name sheet with the filter's last change not saved.",
    sceneName: "name-open",
    open: "name",
    change: withFilter(filterChoice(true, true)),
  },
  {
    id: "name-filter-unread",
    about:
      "The name sheet before the filter's choice has been read: no filter row, as the mockup draws the sheet.",
    sceneName: "name-open",
    open: "name",
    change: withFilter(filterChoice(null, false)),
  },
  {
    id: "sheet-short",
    about:
      "A sheet round a short made-up body, placed by the page as it places the polls panel.",
    sceneName: "busy-twelve",
    open: "polls",
    body: shortBody,
  },
  {
    id: "sheet-tall",
    about:
      "A sheet round a plain made-up body taller than the sheet: the sheet scrolls it.",
    sceneName: "busy-twelve",
    open: "polls",
    body: tallBody,
  },
  {
    id: "sheet-scrolling-body",
    about:
      "A sheet round a made-up body that fills it and scrolls itself, ending in a field, as the polls panel does.",
    sceneName: "busy-twelve",
    open: "polls",
    body: scrollingBody,
  },
  {
    id: "sheet-keyboard",
    about:
      "A sheet round a made-up body with a field, in the frame with the keyboard open.",
    sceneName: "keyboard-open",
    open: "polls",
    body: fieldBody,
  },
];

/** The scenes the views draw, each checked as the gallery checks it. */
const SCENES = loadScenes(
  SCENE_FIXTURES.filter((fixture) =>
    VIEWS.some((view) => view.sceneName === fixture.name),
  ),
).scenes;

const useStyles = themedStyles(() => ({
  board: { gap: GALLERY_SPACE.sectionGap },
  switches: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: GALLERY_SPACE.controlGap,
  },
  view: { gap: GALLERY_SPACE.rowGap },
}));

/** A press that does nothing on the board. */
function nothing() {
  // The board has no server, storage or settings behind its pages.
}

/** One view: the room page over its scene, with its sheet open until it is closed. */
function BoardScene({
  view,
  scene,
  isMock,
  phone,
}: {
  readonly view: SheetView;
  readonly scene: GalleryScene;
  readonly isMock: boolean;
  /** The phone's frame; `null` for the scene's own. */
  readonly phone: GalleryFrameName | null;
}) {
  const { fixture } = scene;
  const styles = useStyles();
  const [start] = useState(() =>
    sceneStart(fixture, sceneHide(createWordHider(CUSS_LIST))),
  );
  const [open, setOpen] = useState<OpenSheet | null>(view.open);
  const [draft, setDraft] = useState(start.draft);
  const previous = useRef<RoomPageResult | null>(null);
  const openDebug = useOpenDebug();
  useEffect(() => installPartReader(), []);
  const model = useMemo(() => {
    const inputs = sceneInputs(
      fixture,
      { ...start, open, draft },
      isMock ? "mock" : "held",
    );
    const result = nextRoomPage(
      previous.current,
      view.change === undefined ? inputs : view.change(inputs),
    );
    previous.current = result;
    return result.model;
  }, [fixture, start, open, draft, isMock, view]);
  const actions = useMemo<RoomPageActions>(
    () => ({
      send: nothing,
      changeDraft: setDraft,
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
    }),
    [openDebug],
  );
  return (
    <View style={styles.view}>
      <AppText variant="caption">{view.about}</AppText>
      {open === null ? (
        <AppButton
          label="Open the sheet again"
          kind="secondary"
          onPress={() => {
            setOpen(view.open);
          }}
          testID="sheets-board-reopen"
        />
      ) : null}
      <PhoneFrame frame={GALLERY_FRAMES[phone ?? scene.frameName]}>
        <OwnScroll>
          <RoomPage
            model={model}
            actions={actions}
            draft={draft}
            pollsPanel={view.body === undefined ? null : view.body()}
            insets={sceneInsets(fixture)}
          />
        </OwnScroll>
      </PhoneFrame>
    </View>
  );
}

/** The board for the sheets. */
export function SheetsBoard() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const styles = useStyles();
  const chosen = typeof params.view === "string" ? params.view : null;
  const view = VIEWS.find((each) => each.id === chosen) ?? VIEWS[0];
  const scene = SCENES.find((each) => each.fixture.name === view?.sceneName);
  const isMock = readControls(params, [], []).data === "mock";
  const phone =
    typeof params.phone === "string" && isFrameName(params.phone)
      ? params.phone
      : null;
  return (
    <View style={styles.board}>
      <View style={styles.switches}>
        {VIEWS.map((each) => (
          <AppButton
            key={each.id}
            label={each.id}
            kind={each === view ? "primary" : "secondary"}
            onPress={() => {
              router.setParams({ view: each.id });
            }}
            testID={`sheets-view-${each.id}`}
          />
        ))}
      </View>
      {view === undefined || scene === undefined ? (
        <AppText variant="caption">This view's scene was refused.</AppText>
      ) : (
        <BoardScene
          key={`${view.id}:${String(isMock)}:${phone ?? ""}`}
          view={view}
          scene={scene}
          isMock={isMock}
          phone={phone}
        />
      )}
    </View>
  );
}

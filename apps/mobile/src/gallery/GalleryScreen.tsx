/**
 * The gallery, for development only: its controls, the list of its boards and
 * of the mockup's scenes, and the board or scene chosen, drawn in a theme of
 * its own.
 *
 * The board or scene is drawn under a theme provider given the controls'
 * appearance, text scale and face, so every part on it follows them, in a
 * browser as on a phone. With the face `fail` the gallery loads a font that
 * cannot load, through the same loader call and status the app uses, and
 * draws with that failed status: the app's own drawing after a failed load.
 *
 * A scene is the room page drawn from one of the mockup's scenes
 * (`ScenePage`), held or as the mockup has it. A scene whose fixture was
 * refused as it loaded is listed with its reason and does not open.
 *
 * Its controls are the address's values; its switches set the same values,
 * which is how they are changed on a phone.
 */

import { useFonts } from "expo-font";
import { useLocalSearchParams, useRouter } from "expo-router";
import type { ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { AppButton } from "../components/AppButton";
import { AppText } from "../components/AppText";
import { ScreenFrame } from "../components/ScreenFrame";
import { useFontLoadStatus } from "../hooks/useFontLoadStatus";
import {
  GALLERY_FRAMES,
  GALLERY_SCALES,
  GALLERY_SPACE,
} from "../theme/parts/gallery";
import { themedStyles } from "../theme/themedStyles";
import { ThemeProvider } from "../theme/ThemeProvider";
import { STROKE } from "../theme/tokens";
import {
  DEVICE_FRAME,
  readControls,
  type GalleryControls,
  type GalleryFace,
  type GalleryFrameChoice,
  type GalleryFrameName,
  type SceneData,
} from "./galleryControls";
import { loadScenes, type GalleryScene } from "./galleryScenes";
import { GALLERY_BOARDS, type GalleryBoard } from "./index";
import { ScenePage } from "./ScenePage";
import { SCENE_FIXTURES } from "./scenes";

/** The family a load made to fail is asked under, apart from the app's own. */
const FAILING_FAMILY = "GalleryFontThatFails";

/** A font file that is not there: loading it fails on a phone and in a browser, with no network. */
const FAILING_SOURCE = "file:///gallery-font-that-is-not-there.ttf";

const BOARD_IDS = GALLERY_BOARDS.map((board) => board.id);

/** The mockup's scenes, each checked as the gallery loads. */
const SCENES = loadScenes(SCENE_FIXTURES);

const SCENE_NAMES = SCENES.scenes.map((scene) => scene.fixture.name);

const DATA: readonly { readonly data: SceneData; readonly label: string }[] = [
  { data: "held", label: "Held" },
  { data: "mock", label: "As the mockup has it" },
];

const FACES: readonly { readonly face: GalleryFace; readonly label: string }[] =
  [
    { face: "fact", label: "Fact face" },
    { face: "system", label: "System face" },
    { face: "fail", label: "Font fails" },
  ];

const FRAME_NAMES = Object.keys(GALLERY_FRAMES).filter(
  (name): name is GalleryFrameName => Object.hasOwn(GALLERY_FRAMES, name),
);

const useStyles = themedStyles((theme) => ({
  controls: { gap: GALLERY_SPACE.rowGap },
  options: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: GALLERY_SPACE.controlGap,
  },
  boardList: { gap: GALLERY_SPACE.controlGap },
  page: {
    backgroundColor: theme.palette.paper,
    padding: GALLERY_SPACE.boardPad,
  },
  frame: {
    alignSelf: "flex-start",
    overflow: "hidden",
    borderWidth: GALLERY_SPACE.frameEdge,
    borderColor: theme.palette.rule,
    backgroundColor: theme.palette.paper,
  },
  frameContent: { padding: GALLERY_SPACE.boardPad },
  divider: {
    borderBottomWidth: STROKE.hair,
    borderBottomColor: theme.palette.rule,
  },
  device: { flex: 1 },
}));

/** The address values the gallery's switches set. */
type GalleryValues = Record<string, string | undefined>;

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
    <View style={styles.controls}>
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

function Controls({
  controls,
  set,
  openInDevice,
  isScene,
}: {
  readonly controls: GalleryControls;
  readonly set: (values: GalleryValues) => void;
  /** Opens the scene in the device's own frame, as a page of its own the back key leaves. */
  readonly openInDevice: () => void;
  /** Whether a scene is shown: it is drawn held or as the mockup has it, and in its own frame by default. */
  readonly isScene: boolean;
}) {
  const styles = useStyles();
  return (
    <View style={styles.controls}>
      {isScene ? (
        <Switches
          label="Data"
          options={DATA.map((option) => option.data)}
          chosen={controls.data}
          labelOf={(data) =>
            DATA.find((option) => option.data === data)?.label ?? data
          }
          choose={(data) => {
            set({ data: data === "held" ? undefined : data });
          }}
        />
      ) : null}
      <Switches
        label="Appearance"
        options={["light", "dark"] as const}
        chosen={controls.appearance}
        labelOf={(appearance) => appearance}
        choose={(appearance) => {
          set({ appearance });
        }}
      />
      <Switches
        label="Face"
        options={FACES.map((option) => option.face)}
        chosen={controls.face}
        labelOf={(face) =>
          FACES.find((option) => option.face === face)?.label ?? face
        }
        choose={(face) => {
          set({ font: face === "fact" ? undefined : face });
        }}
      />
      <Switches
        label="Text scale"
        options={[null, ...GALLERY_SCALES]}
        chosen={controls.scale}
        labelOf={(scale) => (scale === null ? "The phone's" : String(scale))}
        choose={(scale) => {
          set({ scale: scale === null ? undefined : String(scale) });
        }}
      />
      <Switches
        label="Frame"
        options={
          isScene
            ? [null, ...FRAME_NAMES, DEVICE_FRAME]
            : [null, ...FRAME_NAMES]
        }
        chosen={controls.frame}
        labelOf={(frame) =>
          frame === DEVICE_FRAME
            ? "This device"
            : (frame ?? (isScene ? "The scene's own" : "Whole width"))
        }
        choose={(frame) => {
          if (frame === DEVICE_FRAME) {
            openInDevice();
            return;
          }
          set({ frame: frame ?? undefined });
        }}
      />
    </View>
  );
}

function BoardList({ open }: { readonly open: (id: string) => void }) {
  const styles = useStyles();
  return (
    <View style={styles.boardList}>
      {GALLERY_BOARDS.map((board) => (
        <AppButton
          key={board.id}
          label={board.title}
          kind="secondary"
          onPress={() => {
            open(board.id);
          }}
          testID={`gallery-board-${board.id}`}
        />
      ))}
    </View>
  );
}

function SceneList({ open }: { readonly open: (name: string) => void }) {
  const styles = useStyles();
  return (
    <View style={styles.boardList}>
      <AppText variant="caption">Scenes</AppText>
      {SCENES.scenes.map((scene) => (
        <AppButton
          key={scene.fixture.name}
          label={scene.fixture.name}
          kind="secondary"
          onPress={() => {
            open(scene.fixture.name);
          }}
          testID={`gallery-scene-${scene.fixture.name}`}
        />
      ))}
      {SCENES.refused.map((refused) => (
        <AppText key={refused.name} variant="danger">
          {`${refused.name} is refused. ${refused.reason}.`}
        </AppText>
      ))}
    </View>
  );
}

/** Draws its children with the status of a font load that cannot succeed. */
function FailingFont({ children }: { readonly children: ReactNode }) {
  const [isLoaded, error] = useFonts({ [FAILING_FAMILY]: FAILING_SOURCE });
  const status = useFontLoadStatus(FAILING_FAMILY, isLoaded, error);
  return <ThemeProvider fontStatus={status}>{children}</ThemeProvider>;
}

/** Its children inside the theme the controls set. */
function Themed({
  controls,
  children,
}: {
  readonly controls: GalleryControls;
  readonly children: ReactNode;
}) {
  const themed = (
    <ThemeProvider
      appearance={controls.appearance}
      {...(controls.scale === null ? {} : { fontScale: controls.scale })}
      {...(controls.face === "system" ? { face: "system" as const } : {})}
    >
      {children}
    </ThemeProvider>
  );
  return controls.face === "fail" ? (
    <FailingFont>{themed}</FailingFont>
  ) : (
    themed
  );
}

/** The board inside the theme and the frame the controls set. */
function BoardView({
  board,
  controls,
}: {
  readonly board: GalleryBoard;
  readonly controls: GalleryControls;
}) {
  return (
    <Themed controls={controls}>
      <Framed frame={controls.frame}>
        <board.Board />
      </Framed>
    </Themed>
  );
}

/** The scene inside the theme the controls set, drawn as they say. */
function SceneView({
  scene,
  controls,
}: {
  readonly scene: GalleryScene;
  readonly controls: GalleryControls;
}) {
  return (
    <Themed controls={controls}>
      <ScenePage
        key={scene.fixture.name}
        scene={scene}
        data={controls.data}
        frame={controls.frame}
      />
    </Themed>
  );
}

function Framed({
  frame,
  children,
}: {
  readonly frame: GalleryFrameChoice | null;
  readonly children: ReactNode;
}) {
  const styles = useStyles();
  if (frame === null || frame === DEVICE_FRAME) {
    return (
      <View style={styles.page} testID="gallery-page">
        {children}
      </View>
    );
  }
  const size = GALLERY_FRAMES[frame];
  return (
    <View
      style={[styles.frame, { width: size.width, height: size.height }]}
      testID="gallery-frame"
    >
      <ScrollView contentContainerStyle={styles.frameContent}>
        {children}
      </ScrollView>
    </View>
  );
}

/** The gallery's lists of boards and scenes, with nothing chosen. */
function Lists({ set }: { readonly set: (values: GalleryValues) => void }) {
  return (
    <>
      <BoardList
        open={(id) => {
          set({ board: id });
        }}
      />
      <SceneList
        open={(name) => {
          set({ scene: name });
        }}
      />
    </>
  );
}

/** The gallery. */
export function GalleryScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const styles = useStyles();
  const controls = readControls(params, BOARD_IDS, SCENE_NAMES);
  const scene = SCENES.scenes.find(
    (each) => each.fixture.name === controls.scene,
  );
  const board =
    scene === undefined
      ? GALLERY_BOARDS.find((each) => each.id === controls.board)
      : undefined;
  const set = (values: GalleryValues) => {
    router.setParams(values);
  };
  const openInDevice = () => {
    router.push({
      pathname: "/gallery",
      params: { ...params, frame: DEVICE_FRAME },
    });
  };
  const title = scene?.fixture.name ?? board?.title ?? "Gallery";
  if (scene !== undefined && controls.frame === DEVICE_FRAME) {
    // The scene alone, filling the screen; the back key returns to the controls.
    return (
      <View style={styles.device}>
        <SceneView scene={scene} controls={controls} />
      </View>
    );
  }
  return (
    <ScreenFrame title={title}>
      {scene === undefined && board === undefined ? (
        <Lists set={set} />
      ) : (
        <AppButton
          label="All boards and scenes"
          kind="secondary"
          onPress={() => {
            set({ board: undefined, scene: undefined });
          }}
        />
      )}
      {scene === undefined ? null : (
        <AppText variant="caption">{scene.fixture.about}</AppText>
      )}
      <Controls
        controls={controls}
        set={set}
        openInDevice={openInDevice}
        isScene={scene !== undefined}
      />
      <View style={styles.divider} />
      {scene === undefined ? null : (
        <SceneView scene={scene} controls={controls} />
      )}
      {board === undefined ? null : (
        <BoardView board={board} controls={controls} />
      )}
    </ScreenFrame>
  );
}

/**
 * The gallery, for development only: its controls, the list of its boards,
 * and the board chosen, drawn in a theme of its own.
 *
 * The board is drawn under a theme provider given the controls' appearance,
 * text scale and face, so every part on it follows them, in a browser as on a
 * phone. With the face `fail` the gallery loads a font that cannot load, through
 * the same loader call and status the app uses, and draws the board with that
 * failed status: the app's own drawing after a failed load.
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
  readControls,
  type GalleryControls,
  type GalleryFace,
  type GalleryFrameName,
} from "./galleryControls";
import { GALLERY_BOARDS, type GalleryBoard } from "./index";

/** The family a load made to fail is asked under, apart from the app's own. */
const FAILING_FAMILY = "GalleryFontThatFails";

/** A font file that is not there: loading it fails on a phone and in a browser, with no network. */
const FAILING_SOURCE = "file:///gallery-font-that-is-not-there.ttf";

const BOARD_IDS = GALLERY_BOARDS.map((board) => board.id);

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
}: {
  readonly controls: GalleryControls;
  readonly set: (values: GalleryValues) => void;
}) {
  const styles = useStyles();
  return (
    <View style={styles.controls}>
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
        options={[null, ...FRAME_NAMES]}
        chosen={controls.frame}
        labelOf={(frame) => frame ?? "Whole width"}
        choose={(frame) => {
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

/** Draws its children with the status of a font load that cannot succeed. */
function FailingFont({ children }: { readonly children: ReactNode }) {
  const [isLoaded, error] = useFonts({ [FAILING_FAMILY]: FAILING_SOURCE });
  const status = useFontLoadStatus(FAILING_FAMILY, isLoaded, error);
  return <ThemeProvider fontStatus={status}>{children}</ThemeProvider>;
}

/** The board inside the theme and the frame the controls set. */
function BoardView({
  board,
  controls,
}: {
  readonly board: GalleryBoard;
  readonly controls: GalleryControls;
}) {
  const themed = (
    <ThemeProvider
      appearance={controls.appearance}
      {...(controls.scale === null ? {} : { fontScale: controls.scale })}
      {...(controls.face === "system" ? { face: "system" as const } : {})}
    >
      <Framed frame={controls.frame}>
        <board.Board />
      </Framed>
    </ThemeProvider>
  );
  return controls.face === "fail" ? (
    <FailingFont>{themed}</FailingFont>
  ) : (
    themed
  );
}

function Framed({
  frame,
  children,
}: {
  readonly frame: GalleryFrameName | null;
  readonly children: ReactNode;
}) {
  const styles = useStyles();
  if (frame === null) {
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

/** The gallery. */
export function GalleryScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const styles = useStyles();
  const controls = readControls(params, BOARD_IDS);
  const board = GALLERY_BOARDS.find((each) => each.id === controls.board);
  const set = (values: GalleryValues) => {
    router.setParams(values);
  };
  return (
    <ScreenFrame title={board === undefined ? "Gallery" : board.title}>
      {board === undefined ? (
        <BoardList
          open={(id) => {
            set({ board: id });
          }}
        />
      ) : (
        <AppButton
          label="All boards"
          kind="secondary"
          onPress={() => {
            set({ board: undefined });
          }}
        />
      )}
      <Controls controls={controls} set={set} />
      <View style={styles.divider} />
      {board === undefined ? null : (
        <BoardView board={board} controls={controls} />
      )}
    </ScreenFrame>
  );
}

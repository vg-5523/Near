/**
 * The gallery's board for the first screen, before the location question:
 * the screen alone in a phone's screen, handed the insets of the mockup's
 * scene `before-location`, at the mockup's size and on the smallest phone,
 * each at the text scale in force and at twice the size, where the promise
 * and Continue stay at the foot and the words above them scroll when they do
 * not fit.
 *
 * While the board is open the browser offers `window.readParts()`, which
 * reads the first screen drawn, at the mockup's size and the scale in force,
 * so it is measured against the mockup's frame of the same scene. Continue
 * does nothing here.
 */

import { useEffect, type ReactNode } from "react";
import { View } from "react-native";
import { AppText } from "../../components/AppText";
import { IntroPage } from "../../components/IntroPage";
import { INTRO_PART } from "../../lib/introPage";
import type { PageInsets, RoomPageActions } from "../../lib/roomPage";
import {
  GALLERY_FRAMES,
  GALLERY_SPACE,
  type GalleryFrame,
} from "../../theme/parts/gallery";
import { themedStyles } from "../../theme/themedStyles";
import { ThemeProvider, useTheme } from "../../theme/ThemeProvider";
import { STILL_FEATURES, sceneInsets } from "../galleryScenes";
import { PhoneFrame } from "../PhoneFrame";
import { installPartReader } from "../readParts";
import { SCENE_FIXTURES } from "../scenes";

/** The scene the first screen is drawn from. */
const SCENE_NAME = "before-location";

/** The text scale of the board's larger samples: twice the size. */
const LARGE_SCALE = 2;

/** One sample: its label, its phone, and its text scale, `null` for the one in force. */
interface Sample {
  readonly label: string;
  readonly frame: GalleryFrame;
  readonly scale: number | null;
}

const SAMPLES: readonly Sample[] = [
  {
    label: "412 × 915, the scale in force (before-location)",
    frame: GALLERY_FRAMES["412x915"],
    scale: null,
  },
  {
    label: "412 × 915, text at twice its size",
    frame: GALLERY_FRAMES["412x915"],
    scale: LARGE_SCALE,
  },
  {
    label: "320 × 640, the scale in force",
    frame: GALLERY_FRAMES["320x640"],
    scale: null,
  },
  {
    label: "320 × 640, text at twice its size: the words above the foot scroll",
    frame: GALLERY_FRAMES["320x640"],
    scale: LARGE_SCALE,
  },
];

/** The scene's insets: its status bar's at the top, its own at the foot. */
const INSETS: PageInsets = (() => {
  const fixture = SCENE_FIXTURES.find((each) => each.name === SCENE_NAME);
  return fixture === undefined ? { top: 0, bottom: 0 } : sceneInsets(fixture);
})();

/** A press that does nothing on the board. */
function nothing() {
  // The board has no position keeper behind its first screen.
}

const ACTIONS: RoomPageActions = {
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

const useStyles = themedStyles(() => ({
  board: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-start",
    gap: GALLERY_SPACE.sectionGap,
  },
  sample: { gap: GALLERY_SPACE.labelGap },
}));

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

/** The board for the first screen, before the location question. */
export function IntroBoard() {
  const styles = useStyles();
  useEffect(() => installPartReader(), []);
  return (
    <View style={styles.board}>
      {SAMPLES.map(({ label, frame, scale }) => (
        <View key={label} style={styles.sample}>
          <AppText variant="caption">{label}</AppText>
          <PhoneFrame frame={frame}>
            <AtScale scale={scale}>
              <IntroPage
                intro={INTRO_PART}
                actions={ACTIONS}
                topInset={INSETS.top}
                bottomInset={INSETS.bottom}
              />
            </AtScale>
          </PhoneFrame>
        </View>
      ))}
    </View>
  );
}

/**
 * One of the mockup's scenes in the gallery: the room page drawn from the
 * scene's fixture through the page's own model, held or as the mockup has
 * it, in a phone's screen of the scene's frame or of the frame the controls
 * set, with the scene's own insets; or, in the device's frame, filling the
 * screen the gallery has, with the device's own bottom inset, as the page
 * will stand on that phone.
 *
 * The scene's clock stands at the fixture's present. The gallery holds what
 * the reader changes while the scene is open, the sheet open, the draft and
 * whether the card is closed, with who is picked and silenced, so a sheet
 * opens and closes, a card closes and a member is silenced as on the page; every other press does nothing, but the corner's long
 * press, which opens the debug screen. The
 * model is kept as the page keeps it, from the previous one through
 * `nextRoomPage`, so a part whose inputs did not change is the same object.
 * While the scene is open the browser offers `window.readParts()`.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BrickRoomPage } from "../components/brick/BrickRoomPage";
import { useOpenDebug } from "../hooks/useOpenDebug";
import { createWordHider } from "../lib/cussFilter";
import { CUSS_LIST } from "../lib/cussList";
import { closeCard } from "../lib/roomChange";
import { canOpenSettings } from "../lib/openSettings";
import { NO_LIFE } from "../lib/roomLife";
import {
  NO_SILENCE,
  nextRoomPage,
  type OpenSheet,
  type PageInsets,
  type RoomPageActions,
  type RoomPageResult,
} from "../lib/roomPage";
import { GALLERY_FRAMES } from "../theme/parts/gallery";
import { themedStyles } from "../theme/themedStyles";
import {
  DEVICE_FRAME,
  type GalleryFrameChoice,
  type SceneData,
} from "./galleryControls";
import {
  STILL_FEATURES,
  sceneHide,
  sceneInputs,
  sceneInsets,
  sceneStart,
  type GalleryScene,
} from "./galleryScenes";
import { PhoneFrame } from "./PhoneFrame";
import { installPartReader } from "./readParts";

/** Props of `ScenePage`. */
export interface ScenePageProps {
  readonly scene: GalleryScene;
  readonly data: SceneData;
  /** The frame the controls set; `null` for the scene's own. */
  readonly frame: GalleryFrameChoice | null;
}

const useStyles = themedStyles(() => ({ device: { flex: 1 } }));

/** A press that does nothing in the gallery. */
function nothing() {
  // The gallery has no server, storage or settings behind its pages.
}

/** A scene of the mockup, drawn as the room page. */
export function ScenePage({ scene, data, frame }: ScenePageProps) {
  const { fixture } = scene;
  const styles = useStyles();
  const [start] = useState(() => ({
    ...sceneStart(fixture, sceneHide(createWordHider(CUSS_LIST))),
    canOpenSettings,
  }));
  const [open, setOpen] = useState<OpenSheet | null>(start.open);
  const [draft, setDraft] = useState(start.draft);
  const [change, setChange] = useState(start.change);
  const [picked, setPicked] = useState<string | null>(null);
  const [silenced, setSilenced] = useState<ReadonlySet<string>>(new Set());
  const previous = useRef<RoomPageResult | null>(null);
  const openDebug = useOpenDebug();
  const deviceBottom = useSafeAreaInsets().bottom;
  useEffect(() => installPartReader(), []);
  const model = useMemo(() => {
    const result = nextRoomPage(previous.current, {
      ...sceneInputs(fixture, { ...start, open, draft, change }, data),
      silence: { ...NO_SILENCE, silenced, picked },
    });
    previous.current = result;
    return result.model;
  }, [fixture, start, open, draft, change, data, silenced, picked]);
  const actions = useMemo<RoomPageActions>(
    () => ({
      send: nothing,
      changeDraft: setDraft,
      openSheet: (sheet) => {
        setPicked(null);
        setOpen(sheet);
      },
      closeSheet: () => {
        setOpen(null);
      },
      askAnotherName: nothing,
      switchFilter: nothing,
      ...STILL_FEATURES,
      pickMember: (memberKey) => {
        setPicked(memberKey);
        setOpen("members");
      },
      silenceMember: (memberKey, isSilenced) => {
        setSilenced(
          (held) =>
            new Set(
              isSilenced
                ? [...held, memberKey]
                : [...held].filter((key) => key !== memberKey),
            ),
        );
      },
      goToNewest: nothing,
      closeCard: () => {
        setChange(closeCard);
      },
      noteView: nothing,
      tryAgain: nothing,
      openSettings: nothing,
      askLocationAgain: nothing,
      connectHere: nothing,
      goOn: nothing,
      openDebug,
    }),
    [openDebug],
  );
  const page = (insets: PageInsets) => (
    <View style={[styles.device, { paddingTop: insets.top }]}>
      <BrickRoomPage
        wiring={{
          model,
          actions,
          draft,
          pollsPanel: null,
          life: NO_LIFE,
          about: null,
        }}
        bottomInset={insets.bottom}
      />
    </View>
  );
  if (frame === DEVICE_FRAME) {
    // The root layout already keeps the screen under the status bar.
    return page({ top: 0, bottom: deviceBottom });
  }
  return (
    <PhoneFrame frame={GALLERY_FRAMES[frame ?? scene.frameName]}>
      {page(sceneInsets(fixture))}
    </PhoneFrame>
  );
}

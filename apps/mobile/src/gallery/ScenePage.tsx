/**
 * One of the mockup's scenes in the gallery: the room page drawn from the
 * scene's fixture through the page's own model, held or as the mockup has
 * it, in a phone's screen of the scene's frame or of the frame the controls
 * set, with the scene's own insets.
 *
 * The scene's clock stands at the fixture's present. The gallery holds what
 * the reader changes while the scene is open, the sheet open and the draft,
 * so a sheet opens and closes as on the page; every other press does
 * nothing, but the corner's long press, which opens the debug screen. While
 * the scene is open the browser offers `window.readParts()`.
 */

import { useEffect, useMemo, useState } from "react";
import { useOpenDebug } from "../hooks/useOpenDebug";
import { createWordHider } from "../lib/cussFilter";
import { CUSS_LIST } from "../lib/cussList";
import {
  roomPageModel,
  type OpenSheet,
  type RoomPageActions,
} from "../lib/roomPage";
import { RoomPage } from "../components/RoomPage";
import { GALLERY_FRAMES } from "../theme/parts/gallery";
import type { GalleryFrameName, SceneData } from "./galleryControls";
import {
  asTheMockupHasIt,
  sceneHide,
  sceneInputs,
  sceneInsets,
  type GalleryScene,
} from "./galleryScenes";
import { PhoneFrame } from "./PhoneFrame";
import { installPartReader } from "./readParts";

/** Props of `ScenePage`. */
export interface ScenePageProps {
  readonly scene: GalleryScene;
  readonly data: SceneData;
  /** The frame the controls set; `null` for the scene's own. */
  readonly frame: GalleryFrameName | null;
}

/** A press that does nothing in the gallery. */
function nothing() {
  // The gallery has no server, storage or settings behind its pages.
}

/** A scene of the mockup, drawn as the room page. */
export function ScenePage({ scene, data, frame }: ScenePageProps) {
  const { fixture } = scene;
  const [hide] = useState(() => sceneHide(createWordHider(CUSS_LIST)));
  const [open, setOpen] = useState<OpenSheet | null>(fixture.open);
  const [draft, setDraft] = useState(fixture.draft);
  const openDebug = useOpenDebug();
  useEffect(() => installPartReader(), []);
  const model = useMemo(() => {
    const held = roomPageModel(sceneInputs(fixture, { open, draft, hide }));
    return data === "mock" ? asTheMockupHasIt(held, fixture) : held;
  }, [fixture, open, draft, hide, data]);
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
      goToNewest: nothing,
      closeCard: nothing,
      tryAgain: nothing,
      openSettings: nothing,
      connectHere: nothing,
      goOn: nothing,
      openDebug,
    }),
    [openDebug],
  );
  return (
    <PhoneFrame frame={GALLERY_FRAMES[frame ?? scene.frameName]}>
      <RoomPage
        model={model}
        actions={actions}
        draft={draft}
        pollsPanel={null}
        insets={sceneInsets(fixture)}
      />
    </PhoneFrame>
  );
}

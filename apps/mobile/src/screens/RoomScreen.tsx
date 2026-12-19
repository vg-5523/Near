/**
 * The room screen: the app's one main page, in the phone's light or dark
 * appearance. It puts the room page's model and actions together with what
 * draws them, or draws the page of a reader who is paused.
 *
 * The room page stands only while the reader is known not to be paused, so a
 * pause takes it away with everything it holds, its position reports first.
 */

import { View } from "react-native";
import { BrickRoomPage } from "../components/brick/BrickRoomPage";
import { PausedPage } from "../components/brick/PausedPage";
import { useGround } from "../components/brick/useGround";
import { useFootInset } from "../hooks/useFootInset";
import { usePause } from "../hooks/usePause";
import { useRoomPage } from "../hooks/useRoomPage";
import { ThemeProvider } from "../theme/ThemeProvider";

/** The room page, wired. */
function Room({
  pause,
  bottomInset,
}: {
  readonly pause: () => void;
  readonly bottomInset: number;
}) {
  return (
    <BrickRoomPage wiring={useRoomPage(pause)} bottomInset={bottomInset} />
  );
}

/** The page's ground alone, while the device is asked whether the reader is paused. */
function Blank() {
  return <View style={{ flex: 1, backgroundColor: useGround().bar }} />;
}

/** The room screen. */
export function RoomScreen() {
  const { atMs, pause, goOn } = usePause();
  const foot = useFootInset();
  return (
    <ThemeProvider>
      {atMs === undefined ? (
        <Blank />
      ) : atMs === null ? (
        <Room pause={pause} bottomInset={foot} />
      ) : (
        <PausedPage atMs={atMs} goOn={goOn} bottomInset={foot} />
      )}
    </ThemeProvider>
  );
}

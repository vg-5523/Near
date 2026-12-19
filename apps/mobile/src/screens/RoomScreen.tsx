/**
 * The room screen: the app's one main page, in the phone's light or dark
 * appearance. It puts the room page's model and actions together with what
 * draws them.
 */

import { BrickRoomPage } from "../components/brick/BrickRoomPage";
import { useFootInset } from "../hooks/useFootInset";
import { useRoomPage } from "../hooks/useRoomPage";
import { ThemeProvider } from "../theme/ThemeProvider";

/** The room screen. */
export function RoomScreen() {
  const wiring = useRoomPage();
  const foot = useFootInset();
  return (
    <ThemeProvider>
      <BrickRoomPage wiring={wiring} bottomInset={foot} />
    </ThemeProvider>
  );
}

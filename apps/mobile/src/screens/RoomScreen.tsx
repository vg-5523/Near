/**
 * The room screen: the app's one main page, in the phone's light or dark
 * appearance. It puts the room page's model and actions together with what
 * draws them.
 */

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BrickRoomPage } from "../components/brick/BrickRoomPage";
import { useRoomPage } from "../hooks/useRoomPage";
import { ThemeProvider } from "../theme/ThemeProvider";

/** The room screen. */
export function RoomScreen() {
  const wiring = useRoomPage();
  const { bottom } = useSafeAreaInsets();
  return (
    <ThemeProvider>
      <BrickRoomPage wiring={wiring} bottomInset={bottom} />
    </ThemeProvider>
  );
}

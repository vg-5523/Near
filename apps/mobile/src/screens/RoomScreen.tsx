/**
 * The room screen: the room page, wired. `useRoomPage` gives the model, the
 * actions and the draft; this hands them to `RoomPage` with the polls panel's
 * body, made from the room's polls, the names seen and the page's one `hide`,
 * and with the page's insets: none at the top, since the root layout already
 * keeps every screen under the status bar, and the safe area's at the foot.
 */

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PollsPanel } from "../components/PollsSheet";
import { RoomPage } from "../components/RoomPage";
import { useRoomPage } from "../hooks/useRoomPage";

/** The room screen. */
export function RoomScreen() {
  const { model, actions, draft, pollsPanel } = useRoomPage();
  const bottom = useSafeAreaInsets().bottom;
  return (
    <RoomPage
      model={model}
      actions={actions}
      draft={draft}
      pollsPanel={
        pollsPanel === null ? null : (
          <PollsPanel
            polls={pollsPanel.polls}
            roomId={pollsPanel.roomId}
            seen={pollsPanel.seen}
            hide={pollsPanel.hide}
          />
        )
      }
      insets={{ top: 0, bottom }}
    />
  );
}

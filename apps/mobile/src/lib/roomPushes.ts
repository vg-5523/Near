/**
 * The pushed events the message log follows: each `room:state` and each
 * `message:delivered`, dispatched to the log the moment it arrives.
 *
 * A pushed room state is dispatched here, not left to the screen, whose state
 * reaches the log a render later. A message for the new room right behind its
 * room state is kept only because the room state reached the log first, and a
 * refusal right behind it then finds its line already carried.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import { roomAction, type MessageLogAction } from "./messageLog";
import type { SocketClient } from "./socketClient";

/** Dispatches every pushed room state delivered message and voice memo from `client` to the log, as each arrives. Returns the way to stop. */
export function followRoomPushes(
  client: Pick<SocketClient, "on">,
  dispatch: (action: MessageLogAction) => void,
): () => void {
  const stopRooms = client.on("room:state", (state) => {
    dispatch(roomAction(state));
  });
  const stopMessages = client.on("message:delivered", (message) => {
    dispatch({ type: "delivered", message });
  });
  const stopVoice = client.on("voice:delivered", (memo) => {
    dispatch({ type: "voice", memo });
  });
  return () => {
    stopRooms();
    stopMessages();
    stopVoice();
  };
}

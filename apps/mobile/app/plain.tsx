/**
 * The route `/plain`: the plain chat screen, kept as a fallback beside the
 * room page at `/`. The debug screen opens it.
 */

import { ChatScreen } from "../src/screens/ChatScreen";

/** The route `/plain`. */
export default function PlainRoute() {
  return <ChatScreen />;
}

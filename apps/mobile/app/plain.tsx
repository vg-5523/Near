/**
 * The route `/plain`: the plain chat screen, kept as a fallback beside the
 * room page at `/`. The debug screen opens it.
 */

// DIAG(web-session)
import { ConversationPageContext } from "../src/hooks/useConversationTrace";
import { ChatScreen } from "../src/screens/ChatScreen";

/** The route `/plain`. */
export default function PlainRoute() {
  return (
    // DIAG(web-session): names this page in the session record.
    <ConversationPageContext.Provider value="plain">
      <ChatScreen />
    </ConversationPageContext.Provider>
  );
}

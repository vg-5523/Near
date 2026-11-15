/**
 * DIAG(web-session): tells the session record (`sessionTrace.ts`) when a
 * page's conversation is emptied and how many lines it holds, for the debug
 * screen. It reads the log and changes nothing in it.
 *
 * The page is read from `ConversationPageContext`: the room page by default,
 * the plain page where its route provides it. The log starts empty when the
 * page opens, and is emptied when its room changes other than by a merge
 * (`messageLog.ts`). The room is told before the lines in one render, so a
 * fall of the lines that a change of room explains is not taken for one
 * nothing explains.
 *
 * Lifecycle: tells the record the page opened at mount and closed at
 * unmount; the record outlives it.
 */

import { createContext, useContext, useEffect, useRef } from "react";
import type { MessageLog } from "../lib/messageLog";
import type { ConversationPage, LogBefore } from "../lib/sessionTrace";
import { useAppServices } from "./appServices";

/** The page whose conversation is traced below it. */
export const ConversationPageContext = createContext<ConversationPage>("room");

/** Tells the session record of each emptying of `messageLog` and of its size. */
export function useConversationTrace(messageLog: MessageLog): void {
  const { sessionTrace } = useAppServices();
  const page = useContext(ConversationPageContext);
  const before = useRef<LogBefore>({
    roomId: messageLog.roomId,
    lines: messageLog.entries.length,
  });

  useEffect(() => {
    sessionTrace.pageOpened(page);
    return () => {
      sessionTrace.pageClosed(page);
    };
  }, [sessionTrace, page]);

  useEffect(() => {
    sessionTrace.roomChanged(page, before.current, {
      roomId: messageLog.roomId,
      mergedFrom: messageLog.mergedFrom,
    });
    before.current = {
      roomId: messageLog.roomId,
      lines: before.current.lines,
    };
  }, [sessionTrace, page, messageLog.roomId, messageLog.mergedFrom]);

  useEffect(() => {
    before.current = {
      roomId: before.current.roomId,
      lines: messageLog.entries.length,
    };
    sessionTrace.linesNow(page, messageLog.entries.length);
  }, [sessionTrace, page, messageLog.entries.length]);
}

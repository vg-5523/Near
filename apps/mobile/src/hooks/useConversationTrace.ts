/**
 * DIAG(web-session): tells the session record (`sessionTrace.ts`) when the
 * room page's conversation is emptied and how many lines it holds, for the
 * debug screen. It reads the log and changes nothing in it.
 *
 * The log starts empty when the room page opens, and is emptied when its room
 * changes other than by a merge (`messageLog.ts`).
 *
 * Lifecycle: tells the record the room page opened at mount and closed at
 * unmount; the record outlives it.
 */

import { useEffect, useRef } from "react";
import type { MessageLog } from "../lib/messageLog";
import type { LogBefore } from "../lib/sessionTrace";
import { useAppServices } from "./appServices";

/** Tells the session record of each emptying of `messageLog` and of its size. */
export function useConversationTrace(messageLog: MessageLog): void {
  const { sessionTrace } = useAppServices();
  const before = useRef<LogBefore>({
    roomId: messageLog.roomId,
    lines: messageLog.entries.length,
  });

  useEffect(() => {
    sessionTrace.roomPageOpened();
    return () => {
      sessionTrace.roomPageClosed();
    };
  }, [sessionTrace]);

  useEffect(() => {
    sessionTrace.roomChanged(before.current, {
      roomId: messageLog.roomId,
      mergedFrom: messageLog.mergedFrom,
    });
    before.current = {
      roomId: messageLog.roomId,
      lines: before.current.lines,
    };
  }, [sessionTrace, messageLog.roomId, messageLog.mergedFrom]);

  useEffect(() => {
    before.current = {
      roomId: before.current.roomId,
      lines: messageLog.entries.length,
    };
    sessionTrace.linesNow(messageLog.entries.length);
  }, [sessionTrace, messageLog.entries.length]);
}

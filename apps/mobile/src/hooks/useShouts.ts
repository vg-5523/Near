/**
 * The reader's shouts in the room the page holds
 * (`docs/specs/012-shout.md`): what the server lets them do, and the way to
 * shout. A shout is shown by the copy the server tells the whole room, the
 * reader among them, so nothing is drawn before it has gone out.
 *
 * The page calls it before the hook that sends the first report, as
 * `useFeatureState` asks.
 */

import { useCallback } from "react";
import type { RoomState, ShoutState } from "@proximity/shared/protocol";
import { SHOUTS_SOURCE, shoutFaultOf, type ShoutFault } from "../lib/shouts";
import { useAppServices } from "./appServices";
import { useFeatureState } from "./useFeatureState";

/** The reader's shouts, for the room the page holds. */
export function useShouts(roomState: RoomState | null): {
  /** What they may do; `null` with no room, before the server has said, or when it takes no shouts. */
  readonly state: ShoutState | null;
  /** Shouts `text`. Resolves to why it did not go out, `null` when it did. */
  readonly shout: (text: string) => Promise<ShoutFault | null>;
} {
  const { client } = useAppServices();
  const told = useFeatureState(roomState, SHOUTS_SOURCE);
  const roomId = roomState?.room?.id ?? null;
  const shout = useCallback(
    async (text: string) =>
      client === null || roomId === null
        ? "shout.roomChanged"
        : shoutFaultOf(await client.request("shout:send", { roomId, text })),
    [client, roomId],
  );
  return { state: told?.isOn === true ? told : null, shout };
}

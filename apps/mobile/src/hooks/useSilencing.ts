/**
 * Whom the reader has silenced, and their request to silence a member of their room, or to hear them
 * again (`docs/specs/010-silence-a-person.md`): one at a time, and whether
 * the last one failed. What changes is told by the room state the server
 * answers with, never guessed here.
 *
 * Lifecycle: no answer that comes after the page unmounts changes anything.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RoomState } from "@proximity/shared/protocol";
import { log as rootLog } from "../lib/log";
import { NO_SILENCE, type SilenceInputs } from "../lib/roomPage";
import { useAppServices } from "./appServices";
import { useSilenced } from "./useSilenced";

const log = rootLog.child({ module: "silencing" });

/** What the page holds of silencing with the member `picked`, and the way to silence one. */
export function useSilencing(
  roomState: RoomState | null,
  picked: string | null,
): {
  readonly inputs: SilenceInputs;
  readonly silence: (memberKey: string, isSilenced: boolean) => void;
} {
  const { client } = useAppServices();
  const roomId = roomState?.room?.id ?? null;
  const silenced = useSilenced(roomState);
  const [silencing, setSilencing] = useState(NO_SILENCE.silencing);
  const isOut = useRef(false);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const silence = useCallback(
    (memberKey: string, isSilenced: boolean) => {
      if (client === null || roomId === null || isOut.current) {
        return;
      }
      isOut.current = true;
      setSilencing({ memberKey, isAsking: true, isFailed: false });
      void client
        .request("member:silence", { roomId, memberKey, isSilenced })
        .then((outcome) => {
          isOut.current = false;
          const isDone = outcome.isDelivered && outcome.reply.ok;
          if (!isDone) {
            log.debug("silence not set", {
              code: outcome.isDelivered
                ? !outcome.reply.ok && outcome.reply.code
                : "notDelivered",
            });
          }
          if (isMounted.current) {
            setSilencing({ memberKey, isAsking: false, isFailed: !isDone });
          }
        });
    },
    [client, roomId],
  );

  const inputs = useMemo(
    () => ({ silenced, picked, silencing }),
    [silenced, picked, silencing],
  );
  return { inputs, silence };
}

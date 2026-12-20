/**
 * Reactions, waves, lighting up and the room's pulse, as the room page holds
 * them (specs 015 to 018).
 *
 * Delegates: the reactions to `useReactions`; what each state means to
 * `lib/waves.ts`, `lib/light.ts` and `lib/pulse.ts`.
 */

import type { LightState, RoomState } from "@proximity/shared/protocol";
import { useCallback, useEffect, useMemo, useState } from "react";
import { LIGHT_SOURCE, lightFaultOf, lightHeard } from "../lib/light";
import { PULSE_SOURCE } from "../lib/pulse";
import type { LifeNotice, LightPart, RoomLife } from "../lib/roomLife";
import { waveFaultOf, WAVES_SOURCE } from "../lib/waves";
import { useAppServices } from "./appServices";
import { useConnection } from "./useConnection";
import { useFeatureState } from "./useFeatureState";
import { useHasCome } from "./useHasCome";
import { useReactions } from "./useReactions";
import { useSilenced } from "./useSilenced";

type Tell = (notice: LifeNotice | null) => void;

/** Whether the reader may wave, and waving. */
function useWaves(roomState: RoomState | null, tell: Tell) {
  const { client } = useAppServices();
  const isConnected = useConnection()?.state === "connected";
  const told = useFeatureState(roomState, WAVES_SOURCE);
  const isRested = useHasCome(told?.nextAtMs ?? null);
  const roomId = roomState?.room?.id ?? null;
  const [isWaving, setIsWaving] = useState(false);
  const wave = useCallback(() => {
    if (client === null || roomId === null || !isConnected) {
      tell("wave.offline");
      return;
    }
    setIsWaving(true);
    tell(null);
    void client.request("wave:send", { roomId }).then((outcome) => {
      setIsWaving(false);
      tell(waveFaultOf(outcome));
    });
  }, [client, isConnected, roomId, tell]);
  const hasOthers = (roomState?.room?.members.length ?? 0) > 1;
  return { canWave: told !== null && isRested && hasOthers && !isWaving, wave };
}

/** The room's light, and asking for it and answering. */
function useLight(roomState: RoomState | null, tell: Tell) {
  const { client } = useAppServices();
  const isConnected = useConnection()?.state === "connected";
  const told = useFeatureState(roomState, LIGHT_SOURCE);
  const heard = lightHeard(told, useSilenced(roomState));
  const roomId = roomState?.room?.id ?? null;
  const lightId = heard?.light?.id ?? null;
  const [declined, setDeclined] = useState<string | null>(null);
  const isRested = useHasCome(heard?.nextAtMs ?? null);

  const askLight = useCallback(() => {
    if (client === null || roomId === null || !isConnected) {
      tell("light.offline");
      return;
    }
    tell(null);
    void client.request("light:ask", { roomId }).then((outcome) => {
      tell(lightFaultOf(outcome));
    });
  }, [client, isConnected, roomId, tell]);

  const isYours = heard?.light?.isYours === true;
  const isDeclined = lightId !== null && declined === lightId;
  // Going dark is done on the phone at once, and the server told as soon as it can be.
  useEffect(() => {
    const isToTell = isDeclined && isYours && isConnected;
    if (client !== null && roomId !== null && isToTell) {
      void client.request("light:answer", { roomId, lightId, isYes: false });
    }
  }, [client, isConnected, roomId, lightId, isDeclined, isYours]);

  const answerLight = useCallback(
    (isYes: boolean) => {
      setDeclined(isYes ? null : lightId);
      if (!isYes || isYours || lightId === null) {
        return;
      }
      if (client === null || roomId === null || !isConnected) {
        tell("light.offline");
        return;
      }
      tell(null);
      void client
        .request("light:answer", { roomId, lightId, isYes })
        .then((outcome) => {
          tell(lightFaultOf(outcome));
        });
    },
    [client, isConnected, roomId, lightId, isYours, tell],
  );

  const light = useMemo<LightPart | null>(
    () =>
      heard?.isOn !== true
        ? null
        : {
            now: heard.light,
            isDeclined,
            nextAtMs: isRested ? null : heard.nextAtMs,
            litMs: heard.litMs,
          },
    [heard, isDeclined, isRested],
  );
  return { told, light, askLight, answerLight };
}

/** What people do in the reader's room beside writing. `lightTold` is the room's light as the server told it, for the conversation's line of it. */
export function useRoomLife(roomState: RoomState | null): {
  readonly life: RoomLife;
  readonly lightTold: LightState | null;
} {
  const roomId = roomState?.room?.id ?? null;
  const you = roomState?.you ?? null;
  const [noted, setNoted] = useState<{
    readonly roomId: string | null;
    readonly notice: LifeNotice | null;
  }>({ roomId, notice: null });
  const tell = useCallback<Tell>(
    (notice) => {
      setNoted({ roomId, notice });
    },
    [roomId],
  );
  const { reactions, react } = useReactions(roomState, tell);
  const { canWave, wave } = useWaves(roomState, tell);
  const { told, light, askLight, answerLight } = useLight(roomState, tell);
  const pulse = useFeatureState(roomState, PULSE_SOURCE);
  // What went wrong in a room is not said in the next one.
  const notice = noted.roomId === roomId ? noted.notice : null;
  const life = useMemo<RoomLife>(
    () => ({
      you,
      reactions,
      pulse,
      canWave,
      light,
      notice,
      react,
      wave,
      askLight,
      answerLight,
      closeNotice: () => {
        tell(null);
      },
    }),
    [
      you,
      reactions,
      pulse,
      canWave,
      light,
      notice,
      react,
      wave,
      askLight,
      answerLight,
      tell,
    ],
  );
  return { life, lightTold: told };
}

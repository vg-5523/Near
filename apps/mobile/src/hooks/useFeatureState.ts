/**
 * A feature's state for the room the screen holds, for a feature that
 * follows rooms: the one wiring such a feature needs on the app.
 *
 * It wires a keeper (`featureStateKeeper.ts`) to the client and to the room
 * state the screen holds. The keeper follows the feature's event from this
 * hook's effect, so the chat screen calls this hook before the one that sends
 * the first report, or a state pushed right behind the first room state is
 * dropped (events pushed before `on` is called are). The room it notes is the
 * screen's, a render late; the keeper's rules allow for that. `source` must
 * be the same object on every render, a module-level constant, or the keeper
 * is rebuilt at every render. The rules are the keeper's and are tested
 * there; that this hook calls it correctly is held by no test.
 *
 * Lifecycle: the keeper and its subscriptions end when the screen unmounts or
 * the client changes.
 */

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { RoomState } from "@proximity/shared/protocol";
import {
  createFeatureStateKeeper,
  type FeatureStateKeeper,
  type FeatureStateSource,
} from "../lib/featureStateKeeper";
import { useAppServices } from "./appServices";

/** The feature's state for the room the screen holds. `null` with no room, no server, or none told. */
export function useFeatureState<S extends { readonly roomId: string }>(
  roomState: RoomState | null,
  source: FeatureStateSource<S>,
): S | null {
  const { client } = useAppServices();
  const [keeper, setKeeper] = useState<FeatureStateKeeper<S> | null>(null);
  const roomId = roomState?.room?.id ?? null;

  useEffect(() => {
    if (client === null) {
      return undefined;
    }
    const made = createFeatureStateKeeper<S>({
      follow: (keep) => source.follow(client, keep),
      ask: (askedRoomId) => source.ask(client, askedRoomId),
    });
    made.connectionChanged(client.snapshot().state);
    const stopConnection = client.subscribe(() => {
      made.connectionChanged(client.snapshot().state);
    });
    setKeeper(made);
    return () => {
      stopConnection();
      made.stop();
      setKeeper(null);
    };
  }, [client, source]);

  useEffect(() => {
    keeper?.roomHeld(roomId);
  }, [keeper, roomId]);

  const subscribe = useCallback(
    (listener: () => void) =>
      keeper === null ? () => undefined : keeper.subscribe(listener),
    [keeper],
  );
  return useSyncExternalStore(subscribe, () =>
    keeper === null ? null : keeper.stateFor(roomId),
  );
}

/**
 * The harness's own feature, added last to every test server: a request that
 * answers at once, for the client's barrier, and a disconnect hook that tells
 * waiting tests the server has finished with a user's disconnect.
 *
 * It runs last, so its disconnect hook runs after every real feature's.
 */

import { z } from "zod";
import { defineRequest, type UserId } from "@proximity/shared/protocol";
import { handle, type FeatureFactory } from "../feature.ts";

/** The harness's barrier request: answered at once, with nothing. */
export const harnessSettle = defineRequest({
  name: "harness:settle",
  payload: z.object({}),
  data: z.object({}),
  codes: [],
});

/** The harness's feature, and a way to wait for a user's disconnect to be handled. */
export function createHarnessFeature(): {
  readonly factory: FeatureFactory;
  /** Resolves the next time the server finishes handling this user's disconnect. */
  readonly nextDisconnect: (userId: UserId) => Promise<void>;
} {
  const waiting = new Map<UserId, (() => void)[]>();
  return {
    factory: () => ({
      name: "harness",
      requests: [handle(harnessSettle, () => ({ ok: true, data: {} }))],
      onUserDisconnected(_context, userId) {
        const resolvers = waiting.get(userId) ?? [];
        waiting.delete(userId);
        for (const resolve of resolvers) {
          resolve();
        }
      },
    }),
    nextDisconnect(userId) {
      return new Promise((resolve) => {
        const resolvers = waiting.get(userId) ?? [];
        resolvers.push(resolve);
        waiting.set(userId, resolvers);
      });
    },
  };
}

/**
 * Making a user id at random, from a source of random bytes handed in.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own;
 * `identity.ts` hands in the platform's `getRandomValues`.
 */

import { userIdSchema } from "@proximity/shared/protocol";
import { randomString, type FillRandom } from "./randomString";

/** How many characters a made user id has; each carries 6 random bits. */
export const USER_ID_LENGTH = 22;

/** A new random user id. */
export function makeUserId(fillRandom: FillRandom): string {
  return randomString(fillRandom, USER_ID_LENGTH);
}

/**
 * The stored user id when it is valid, otherwise a new one, with a flag saying
 * whether it is new and must be stored.
 */
export function storedOrNewUserId(
  stored: string | null,
  fillRandom: FillRandom,
): { readonly userId: string; readonly isNew: boolean } {
  if (stored !== null && userIdSchema.safeParse(stored).success) {
    return { userId: stored, isNew: false };
  }
  return { userId: makeUserId(fillRandom), isNew: true };
}

/** The stored user id, as `loadStoredUserId` finds it. */
export interface StoredUserId {
  readonly userId: string;
  readonly isNew: boolean;
  /** Whether a new id was written to storage; `true` for an id already stored. */
  readonly isStored: boolean;
}

/**
 * A loader of the stored user id that makes and stores a new one the first
 * time, with its storage and randomness handed in.
 *
 * Callers that ask while a load is in flight share it, so two callers on first
 * open get one id, not two. Once a load has finished, the next call reads
 * storage again.
 */
export function createStoredUserIdLoader(sources: {
  readonly read: () => Promise<string | null>;
  readonly write: (userId: string) => Promise<boolean>;
  readonly fillRandom: FillRandom;
}): () => Promise<StoredUserId> {
  let inFlight: Promise<StoredUserId> | null = null;

  async function load(): Promise<StoredUserId> {
    const { userId, isNew } = storedOrNewUserId(
      await sources.read(),
      sources.fillRandom,
    );
    const isStored = isNew ? await sources.write(userId) : true;
    return { userId, isNew, isStored };
  }

  return () => {
    inFlight ??= load().finally(() => {
      inFlight = null;
    });
    return inFlight;
  };
}

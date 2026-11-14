/**
 * Loading a value the app makes the first time and keeps on the device, such
 * as the user id and the nickname, with its storage handed in.
 *
 * It imports nothing from React Native or Expo. It is tested through its two
 * users: `createStoredUserIdLoader` in `pureLogic.test.ts` and
 * `createStoredNicknameLoader` in `nickname.test.ts`.
 *
 * Owns: each loader's load in flight.
 */

/** A stored value, as a loader finds it. */
export interface StoredValue {
  readonly value: string;
  readonly isNew: boolean;
  /** Whether a new value was written to storage; `true` for one already stored. */
  readonly isStored: boolean;
}

/**
 * A loader that reads the stored value, keeps it when `storedOrNew` accepts
 * it, and otherwise makes a new one and stores it.
 *
 * Callers that ask while a load is in flight share it, so two callers on first
 * open get one value, not two. Once a load has finished, the next call reads
 * storage again.
 */
export function createStoredValueLoader(sources: {
  readonly read: () => Promise<string | null>;
  readonly write: (value: string) => Promise<boolean>;
  /** The stored value when it is valid, otherwise a new one, with whether it is new. */
  readonly storedOrNew: (stored: string | null) => {
    readonly value: string;
    readonly isNew: boolean;
  };
}): () => Promise<StoredValue> {
  let inFlight: Promise<StoredValue> | null = null;

  async function load(): Promise<StoredValue> {
    const { value, isNew } = sources.storedOrNew(await sources.read());
    const isStored = isNew ? await sources.write(value) : true;
    return { value, isNew, isStored };
  }

  return () => {
    inFlight ??= load().finally(() => {
      inFlight = null;
    });
    return inFlight;
  };
}

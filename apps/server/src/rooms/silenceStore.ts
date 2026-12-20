/**
 * Whom each user has silenced for themselves
 * (`docs/specs/010-silence-a-person.md`).
 *
 * It is kept by member key, which a person keeps in every room while the
 * server runs, so a silence outlasts a new nickname, a change of room and a
 * pause. Nothing here is ever told to the person silenced.
 *
 * Owns: each user's silenced members, in the order they were silenced.
 */

/** The most people one user may silence: past it the server would keep, and send in every room state, a list without end. */
export const MAX_SILENCED = 200;

const NOBODY: readonly string[] = Object.freeze([]);

/** Each user's silenced members. */
export class SilenceStore {
  readonly #byUser = new Map<string, readonly string[]>();

  /** The member keys `userId` has silenced, the same array until that changes. */
  silencedBy(userId: string): readonly string[] {
    return this.#byUser.get(userId) ?? NOBODY;
  }

  /** Silences `memberKey` for `userId`. Returns `false`, and changes nothing, when they have silenced `MAX_SILENCED` others. */
  silence(userId: string, memberKey: string): boolean {
    const silenced = this.silencedBy(userId);
    if (silenced.includes(memberKey)) {
      return true;
    }
    if (silenced.length >= MAX_SILENCED) {
      return false;
    }
    this.#byUser.set(userId, Object.freeze([...silenced, memberKey]));
    return true;
  }

  /** Lets `userId` hear `memberKey` again. */
  hear(userId: string, memberKey: string): void {
    const left = this.silencedBy(userId).filter((key) => key !== memberKey);
    if (left.length === 0) {
      this.#byUser.delete(userId);
    } else {
      this.#byUser.set(userId, Object.freeze(left));
    }
  }
}

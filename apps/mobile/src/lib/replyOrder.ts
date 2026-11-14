/**
 * Whether a report's reply is still news when it arrives.
 *
 * Over long-polling a reply and a newer `room:state` can arrive in one
 * response, and the awaited reply is handled a moment after the event's
 * listener. A reply whose request went out before a `room:state` arrived is
 * older than that event, so it is ignored.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

/** Counts pushed room states, and tells a reply that is older than one of them. */
export interface ReplyOrder {
  /** Notes that a `room:state` arrived. */
  eventArrived(): void;
  /** Notes that a request is going out, and returns the ticket its reply is checked with. */
  requestSent(): number;
  /** Whether no `room:state` arrived since the request with this ticket went out. */
  isReplyCurrent(ticket: number): boolean;
}

/** A new order, with no event yet. */
export function createReplyOrder(): ReplyOrder {
  let events = 0;
  return {
    eventArrived() {
      events += 1;
    },
    requestSent: () => events,
    isReplyCurrent: (ticket) => ticket === events,
  };
}

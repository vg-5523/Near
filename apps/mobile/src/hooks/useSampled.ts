/** A value that moves on its own, such as where a sound is, for a component that draws it moving. */

import { useEffect, useState } from "react";

/** What `read` gives, read again every `everyMs` while the calling component is mounted. `read` must stay the same function. */
export function useSampled<T extends number | readonly number[]>(
  read: () => T,
  everyMs: number,
): T {
  const [value, setValue] = useState<T>(read);
  useEffect(() => {
    const timer = setInterval(() => {
      setValue(read());
    }, everyMs);
    return () => {
      clearInterval(timer);
    };
  }, [read, everyMs]);
  return value;
}

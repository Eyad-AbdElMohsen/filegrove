import { useCallback, useLayoutEffect, useRef } from 'react';

/** Returns the signal that ends together with the component. */
export function useUnmountSignal(): () => AbortSignal {
  const controller = useRef(new AbortController());

  // Work that waits is not part of React, so it has to be told. A layout effect
  // does that at once, before the app can go on with the next user.
  useLayoutEffect(() => {
    controller.current = new AbortController();

    return () => {
      controller.current.abort();
    };
  }, []);

  return useCallback(() => controller.current.signal, []);
}

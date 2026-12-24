import { useCallback, useEffect, useRef } from 'react';

/** Returns the signal that ends together with the component. */
export function useUnmountSignal(): () => AbortSignal {
  const controller = useRef(new AbortController());

  // Work that waits is not part of React, so it has to be told.
  useEffect(() => {
    controller.current = new AbortController();

    return () => {
      controller.current.abort();
    };
  }, []);

  return useCallback(() => controller.current.signal, []);
}

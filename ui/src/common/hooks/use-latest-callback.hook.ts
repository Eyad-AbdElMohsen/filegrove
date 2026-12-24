import { useCallback, useInsertionEffect, useRef } from 'react';

/**
 * Returns a function that never changes and calls the newest one. Apps often
 * pass a new function on every render, and that must not restart anything.
 */
export function useLatestCallback<Parameters extends unknown[], Result>(
  callback: (...parameters: Parameters) => Result,
): (...parameters: Parameters) => Result {
  const latestCallback = useRef(callback);

  useInsertionEffect(() => {
    latestCallback.current = callback;
  });

  return useCallback(
    (...parameters) => latestCallback.current(...parameters),
    [],
  );
}

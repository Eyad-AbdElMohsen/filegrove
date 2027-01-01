import type { ChangeListener } from '@filegrove/sdk';
import { useEffect } from 'react';
import { useConnection } from './use-connection.js';
import { useLatestCallback } from './use-latest-callback.js';

/** Calls the newest listener after every change, from any component. */
export function useChangeListener(listener: ChangeListener): void {
  const connection = useConnection();
  const callListener = useLatestCallback(listener);

  useEffect(
    () => connection.subscribe(callListener),
    [callListener, connection],
  );
}

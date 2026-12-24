import { useSyncExternalStore } from 'react';
import type { SharedTarget } from '../types/shared-target.type.js';
import { readSharedTarget } from '../utilities/read-shared-target.utility.js';

/** Follows what the address of the page asks for. */
export function useSharedTarget(): SharedTarget | null {
  const hash = useSyncExternalStore(
    subscribe,
    () => window.location.hash,
    // A server never gets this part of the address.
    () => '',
  );

  return readSharedTarget(hash);
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange);

  return () => {
    window.removeEventListener('hashchange', onChange);
  };
}

import type { SharedLink } from '@filegrove/sdk';
import { useSyncExternalStore } from 'react';
import { readSharedLink } from '../utils/read-shared-link.js';

/** Follows what the address of the page asks for. */
export function useSharedLink(): SharedLink | null {
  const hash = useSyncExternalStore(
    subscribe,
    () => window.location.hash,
    // A server never gets this part of the address.
    () => '',
  );

  return readSharedLink(hash);
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange);

  return () => {
    window.removeEventListener('hashchange', onChange);
  };
}

import { useState } from 'react';
import { useLatestCallback } from '../../common/hooks/use-latest-callback.hook.js';
import { useUnmountSignal } from '../../common/hooks/use-unmount-signal.hook.js';
import { createApiClient } from '../services/api-client.service.js';
import type { ApiClient } from '../types/api-client.type.js';

/** Creates one client for the life of the drive. Visitors have no token. */
export function useApiClient(
  apiUrl: string,
  getToken: (() => Promise<string>) | undefined,
): ApiClient {
  const getSignal = useUnmountSignal();
  const loadToken = useLatestCallback(async () => {
    if (!getToken) {
      throw new Error('There is no user');
    }

    const token = await getToken();
    // The app may have signed in someone else since the drive went away. A
    // change that still waits must not be sent as that user.
    getSignal().throwIfAborted();

    return token;
  });
  const [api] = useState(() => createApiClient(apiUrl, getToken && loadToken));

  return api;
}

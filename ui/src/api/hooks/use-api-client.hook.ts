import { useState } from 'react';
import { useLatestCallback } from '../../common/hooks/use-latest-callback.hook.js';
import { createApiClient } from '../services/api-client.service.js';
import type { ApiClient } from '../types/api-client.type.js';

/** Creates one client for the life of the drive. Visitors have no token. */
export function useApiClient(
  apiUrl: string,
  getToken: (() => Promise<string>) | undefined,
): ApiClient {
  const loadToken = useLatestCallback(() =>
    getToken ? getToken() : Promise.reject(new Error('There is no user')),
  );
  const [api] = useState(() => createApiClient(apiUrl, getToken && loadToken));

  return api;
}

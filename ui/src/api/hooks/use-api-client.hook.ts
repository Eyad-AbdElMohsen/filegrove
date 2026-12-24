import { useState } from 'react';
import { useLatestCallback } from '../../common/hooks/use-latest-callback.hook.js';
import { createApiClient } from '../services/api-client.service.js';
import type { ApiClient } from '../types/api-client.type.js';

/** Creates one client for the life of the drive. */
export function useApiClient(
  apiUrl: string,
  getToken: () => Promise<string>,
): ApiClient {
  const loadToken = useLatestCallback(getToken);
  const [api] = useState(() => createApiClient(apiUrl, loadToken));

  return api;
}

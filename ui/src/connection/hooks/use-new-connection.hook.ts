import { useEffect, useState } from 'react';
import { useLatestCallback } from '../../common/hooks/use-latest-callback.hook.js';
import { ConnectionService } from '../services/connection.service.js';
import type { ConnectionOptions } from '../types/connection-options.type.js';

/**
 * Creates a connection, and a new one each time someone else signs in or the app
 * uses another backend.
 */
export function useNewConnection({
  credentials,
  endpoint,
  headers,
}: ConnectionOptions): ConnectionService {
  // Apps often pass a new function on every render.
  const getHeaders = useLatestCallback(async () => (await headers?.()) ?? {});
  const create = (): ConnectionService =>
    new ConnectionService({ credentials, endpoint, headers: getHeaders });
  const [connection, setConnection] = useState(create);
  const replace = useLatestCallback(() => {
    setConnection(create());
  });

  if (!connection.leadsTo({ credentials, endpoint })) {
    setConnection(create());
  }

  useEffect(() => connection.hold(replace), [connection, replace]);

  return connection;
}

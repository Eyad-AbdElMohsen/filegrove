import { useEffect, useState } from 'react';
import { Connection } from '../services/connection.js';
import type { ConnectionOptions } from '../types.js';
import { useLatestCallback } from './use-latest-callback.js';

/**
 * Creates a connection, and a new one each time someone else signs in or the app
 * uses another backend.
 */
export function useNewConnection({
  credentials,
  endpoint,
  headers,
}: ConnectionOptions): Connection {
  // Apps often pass a new function on every render.
  const getHeaders = useLatestCallback(async () => (await headers?.()) ?? {});
  const create = (): Connection =>
    new Connection({ credentials, endpoint, headers: getHeaders });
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

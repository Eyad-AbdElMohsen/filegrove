import { use } from 'react';
import { ConnectionContext } from '../contexts/connection.context.js';
import type { ConnectionService } from '../services/connection.service.js';

export function useConnection(): ConnectionService {
  const connection = use(ConnectionContext);

  if (!connection) {
    throw new Error('Render this inside <FilegroveProvider>');
  }

  return connection;
}

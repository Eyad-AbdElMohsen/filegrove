import { createContext, use } from 'react';
import type { Connection } from '../services/connection.js';

export const ConnectionContext = createContext<Connection | null>(null);

export function useConnection(): Connection {
  const connection = use(ConnectionContext);

  if (!connection) {
    throw new Error('Render this inside <FilegroveProvider>');
  }

  return connection;
}

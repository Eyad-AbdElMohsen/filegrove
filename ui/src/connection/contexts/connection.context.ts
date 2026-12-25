import { createContext } from 'react';
import type { ConnectionService } from '../services/connection.service.js';

export const ConnectionContext = createContext<ConnectionService | null>(null);

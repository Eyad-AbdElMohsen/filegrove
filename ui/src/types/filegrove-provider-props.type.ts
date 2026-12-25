import type { ReactNode } from 'react';
import type { ConnectionOptions } from '../connection/types/connection-options.type.js';

export interface FilegroveProviderProps extends ConnectionOptions {
  children: ReactNode;
}

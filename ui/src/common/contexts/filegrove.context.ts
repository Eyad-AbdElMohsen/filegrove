import { createContext } from 'react';
import type { FilegroveContextValue } from '../types/filegrove-context.type.js';

export const FilegroveContext = createContext<FilegroveContextValue | null>(
  null,
);

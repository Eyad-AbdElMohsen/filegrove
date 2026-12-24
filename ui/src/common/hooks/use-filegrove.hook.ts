import { use } from 'react';
import { FilegroveContext } from '../contexts/filegrove.context.js';
import type { FilegroveContextValue } from '../types/filegrove-context.type.js';

export function useFilegrove(): FilegroveContextValue {
  const value = use(FilegroveContext);

  if (!value) {
    throw new Error('Render this inside FilegroveProvider');
  }

  return value;
}

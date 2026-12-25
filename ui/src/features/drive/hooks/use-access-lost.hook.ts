import { useState } from 'react';
import { isAccessLost } from '../../../common/utilities/is-access-lost.utility.js';

/**
 * Whether the user has been refused. That stays so until a request succeeds: a
 * lost connection after it must not bring the old data back.
 */
export function useAccessLost(error: Error | null): boolean {
  const [wasLost, setWasLost] = useState(false);
  const isLost = error !== null && (wasLost || isAccessLost(error));

  if (isLost !== wasLost) {
    setWasLost(isLost);
  }

  return isLost;
}

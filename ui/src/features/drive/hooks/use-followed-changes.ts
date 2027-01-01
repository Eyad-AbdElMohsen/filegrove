import { useState } from 'react';

export type FollowedChanges = {
  dismissError: () => void;

  /** Why the last change failed. */
  error: Error | null;
  followChange: (change: Promise<unknown>) => void;
};

/** The place can close before core answers, so the drive shows the failures. */
export function useFollowedChanges(): FollowedChanges {
  const [error, setError] = useState<Error | null>(null);

  function dismissError(): void {
    setError(null);
  }

  return {
    dismissError,
    error,
    followChange: (change) => {
      dismissError();
      change.catch(setError);
    },
  };
}

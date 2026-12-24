import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useRef } from 'react';
import { DRIVE_QUERY_KEYS } from '../constants/drive-query-keys.constant.js';

const PAUSE_MILLISECONDS = 1000;

/**
 * Returns a function that loads every list again. Many uploads can end shortly
 * after each other, so there is a pause before the lists load once more.
 */
export function useRefreshNodes(): () => void {
  const queryClient = useQueryClient();
  const isBusy = useRef(false);
  const isAskedAgain = useRef(false);

  // The upload queue keeps the function, so it must not change.
  return useCallback(() => {
    function refresh(): void {
      isBusy.current = true;
      void queryClient
        .invalidateQueries({ queryKey: DRIVE_QUERY_KEYS.nodes })
        .then(() => setTimeout(finish, PAUSE_MILLISECONDS));
    }

    function finish(): void {
      isBusy.current = false;

      if (isAskedAgain.current) {
        isAskedAgain.current = false;
        refresh();
      }
    }

    if (isBusy.current) {
      isAskedAgain.current = true;
    } else {
      refresh();
    }
  }, [queryClient]);
}

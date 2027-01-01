import type { InfiniteQueryObserverResult } from '@tanstack/react-query';
import type { ReactElement } from 'react';
import { ErrorState } from './error-state.js';
import { LoadingState } from './loading-state.js';

type ListStateProps = {
  /** False before the first page, and after the user has lost access. */
  hasItems: boolean;
  list: Pick<
    InfiniteQueryObserverResult,
    'error' | 'fetchNextPage' | 'isFetchNextPageError' | 'refetch'
  >;
};

/** Says that a list is loading or has failed. Shows nothing when it is fine. */
export function ListState({
  hasItems,
  list,
}: ListStateProps): ReactElement | null {
  function retry(): void {
    void (list.isFetchNextPageError ? list.fetchNextPage() : list.refetch());
  }

  if (list.error) {
    return <ErrorState error={list.error} onRetry={retry} />;
  }

  return hasItems ? null : <LoadingState />;
}

import { useInfiniteQuery } from '@tanstack/react-query';
import type { UseInfiniteQueryResult } from '@tanstack/react-query';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { shouldRetry } from '../../../api/utilities/should-retry.utility.js';
import type { SharedItemReader } from '../types/shared-item-reader.type.js';

/** Loads what is in a shared folder, page by page. */
export function useSharedFolder(
  folderId: string,
  reader: SharedItemReader,
): UseInfiniteQueryResult<Schemas['PublicNodeResponseDto'][]> {
  return useInfiniteQuery({
    queryKey: ['shared-folder', reader.visitId, folderId],
    queryFn: ({ pageParam, signal }) =>
      reader.listFolder(folderId, pageParam, signal),
    // Asks each time, so a link that has stopped shows nothing for long.
    staleTime: 0,
    retry: shouldRetry,
    initialPageParam: undefined as string | undefined,
    getNextPageParam: ({ nextCursor }) => nextCursor ?? undefined,
    select: ({ pages }) => pages.flatMap(({ items }) => items),
  });
}

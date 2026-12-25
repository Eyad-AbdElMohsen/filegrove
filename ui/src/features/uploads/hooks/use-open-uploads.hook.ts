import type { Page } from '@filegrove/sdk';
import { useInfiniteQuery } from '@tanstack/react-query';
import type { UseInfiniteQueryResult } from '@tanstack/react-query';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { useDrive } from '../../../connection/hooks/use-drive.hook.js';
import { OPEN_UPLOADS_KEY } from '../constants/open-uploads-key.constant.js';

/** Loads the uploads that core still waits for, from every device. */
export function useOpenUploads(): UseInfiniteQueryResult<
  Schemas['OpenUploadResponseDto'][]
> {
  const drive = useDrive();

  return useInfiniteQuery({
    queryKey: OPEN_UPLOADS_KEY,
    queryFn: async ({ pageParam, signal }) => {
      const query = new URLSearchParams(pageParam ? { cursor: pageParam } : {});
      const response = await drive.fetch(`/v1/uploads?${query.toString()}`, {
        signal,
      });

      return (await response.json()) as Page<Schemas['OpenUploadResponseDto']>;
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: ({ nextCursor }) => nextCursor ?? undefined,
    select: ({ pages }) => pages.flatMap(({ items }) => items),
  });
}

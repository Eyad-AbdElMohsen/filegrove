import { useInfiniteQuery } from '@tanstack/react-query';
import type { UseInfiniteQueryResult } from '@tanstack/react-query';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { getData } from '../../../api/utilities/get-data.utility.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { OPEN_UPLOADS_KEY } from '../constants/open-uploads-key.constant.js';

/** Loads the uploads that core still waits for, from every device. */
export function useOpenUploads(): UseInfiniteQueryResult<
  Schemas['OpenUploadResponseDto'][]
> {
  const { api } = useFilegrove();

  return useInfiniteQuery({
    queryKey: OPEN_UPLOADS_KEY,
    queryFn: async ({ pageParam, signal }) =>
      getData(
        await api.GET('/v1/uploads', {
          params: { query: { cursor: pageParam } },
          signal,
        }),
      ),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: ({ nextCursor }) => nextCursor ?? undefined,
    select: ({ pages }) => pages.flatMap(({ items }) => items),
  });
}

import type { OpenUpload } from '@filegrove/sdk';
import { useInfiniteQuery } from '@tanstack/react-query';
import type { UseInfiniteQueryResult } from '@tanstack/react-query';
import { useDrive } from '../../../connection/hooks/use-drive.hook.js';
import { OPEN_UPLOADS_KEY } from '../constants/open-uploads-key.constant.js';

/** Loads the uploads that core still waits for, from every device. */
export function useOpenUploads(): UseInfiniteQueryResult<OpenUpload[]> {
  const drive = useDrive();

  return useInfiniteQuery({
    queryKey: OPEN_UPLOADS_KEY,
    queryFn: ({ pageParam, signal }) =>
      drive.uploads.list({ cursor: pageParam, signal }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: ({ nextCursor }) => nextCursor ?? undefined,
    select: ({ pages }) => pages.flatMap(({ items }) => items),
  });
}

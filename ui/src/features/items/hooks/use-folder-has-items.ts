import { skipToken, useQuery } from '@tanstack/react-query';
import { useDrive } from '../../../shared/hooks/use-drive.js';
import { DRIVE_QUERY_KEYS } from '../constants.js';

/**
 * Whether something is inside a folder. Core does not count, so this asks for
 * one item of it. Without an id, it asks nothing.
 */
export function useFolderHasItems(folderId: string | undefined): boolean {
  const drive = useDrive();
  const { data } = useQuery({
    queryKey: DRIVE_QUERY_KEYS.folderHasItems(folderId ?? ''),
    queryFn:
      folderId === undefined
        ? skipToken
        : ({ signal }) =>
            drive.nodes.list({ parentId: folderId, limit: 1, signal }),
  });

  return (data?.items.length ?? 0) > 0;
}

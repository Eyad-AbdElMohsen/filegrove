import { useInfiniteQuery } from '@tanstack/react-query';
import type {
  InfiniteData,
  UseInfiniteQueryResult,
} from '@tanstack/react-query';
import type { ApiClient, Schemas } from '../../../api/types/api-client.type.js';
import { getData } from '../../../api/utilities/get-data.utility.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { DRIVE_QUERY_KEYS } from '../constants/drive-query-keys.constant.js';

/** Loads what is in a folder, or in the drive itself when it is null. */
export function useFolderNodes(
  folderId: string | null,
): UseInfiniteQueryResult<Schemas['NodeViewResponseDto'][]> {
  const { api } = useFilegrove();

  return useInfiniteQuery({
    queryKey: DRIVE_QUERY_KEYS.folderNodes(folderId),
    queryFn: ({ pageParam, signal }) =>
      loadPage(api, folderId, pageParam, signal),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: ({ nextCursor }) => nextCursor ?? undefined,
    select: joinPages,
  });
}

/** An item that is renamed while pages load can be on two of them. */
function joinPages({
  pages,
}: InfiniteData<
  Schemas['NodePageResponseDto']
>): Schemas['NodeViewResponseDto'][] {
  const nodes = pages.flatMap(({ items }) => items);

  return [...new Map(nodes.map((node) => [node.id, node])).values()];
}

async function loadPage(
  api: ApiClient,
  folderId: string | null,
  cursor: string | undefined,
  signal: AbortSignal,
): Promise<Schemas['NodePageResponseDto']> {
  if (folderId === null) {
    return getData(
      await api.GET('/v1/nodes', {
        params: { query: { section: 'myFiles', cursor } },
        signal,
      }),
    );
  }

  return getData(
    await api.GET('/v1/nodes/{nodeId}/children', {
      params: { path: { nodeId: folderId }, query: { cursor } },
      signal,
    }),
  );
}

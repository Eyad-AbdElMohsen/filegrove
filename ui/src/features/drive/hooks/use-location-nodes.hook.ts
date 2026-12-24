import { useInfiniteQuery } from '@tanstack/react-query';
import type {
  InfiniteData,
  UseInfiniteQueryResult,
} from '@tanstack/react-query';
import type { ApiClient, Schemas } from '../../../api/types/api-client.type.js';
import { getData } from '../../../api/utilities/get-data.utility.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import type { FilegroveLocation } from '../../../types/filegrove-location.type.js';
import { DRIVE_QUERY_KEYS } from '../constants/drive-query-keys.constant.js';
import type { NodeListRequest } from '../types/node-list-request.type.js';

/** Loads the items of a section or folder, or the results of a search. */
export function useLocationNodes(
  location: FilegroveLocation,
): UseInfiniteQueryResult<Schemas['NodeViewResponseDto'][]> {
  const { api } = useFilegrove();
  const { loadPage, queryKey } = createRequest(api, location);

  return useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam, signal }) => loadPage(pageParam, signal),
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

function createRequest(
  api: ApiClient,
  { folderId, search, section }: FilegroveLocation,
): NodeListRequest {
  if (search) {
    return {
      queryKey: DRIVE_QUERY_KEYS.foundNodes(search),
      loadPage: async (cursor, signal) =>
        getData(
          await api.GET('/v1/search', {
            params: { query: { name: search, cursor } },
            signal,
          }),
        ),
    };
  }

  if (folderId) {
    return {
      queryKey: DRIVE_QUERY_KEYS.folderNodes(folderId),
      loadPage: async (cursor, signal) => {
        const page = getData(
          await api.GET('/v1/nodes/{nodeId}/children', {
            params: { path: { nodeId: folderId }, query: { cursor } },
            signal,
          }),
        );

        // Core hides the folder from whoever has only its link, but here it is
        // open, and moving and grouping need it.
        return {
          ...page,
          items: page.items.map((node) => ({ ...node, parentId: folderId })),
        };
      },
    };
  }

  if (section === 'storage') {
    return {
      queryKey: DRIVE_QUERY_KEYS.sectionNodes(section),
      loadPage: async (cursor, signal) => {
        const { items, nextCursor } = getData(
          await api.GET('/v1/storage/files', {
            params: { query: { cursor } },
            signal,
          }),
        );

        return { items: items.map(({ file }) => file), nextCursor };
      },
    };
  }

  return {
    queryKey: DRIVE_QUERY_KEYS.sectionNodes(section),
    loadPage: async (cursor, signal) =>
      getData(
        await api.GET('/v1/nodes', {
          params: { query: { section, cursor } },
          signal,
        }),
      ),
  };
}

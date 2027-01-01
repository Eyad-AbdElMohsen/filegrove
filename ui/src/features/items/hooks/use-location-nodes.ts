import type { DriveClient, NodeView, Page, PageOptions } from '@filegrove/sdk';
import { useInfiniteQuery } from '@tanstack/react-query';
import type {
  InfiniteData,
  UseInfiniteQueryResult,
} from '@tanstack/react-query';
import { useDrive } from '../../../shared/hooks/use-drive.js';
import type { FilegroveLocation } from '../../../shared/types.js';
import { DRIVE_QUERY_KEYS } from '../constants.js';

/** How to load one list of items, page by page. */
export type NodeListRequest = {
  queryKey: readonly string[];
  loadPage: (options: PageOptions) => Promise<Page<NodeView>>;
};

/** Loads the items of a section or folder, or the results of a search. */
export function useLocationNodes(
  location: FilegroveLocation,
): UseInfiniteQueryResult<NodeView[]> {
  const drive = useDrive();
  const { loadPage, queryKey } = createRequest(drive, location);

  return useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam, signal }) => loadPage({ cursor: pageParam, signal }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: ({ nextCursor }) => nextCursor ?? undefined,
    select: joinPages,
  });
}

/** An item that is renamed while pages load can be on two of them. */
function joinPages({ pages }: InfiniteData<Page<NodeView>>): NodeView[] {
  const nodes = pages.flatMap(({ items }) => items);

  return [...new Map(nodes.map((node) => [node.id, node])).values()];
}

function createRequest(
  drive: DriveClient,
  { folderId, search, section }: FilegroveLocation,
): NodeListRequest {
  if (search) {
    return {
      queryKey: DRIVE_QUERY_KEYS.foundNodes(search),
      loadPage: (options) => drive.nodes.search(search, options),
    };
  }

  if (folderId) {
    return {
      queryKey: DRIVE_QUERY_KEYS.folderNodes(folderId),
      loadPage: async (options) => {
        const page = await drive.nodes.list({ ...options, parentId: folderId });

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
      loadPage: async (options) => {
        const { items, nextCursor } = await drive.storage.listFiles(options);

        return { items: items.map(({ file }) => file), nextCursor };
      },
    };
  }

  return {
    queryKey: DRIVE_QUERY_KEYS.sectionNodes(section),
    loadPage: (options) => drive.nodes.list({ ...options, section }),
  };
}

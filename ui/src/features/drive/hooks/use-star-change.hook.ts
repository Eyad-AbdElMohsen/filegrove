import type { NodeView, Page } from '@filegrove/sdk';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { InfiniteData, QueryClient } from '@tanstack/react-query';
import { useDrive } from '../../../connection/hooks/use-drive.hook.js';
import { DRIVE_QUERY_KEYS } from '../constants/drive-query-keys.constant.js';
import { STAR_CHANGE_KEY } from '../constants/star-change-key.constant.js';
import type { StarChange } from '../types/star-change.type.js';

/** Adds or removes a star. The screen shows it before core has answered. */
export function useStarChange(): (change: StarChange) => Promise<void> {
  const drive = useDrive();
  const queryClient = useQueryClient();

  const { mutateAsync } = useMutation({
    mutationKey: STAR_CHANGE_KEY,
    mutationFn: ({ isStarred, nodeId }: StarChange) =>
      isStarred ? drive.nodes.star(nodeId) : drive.nodes.unstar(nodeId),
    onMutate: async (change) => {
      // An answer that is under way does not know about the change yet.
      await queryClient.cancelQueries({ queryKey: DRIVE_QUERY_KEYS.nodeLists });
      showStar(queryClient, change);
    },
    onError: (_, { isStarred, nodeId }) => {
      showStar(queryClient, { isStarred: !isStarred, nodeId });
    },
  });

  return async (change) => {
    try {
      await mutateAsync(change);
    } finally {
      // Loading before the last change is saved would bring back an old star.
      if (queryClient.isMutating({ mutationKey: STAR_CHANGE_KEY }) === 0) {
        void queryClient.invalidateQueries({
          queryKey: DRIVE_QUERY_KEYS.nodes,
        });
      }
    }
  };
}

function showStar(
  queryClient: QueryClient,
  { isStarred, nodeId }: StarChange,
): void {
  queryClient.setQueriesData<InfiniteData<Page<NodeView>>>(
    {
      queryKey: DRIVE_QUERY_KEYS.nodeLists,
      // A write also removes the error of a list, and makes it look new. So
      // lists that failed or do not have the item stay as they are.
      predicate: ({ state }) => state.status === 'success',
    },
    (list) => {
      if (!list?.pages.some(({ items }) => hasNode(items, nodeId))) {
        return undefined;
      }

      return {
        ...list,
        pages: list.pages.map((page) => ({
          ...page,
          items: page.items.map((node) =>
            node.id === nodeId ? { ...node, isStarred } : node,
          ),
        })),
      };
    },
  );
}

function hasNode(nodes: NodeView[], nodeId: string): boolean {
  return nodes.some(({ id }) => id === nodeId);
}

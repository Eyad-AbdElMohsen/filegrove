import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { InfiniteData, QueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { DRIVE_QUERY_KEYS } from '../constants/drive-query-keys.constant.js';
import { STAR_CHANGE_KEY } from '../constants/star-change-key.constant.js';
import type { StarChange } from '../types/star-change.type.js';

/** Adds or removes a star. The screen shows it before core has answered. */
export function useStarChange(): {
  changeStar: (change: StarChange) => Promise<void>;
  dismissError: () => void;
  error: Error | null;
} {
  const { api } = useFilegrove();
  const queryClient = useQueryClient();
  const [error, setError] = useState<Error | null>(null);

  const { mutateAsync } = useMutation({
    mutationKey: STAR_CHANGE_KEY,
    mutationFn: async ({ isStarred, nodeId }: StarChange) => {
      const options = { params: { path: { nodeId } } };

      await (isStarred
        ? api.PUT('/v1/nodes/{nodeId}/star', options)
        : api.DELETE('/v1/nodes/{nodeId}/star', options));
    },
    onMutate: async (change) => {
      // An answer that is under way does not know about the change yet.
      await queryClient.cancelQueries({ queryKey: DRIVE_QUERY_KEYS.nodeLists });
      showStar(queryClient, change);
    },
    onError: (_, { isStarred, nodeId }) => {
      showStar(queryClient, { isStarred: !isStarred, nodeId });
    },
  });

  async function changeStar(change: StarChange): Promise<void> {
    setError(null);

    try {
      await mutateAsync(change);
    } catch (newError) {
      setError(newError as Error);
    }

    // Loading before the last change is saved would bring back an old star.
    if (queryClient.isMutating({ mutationKey: STAR_CHANGE_KEY }) === 0) {
      await queryClient.invalidateQueries({ queryKey: DRIVE_QUERY_KEYS.nodes });
    }
  }

  return {
    changeStar,
    dismissError: () => {
      setError(null);
    },
    error,
  };
}

function showStar(
  queryClient: QueryClient,
  { isStarred, nodeId }: StarChange,
): void {
  queryClient.setQueriesData<InfiniteData<Schemas['NodePageResponseDto']>>(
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

function hasNode(
  nodes: Schemas['NodeViewResponseDto'][],
  nodeId: string,
): boolean {
  return nodes.some(({ id }) => id === nodeId);
}

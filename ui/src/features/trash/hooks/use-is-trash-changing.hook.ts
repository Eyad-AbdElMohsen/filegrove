import { useIsMutating } from '@tanstack/react-query';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { TRASH_CHANGE_KEY } from '../constants/trash-change-key.constant.js';

/** True until the lists are new. Core would refuse the same change twice. */
export function useIsTrashChanging(
  nodes: Schemas['NodeViewResponseDto'][],
): boolean {
  const changeCount = useIsMutating({
    mutationKey: TRASH_CHANGE_KEY,
    predicate: ({ state }) => {
      const changingIds = new Set(state.variables as string[] | undefined);

      return nodes.some(({ id }) => changingIds.has(id));
    },
  });

  return changeCount > 0;
}

import { useIsMutating } from '@tanstack/react-query';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { STAR_CHANGE_KEY } from '../constants/star-change-key.constant.js';
import type { StarChange } from '../types/star-change.type.js';

/** True until core has answered. Two changes could arrive in the wrong order. */
export function useIsStarChanging(
  nodes: Schemas['NodeViewResponseDto'][],
): boolean {
  const changeCount = useIsMutating({
    mutationKey: STAR_CHANGE_KEY,
    predicate: ({ state }) =>
      nodes.some(
        ({ id }) => id === (state.variables as StarChange | undefined)?.nodeId,
      ),
  });

  return changeCount > 0;
}

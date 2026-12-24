import { useIsMutating } from '@tanstack/react-query';
import { STAR_CHANGE_KEY } from '../constants/star-change-key.constant.js';
import type { StarChange } from '../types/star-change.type.js';

/** True until core has answered. Two changes could arrive in the wrong order. */
export function useIsStarChanging(nodeId: string): boolean {
  const changeCount = useIsMutating({
    mutationKey: STAR_CHANGE_KEY,
    predicate: ({ state }) =>
      (state.variables as StarChange | undefined)?.nodeId === nodeId,
  });

  return changeCount > 0;
}

import type { NodeView } from '@filegrove/sdk';
import { useSession } from '../../../shared/hooks/use-session.js';
import type { NodeAction } from '../../../shared/types.js';
import { getNodeActions } from '../../items/index.js';
import { useIsStarChanging } from '../../star/index.js';
import { useIsTrashChanging } from '../../trash/index.js';

export type AllowedAction = {
  action: NodeAction;

  /** It has to wait for a change that is still running. */
  isDisabled: boolean;
};

/** What the user can do with these items now, in the order of the menu. */
export function useAllowedActions(nodes: NodeView[]): AllowedAction[] {
  const { data: session } = useSession();
  const isStarChanging = useIsStarChanging(nodes);
  const isTrashChanging = useIsTrashChanging(nodes);

  if (nodes.length === 0) {
    return [];
  }

  return (
    getNodeActions(nodes)
      // Without a search there is nobody to offer an item to.
      .filter((action) => action !== 'offer' || session?.canSearchUsers)
      .map((action) => ({
        action,
        isDisabled:
          isTrashChanging ||
          (isStarChanging && (action === 'star' || action === 'unstar')),
      }))
  );
}

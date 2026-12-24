import type { Schemas } from '../../../api/types/api-client.type.js';
import type { NodeAction } from '../types/node-action.type.js';

/**
 * The actions to show for an item, in the order of the menu. This is the only
 * place that compares roles. It leaves out what core would always refuse.
 */
export function getNodeActions({
  isInTrash,
  isStarred,
  ownRole,
  role,
  type,
}: Schemas['NodeViewResponseDto']): NodeAction[] {
  const actions: NodeAction[] = [];

  if (type === 'folder' && (!isInTrash || role === 'owner')) {
    actions.push('open');
  }

  // A star needs a role of your own, but you can always take it away.
  if (!isInTrash && (isStarred || ownRole !== null)) {
    actions.push(isStarred ? 'unstar' : 'star');
  }

  return actions;
}

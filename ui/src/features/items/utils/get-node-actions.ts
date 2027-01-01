import type { NodeView } from '@filegrove/sdk';
import type { NodeAction } from '../../../shared/types.js';
import { MAX_ITEMS_PER_CHANGE } from '../constants.js';

export type NodeActionRule = {
  action: NodeAction;
  isForMany: boolean;

  /** Must be true for each of the items. */
  isAllowed: (node: NodeView, nodes: NodeView[]) => boolean;
};

const canShare: NodeActionRule['isAllowed'] = ({ isInTrash, ownRole }) =>
  !isInTrash && (ownRole === 'owner' || ownRole === 'editor');

/** Items cannot leave their drive, so two drives have no place in common. */
const canMoveTogether: NodeActionRule['isAllowed'] = (
  { canMove, isInOwnDrive },
  [firstNode],
) => canMove && isInOwnDrive === firstNode?.isInOwnDrive;

/** In the order of the menu. They leave out what core would always refuse. */
const RULES: NodeActionRule[] = [
  {
    action: 'open',
    isForMany: false,
    isAllowed: ({ isInTrash, role, type }) =>
      !isInTrash || (type === 'folder' && role === 'owner'),
  },
  {
    action: 'details',
    isForMany: false,
    isAllowed: ({ isInTrash }) => !isInTrash,
  },
  {
    action: 'download',
    isForMany: true,
    isAllowed: ({ isInTrash }) => !isInTrash,
  },
  {
    // Whoever has only the link cannot share.
    action: 'share',
    isForMany: false,
    isAllowed: canShare,
  },
  {
    // A link that opens nothing yet has to be opened first.
    action: 'copyLink',
    isForMany: false,
    isAllowed: canShare,
  },
  {
    // The next owner has to agree.
    action: 'offer',
    isForMany: false,
    isAllowed: ({ isInTrash, role }) => !isInTrash && role === 'owner',
  },
  {
    // Whoever has only the link cannot star.
    action: 'star',
    isForMany: false,
    isAllowed: ({ isInTrash, isStarred, ownRole }) =>
      !isInTrash && !isStarred && ownRole !== null,
  },
  {
    action: 'unstar',
    isForMany: false,
    isAllowed: ({ isInTrash, isStarred }) => !isInTrash && isStarred,
  },
  {
    action: 'rename',
    isForMany: false,
    isAllowed: ({ isInTrash, role }) => !isInTrash && role !== 'viewer',
  },
  {
    action: 'replace',
    isForMany: false,
    isAllowed: ({ isInTrash, role, type }) =>
      type === 'file' && !isInTrash && role !== 'viewer',
  },
  {
    action: 'move',
    isForMany: true,
    isAllowed: canMoveTogether,
  },
  {
    action: 'cut',
    isForMany: true,
    isAllowed: canMoveTogether,
  },
  {
    // The new folder goes where the items are, so that must be one known place.
    action: 'group',
    isForMany: true,
    isAllowed: ({ canMove, isInOwnDrive, parentId }, [firstNode]) =>
      canMove &&
      (isInOwnDrive || parentId !== null) &&
      parentId === firstNode?.parentId,
  },
  {
    action: 'trash',
    isForMany: true,
    isAllowed: ({ isInTrash, role }) => !isInTrash && role === 'owner',
  },
  {
    action: 'restore',
    isForMany: true,
    isAllowed: ({ isInTrash, role }) => isInTrash && role === 'owner',
  },
  {
    action: 'delete',
    isForMany: true,
    isAllowed: ({ isInTrash, role }) => isInTrash && role === 'owner',
  },
  {
    // The owner of a drive can send items of others back to them.
    action: 'remove',
    isForMany: true,
    isAllowed: ({ isInOwnDrive, isInTrash, role }) =>
      isInOwnDrive && !isInTrash && role !== 'owner',
  },
  {
    // Only core knows whether the access comes from a folder above.
    action: 'leave',
    isForMany: false,
    isAllowed: ({ isInOwnDrive, isInTrash, ownRole }) =>
      !isInOwnDrive && !isInTrash && ownRole !== null && ownRole !== 'owner',
  },
];

/**
 * The actions to show for one or more items. This is the only place that
 * compares the roles of items.
 */
export function getNodeActions(nodes: NodeView[]): NodeAction[] {
  if (nodes.length > MAX_ITEMS_PER_CHANGE) {
    return [];
  }

  return RULES.filter(
    ({ isAllowed, isForMany }) =>
      (isForMany || nodes.length === 1) &&
      nodes.every((node) => isAllowed(node, nodes)),
  ).map(({ action }) => action);
}

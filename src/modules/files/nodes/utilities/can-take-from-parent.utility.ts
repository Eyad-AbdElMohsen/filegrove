import type { Node } from '../../data/entities/node.entity.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { includesRole } from '../../permissions/utilities/includes-role.utility.js';

/**
 * Owners may take their own items out of any folder. Others need to be an
 * editor of the folder, and only the drive owner can organize a drive root.
 */
export function canTakeFromParent(
  { ownerId, treeOwnerId, parentId }: Node,
  userId: string,
  parentRole: NodeRole | undefined,
): boolean {
  if (ownerId === userId) {
    return true;
  }

  if (parentId === null) {
    return treeOwnerId === userId;
  }

  return parentRole !== undefined && includesRole(parentRole, NodeRole.Editor);
}

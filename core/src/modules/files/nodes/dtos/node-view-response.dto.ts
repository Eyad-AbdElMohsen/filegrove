import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import type { NodeView } from '../types/node-view.type.js';
import { NodeResponseDto } from './node-response.dto.js';

/** An item as you see it, with everything a menu needs to know. */
export class NodeViewResponseDto extends NodeResponseDto {
  /** The owner's id in your app. */
  ownerId: string;

  ownerName: string;

  /** What you may do, link access included. */
  role: NodeRole;

  /** Your role without link access. Null when you have only the link. */
  ownRole: NodeRole | null;

  isStarred: boolean;

  /** False when the item is in the drive of someone else. */
  isInOwnDrive: boolean;

  /** True when you may move it out of its folder. */
  canMove: boolean;

  /** True when the item or a folder above it is in trash. */
  isInTrash: boolean;

  static fromView({
    node,
    owner,
    role,
    ownRole,
    isStarred,
    isInOwnDrive,
    canMove,
    isInTrash,
  }: NodeView): NodeViewResponseDto {
    return Object.assign(NodeResponseDto.fromNode(node), {
      ownerId: owner.externalId,
      ownerName: owner.name,
      role,
      ownRole,
      isStarred,
      isInOwnDrive,
      canMove,
      isInTrash,
    });
  }
}

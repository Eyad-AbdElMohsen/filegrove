import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import type { Node } from '../../data/entities/node.entity.js';
import { NodeRolesService } from '../../permissions/services/node-roles.service.js';
import { createInsufficientRoleException } from '../../permissions/utilities/create-insufficient-role-exception.utility.js';
import { canTakeFromParent } from '../utilities/can-take-from-parent.utility.js';

/** Checks what a move needs beyond the editor role on each node. */
@Injectable()
export class MovePermissionsService {
  constructor(private readonly nodeRolesService: NodeRolesService) {}

  async assertCanMove(
    manager: EntityManager,
    userId: string,
    nodes: Node[],
    destination: Node | null,
  ): Promise<void> {
    // Only the drive owner can organize the root of a drive.
    if (
      !destination &&
      nodes.some(({ treeOwnerId }) => treeOwnerId !== userId)
    ) {
      throw createInsufficientRoleException();
    }

    const parentIds = nodes
      .filter(({ ownerId }) => ownerId !== userId)
      .flatMap(({ parentId }) => parentId ?? []);
    const parentRoles = await this.nodeRolesService.find(manager, userId, [
      ...new Set(parentIds),
    ]);

    const canTakeAll = nodes.every((node) =>
      canTakeFromParent(
        node,
        userId,
        parentRoles.get(node.parentId ?? '')?.role,
      ),
    );

    if (!canTakeAll) {
      throw createInsufficientRoleException();
    }
  }
}

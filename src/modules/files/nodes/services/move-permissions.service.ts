import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import type { Node } from '../../data/entities/node.entity.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import { createInsufficientRoleException } from '../../permissions/utilities/create-insufficient-role-exception.utility.js';

/** Checks what a move needs beyond the editor role on each node. */
@Injectable()
export class MovePermissionsService {
  constructor(private readonly nodeAccessService: NodeAccessService) {}

  async assertCanMove(
    manager: EntityManager,
    userId: string,
    nodes: Node[],
    destination: Node | null,
  ): Promise<void> {
    if (!destination && !this.areInOwnDrive(nodes, userId)) {
      throw createInsufficientRoleException();
    }

    // Owners may take their own items out of any folder.
    const othersNodes = nodes.filter(({ ownerId }) => ownerId !== userId);

    if (!(await this.canTakeFromParents(manager, userId, othersNodes))) {
      throw createInsufficientRoleException();
    }
  }

  private async canTakeFromParents(
    manager: EntityManager,
    userId: string,
    nodes: Node[],
  ): Promise<boolean> {
    const rootNodes = nodes.filter(({ parentId }) => parentId === null);
    const parentIds = nodes.flatMap(({ parentId }) => parentId ?? []);

    return (
      this.areInOwnDrive(rootNodes, userId) &&
      (await this.nodeAccessService.hasRoleOnAll(
        manager,
        userId,
        [...new Set(parentIds)],
        NodeRole.Editor,
      ))
    );
  }

  /** Only the drive owner can organize the root of a drive. */
  private areInOwnDrive(nodes: Node[], userId: string): boolean {
    return nodes.every(({ treeOwnerId }) => treeOwnerId === userId);
  }
}

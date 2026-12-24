import { HttpStatus, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import { AuditAction } from '../../audit/enums/audit-action.enum.js';
import { AuditService } from '../../audit/services/audit.service.js';
import type { Node } from '../../data/entities/node.entity.js';
import { DriveLocksService } from '../../data/services/drive-locks.service.js';
import { PlaceNodesService } from '../../data/services/place-nodes.service.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { NodeAccessQuery } from '../../permissions/queries/node-access.query.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import { createInsufficientRoleException } from '../../permissions/utilities/create-insufficient-role-exception.utility.js';
import { SubtreeSizeQuery } from '../queries/subtree-size.query.js';
import type { RemovalPreview } from '../types/removal-preview.type.js';

/**
 * Lets drive owners take out items that others own. The items go, with
 * everything inside them, to the drive root of their owners.
 */
@Injectable()
export class RemoveNodesService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly driveLocksService: DriveLocksService,
    private readonly nodeAccessService: NodeAccessService,
    private readonly nodeAccessQuery: NodeAccessQuery,
    private readonly subtreeSizeQuery: SubtreeSizeQuery,
    private readonly placeNodesService: PlaceNodesService,
    private readonly auditService: AuditService,
  ) {}

  /** Tells what a removal would affect, and changes nothing. */
  preview(userId: string, nodeIds: string[]): Promise<RemovalPreview> {
    return this.dataSource.transaction('REPEATABLE READ', async (manager) => {
      await this.requireRemovableNodes(manager, userId, nodeIds);

      return {
        itemCount: await this.subtreeSizeQuery.execute(manager, nodeIds),
        affectedUserCount:
          await this.nodeAccessQuery.countUsersWithoutOwnAccess(
            manager,
            nodeIds,
          ),
      };
    });
  }

  remove(userId: string, nodeIds: string[]): Promise<void> {
    return this.dataSource.transaction(async (manager) => {
      await this.driveLocksService.lockForNodesAndOwners(manager, nodeIds);

      const nodes = await this.requireRemovableNodes(manager, userId, nodeIds);

      await this.placeNodesService.returnToOwners(manager, nodes);
      await this.auditService.record(manager, {
        action: AuditAction.NodesRemoved,
        actorId: userId,
        nodeIds,
      });
    });
  }

  private async requireRemovableNodes(
    manager: EntityManager,
    userId: string,
    nodeIds: string[],
  ): Promise<Node[]> {
    const nodes = await this.nodeAccessService.requireNodes(
      manager,
      userId,
      nodeIds,
      NodeRole.Editor,
    );

    if (nodes.some(({ treeOwnerId }) => treeOwnerId !== userId)) {
      throw createInsufficientRoleException();
    }

    if (nodes.some(({ ownerId }) => ownerId === userId)) {
      throw new AppException(
        HttpStatus.CONFLICT,
        ErrorCode.OwnItem,
        'Your own items cannot be removed. Move them to trash instead.',
      );
    }

    return nodes;
  }
}

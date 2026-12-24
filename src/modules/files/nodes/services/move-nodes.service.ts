import { HttpStatus, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import { AuditAction } from '../../audit/enums/audit-action.enum.js';
import { AuditService } from '../../audit/services/audit.service.js';
import type { Node } from '../../data/entities/node.entity.js';
import { DriveLocksService } from '../../data/services/drive-locks.service.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import type { MoveNodesDto } from '../dtos/move-nodes.dto.js';
import { MovePermissionsService } from './move-permissions.service.js';
import { PlaceNodesService } from '../../data/services/place-nodes.service.js';

@Injectable()
export class MoveNodesService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly driveLocksService: DriveLocksService,
    private readonly nodeAccessService: NodeAccessService,
    private readonly movePermissionsService: MovePermissionsService,
    private readonly placeNodesService: PlaceNodesService,
    private readonly auditService: AuditService,
  ) {}

  /** Moves every node or none, and returns them as they are afterwards. */
  move(userId: string, input: MoveNodesDto): Promise<Node[]> {
    return this.dataSource.transaction(async (manager) => {
      await this.driveLocksService.lockForNodes(manager, input.nodeIds);

      return this.moveInTransaction(manager, userId, input);
    });
  }

  /** The caller must hold the lock of the drive the nodes live in. */
  async moveInTransaction(
    manager: EntityManager,
    userId: string,
    { nodeIds, destinationId }: MoveNodesDto,
  ): Promise<Node[]> {
    const nodes = await this.nodeAccessService.requireNodes(
      manager,
      userId,
      nodeIds,
      NodeRole.Editor,
    );
    const destination = destinationId
      ? await this.nodeAccessService.requireFolder(
          manager,
          userId,
          destinationId,
          NodeRole.Editor,
        )
      : null;

    this.assertOneDrive(destination ? [...nodes, destination] : nodes);

    await this.movePermissionsService.assertCanMove(
      manager,
      userId,
      nodes,
      destination,
    );

    // Nodes that are already there keep their names.
    const movingNodes = nodes.filter(
      ({ parentId }) => parentId !== destinationId,
    );

    if (movingNodes.length === 0) {
      return nodes;
    }

    if (destination) {
      await this.placeNodesService.moveIntoFolder(
        manager,
        movingNodes,
        destination,
      );
    } else {
      await this.placeNodesService.moveToRoot(manager, movingNodes);
    }

    await this.auditService.record(manager, {
      action: AuditAction.NodesMoved,
      actorId: userId,
      nodeIds: movingNodes.map(({ id }) => id),
      metadata: { destinationId },
    });

    // A viewer role is enough, because the new folder may give a lower role.
    return this.nodeAccessService.requireNodes(
      manager,
      userId,
      nodeIds,
      NodeRole.Viewer,
    );
  }

  private assertOneDrive(nodes: Node[]): void {
    const treeOwnerIds = new Set(nodes.map(({ treeOwnerId }) => treeOwnerId));

    if (treeOwnerIds.size > 1) {
      throw new AppException(
        HttpStatus.CONFLICT,
        ErrorCode.DifferentDrives,
        "Items cannot move to another user's drive.",
      );
    }
  }
}

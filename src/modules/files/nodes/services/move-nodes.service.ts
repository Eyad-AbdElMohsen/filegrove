import { HttpStatus, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import { AuditAction } from '../../audit/enums/audit-action.enum.js';
import { AuditService } from '../../audit/services/audit.service.js';
import type { Node } from '../../data/entities/node.entity.js';
import { LockDriveQuery } from '../../data/queries/lock-drive.query.js';
import { NodeAncestorIdsQuery } from '../../data/queries/node-ancestor-ids.query.js';
import { PlaceNodesQuery } from '../../data/queries/place-nodes.query.js';
import { UpdateSubtreeDepthsQuery } from '../../data/queries/update-subtree-depths.query.js';
import type { MoveNodesDto } from '../dtos/move-nodes.dto.js';
import { NodeLookupService } from './node-lookup.service.js';
import { NodeNamesService } from './node-names.service.js';

@Injectable()
export class MoveNodesService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly lockDriveQuery: LockDriveQuery,
    private readonly nodeAncestorIdsQuery: NodeAncestorIdsQuery,
    private readonly placeNodesQuery: PlaceNodesQuery,
    private readonly updateSubtreeDepthsQuery: UpdateSubtreeDepthsQuery,
    private readonly nodeLookupService: NodeLookupService,
    private readonly nodeNamesService: NodeNamesService,
    private readonly auditService: AuditService,
  ) {}

  /** Moves every node or none, and returns them as they are afterwards. */
  move(userId: string, input: MoveNodesDto): Promise<Node[]> {
    const { nodeIds, destinationId } = input;

    return this.dataSource.transaction(async (manager) => {
      await this.lockDriveQuery.execute(manager, userId);

      const nodes = await this.nodeLookupService.getNodes(
        manager,
        userId,
        nodeIds,
      );
      const destination = destinationId
        ? await this.nodeLookupService.getFolder(manager, userId, destinationId)
        : null;
      // Nodes that are already there keep their names.
      const movingNodes = nodes.filter(
        ({ parentId }) => parentId !== destinationId,
      );

      if (movingNodes.length === 0) {
        return nodes;
      }

      await this.assertNotInsideMovedNode(manager, destination, movingNodes);
      await this.place(manager, userId, destination, movingNodes);
      await this.auditService.record(manager, {
        action: AuditAction.NodesMoved,
        actorId: userId,
        nodeIds: movingNodes.map(({ id }) => id),
        metadata: { destinationId },
      });

      return this.nodeLookupService.getNodes(manager, userId, nodeIds);
    });
  }

  private async assertNotInsideMovedNode(
    manager: EntityManager,
    destination: Node | null,
    movingNodes: Node[],
  ): Promise<void> {
    if (!destination) {
      return;
    }

    const destinationPath = new Set(
      await this.nodeAncestorIdsQuery.execute(manager, destination.id),
    );

    if (movingNodes.some(({ id }) => destinationPath.has(id))) {
      throw new AppException(
        HttpStatus.CONFLICT,
        ErrorCode.MoveIntoItself,
        'A folder cannot move into itself or a folder inside it.',
      );
    }
  }

  private async place(
    manager: EntityManager,
    userId: string,
    destination: Node | null,
    movingNodes: Node[],
  ): Promise<void> {
    const parentId = destination?.id ?? null;
    const names = await this.nodeNamesService.findAvailableNames(
      manager,
      { treeOwnerId: userId, parentId },
      movingNodes,
    );
    const placements = movingNodes.map(({ id, name }, index) => ({
      id,
      name: names[index] ?? name,
    }));

    await this.placeNodesQuery.execute(manager, parentId, placements);

    const fits = await this.updateSubtreeDepthsQuery.execute(
      manager,
      movingNodes.map(({ id }) => id),
      (destination?.depth ?? 0) + 1,
    );

    // The exception also rolls back the new parents.
    if (!fits) {
      throw new AppException(
        HttpStatus.CONFLICT,
        ErrorCode.TooDeep,
        'The move would nest folders too deep.',
      );
    }
  }
}

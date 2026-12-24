import { HttpStatus, Injectable } from '@nestjs/common';
import { DataSource, In } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import { AuditAction } from '../../audit/enums/audit-action.enum.js';
import { AuditService } from '../../audit/services/audit.service.js';
import { Node } from '../../data/entities/node.entity.js';
import { DriveLocksService } from '../../data/services/drive-locks.service.js';
import { PlaceNodesService } from '../../data/services/place-nodes.service.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { HiddenParentsService } from '../../permissions/services/hidden-parents.service.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import { TrashedParentsQuery } from '../queries/trashed-parents.query.js';
import type { TrashedParent } from '../types/trashed-parent.type.js';
import { TrashAccessService } from './trash-access.service.js';

@Injectable()
export class RestoreNodesService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly driveLocksService: DriveLocksService,
    private readonly nodeAccessService: NodeAccessService,
    private readonly hiddenParentsService: HiddenParentsService,
    private readonly trashAccessService: TrashAccessService,
    private readonly trashedParentsQuery: TrashedParentsQuery,
    private readonly placeNodesService: PlaceNodesService,
    private readonly auditService: AuditService,
  ) {}

  /**
   * Puts nodes back where they were. A node inside someone else's trashed
   * folder cannot go back there, so it goes to its owner's drive root.
   */
  restore(userId: string, nodeIds: string[]): Promise<Node[]> {
    return this.dataSource.transaction(async (manager) => {
      await this.driveLocksService.lockForNodes(manager, nodeIds, [userId]);

      const nodes = await this.trashAccessService.requireOwnTrash(
        manager,
        userId,
        nodeIds,
      );
      const trashedParents = await this.trashedParentsQuery.execute(
        manager,
        nodeIds,
      );
      this.assertNoOwnTrashedParent(userId, trashedParents);

      await this.putBack(manager, nodes, trashedParents);
      await this.auditService.record(manager, {
        action: AuditAction.NodesRestored,
        actorId: userId,
        nodeIds,
      });

      const restoredNodes = await this.nodeAccessService.requireNodes(
        manager,
        userId,
        nodeIds,
        NodeRole.Owner,
      );
      await this.hiddenParentsService.hide(manager, userId, restoredNodes);

      return restoredNodes;
    });
  }

  private async putBack(
    manager: EntityManager,
    nodes: Node[],
    trashedParents: TrashedParent[],
  ): Promise<void> {
    const homelessIds = new Set(trashedParents.map(({ nodeId }) => nodeId));
    const homelessNodes = nodes.filter(({ id }) => homelessIds.has(id));
    // A node that is only inside a restored folder comes back with that folder.
    const trashedNodes = nodes.filter(
      ({ id, trashedAt }) => trashedAt !== null && !homelessIds.has(id),
    );

    // These go first. A homeless folder then takes the ones inside it
    // along, and the names they took are visible to the second step.
    await this.placeNodesService.keepInPlace(manager, trashedNodes);
    await this.takeOutOfTrash(manager, trashedNodes);
    await this.placeNodesService.returnToOwners(manager, homelessNodes);
    await this.takeOutOfTrash(manager, homelessNodes);
  }

  private async takeOutOfTrash(
    manager: EntityManager,
    nodes: Node[],
  ): Promise<void> {
    await manager.update(
      Node,
      { id: In(nodes.map(({ id }) => id)) },
      { trashedAt: null },
    );
  }

  private assertNoOwnTrashedParent(
    userId: string,
    trashedParents: TrashedParent[],
  ): void {
    const ownParentIds = trashedParents
      .filter(({ ownerId }) => ownerId === userId)
      .map(({ folderId }) => folderId);

    if (ownParentIds.length > 0) {
      throw new AppException(
        HttpStatus.CONFLICT,
        ErrorCode.ParentInTrash,
        'Restore the folders in the details first.',
        [...new Set(ownParentIds)],
      );
    }
  }
}

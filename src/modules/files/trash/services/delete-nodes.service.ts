import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { AuditAction } from '../../audit/enums/audit-action.enum.js';
import { AuditService } from '../../audit/services/audit.service.js';
import { DriveLocksService } from '../../data/services/drive-locks.service.js';
import { PlaceNodesService } from '../../data/services/place-nodes.service.js';
import { DeleteSubtreesQuery } from '../queries/delete-subtrees.query.js';
import { ForeignItemsQuery } from '../queries/foreign-items.query.js';
import { TrashAccessService } from './trash-access.service.js';

@Injectable()
export class DeleteNodesService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly driveLocksService: DriveLocksService,
    private readonly trashAccessService: TrashAccessService,
    private readonly foreignItemsQuery: ForeignItemsQuery,
    private readonly placeNodesService: PlaceNodesService,
    private readonly deleteSubtreesQuery: DeleteSubtreesQuery,
    private readonly auditService: AuditService,
  ) {}

  delete(userId: string, nodeIds: string[]): Promise<void> {
    return this.dataSource.transaction(async (manager) => {
      // Checked before too, so that only owners can lock the drives of others.
      await this.trashAccessService.requireOwnTrash(manager, userId, nodeIds);
      await this.driveLocksService.lockForSubtrees(manager, nodeIds);
      await this.trashAccessService.requireOwnTrash(manager, userId, nodeIds);
      await this.deleteInTransaction(manager, userId, nodeIds);
    });
  }

  /**
   * Deletes the nodes for good. Items inside them that others own return to
   * their owners first. The caller must hold the locks for the subtrees. The
   * actor is null when a job deletes.
   */
  async deleteInTransaction(
    manager: EntityManager,
    actorId: string | null,
    nodeIds: string[],
  ): Promise<void> {
    const foreignItems = await this.foreignItemsQuery.execute(manager, nodeIds);

    if (foreignItems.length > 0) {
      await this.placeNodesService.returnToOwners(manager, foreignItems);
      await this.auditService.record(manager, {
        action: AuditAction.NodesReturned,
        actorId,
        nodeIds: foreignItems.map(({ id }) => id),
      });
    }

    await this.deleteSubtreesQuery.execute(manager, nodeIds);
    await this.auditService.record(manager, {
      action: AuditAction.NodesDeleted,
      actorId,
      nodeIds,
    });
  }
}

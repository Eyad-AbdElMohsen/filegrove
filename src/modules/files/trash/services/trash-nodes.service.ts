import { Injectable } from '@nestjs/common';
import { DataSource, In } from 'typeorm';
import { AuditAction } from '../../audit/enums/audit-action.enum.js';
import { AuditService } from '../../audit/services/audit.service.js';
import { Node } from '../../data/entities/node.entity.js';
import { DriveLocksService } from '../../data/services/drive-locks.service.js';
import { DeleteInvitationsQuery } from '../../ownership/queries/delete-invitations.query.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { HiddenParentsService } from '../../permissions/services/hidden-parents.service.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';

@Injectable()
export class TrashNodesService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly driveLocksService: DriveLocksService,
    private readonly nodeAccessService: NodeAccessService,
    private readonly hiddenParentsService: HiddenParentsService,
    private readonly deleteInvitationsQuery: DeleteInvitationsQuery,
    private readonly auditService: AuditService,
  ) {}

  /** Hides the nodes, and everything inside them, from everyone but owners. */
  trash(userId: string, nodeIds: string[]): Promise<Node[]> {
    return this.dataSource.transaction(async (manager) => {
      await this.driveLocksService.lockForNodes(manager, nodeIds);

      await this.nodeAccessService.requireNodes(
        manager,
        userId,
        nodeIds,
        NodeRole.Owner,
      );
      await manager.update(
        Node,
        { id: In(nodeIds) },
        { trashedAt: new Date() },
      );
      await this.deleteInvitationsQuery.execute(manager, nodeIds);
      await this.auditService.record(manager, {
        action: AuditAction.NodesTrashed,
        actorId: userId,
        nodeIds,
      });

      const visibleNodes = await this.nodeAccessService.requireVisibleNodes(
        manager,
        userId,
        nodeIds,
        NodeRole.Owner,
      );

      const trashedNodes = visibleNodes.map(({ node }) => node);
      await this.hiddenParentsService.hide(manager, userId, trashedNodes);

      return trashedNodes;
    });
  }
}

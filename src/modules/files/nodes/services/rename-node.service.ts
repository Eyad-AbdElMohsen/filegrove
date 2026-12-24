import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { AuditAction } from '../../audit/enums/audit-action.enum.js';
import { AuditService } from '../../audit/services/audit.service.js';
import type { Node } from '../../data/entities/node.entity.js';
import { DriveLocksService } from '../../data/services/drive-locks.service.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { HiddenParentsService } from '../../permissions/services/hidden-parents.service.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import { NodeNamesService } from '../../data/services/node-names.service.js';

@Injectable()
export class RenameNodeService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly driveLocksService: DriveLocksService,
    private readonly nodeAccessService: NodeAccessService,
    private readonly hiddenParentsService: HiddenParentsService,
    private readonly nodeNamesService: NodeNamesService,
    private readonly auditService: AuditService,
  ) {}

  rename(userId: string, nodeId: string, wantedName: string): Promise<Node> {
    return this.dataSource.transaction(async (manager) => {
      const node = await this.renameInTransaction(
        manager,
        userId,
        nodeId,
        wantedName,
      );

      await this.hiddenParentsService.hide(manager, userId, [node]);

      return node;
    });
  }

  private async renameInTransaction(
    manager: EntityManager,
    userId: string,
    nodeId: string,
    wantedName: string,
  ): Promise<Node> {
    await this.driveLocksService.lockForNodes(manager, [nodeId]);

    const node = await this.nodeAccessService.requireNode(
      manager,
      userId,
      nodeId,
      NodeRole.Editor,
    );
    const previousName = node.name;

    const [name = wantedName] = await this.nodeNamesService.findAvailableNames(
      manager,
      [
        {
          containerId: node.containerId,
          type: node.type,
          name: wantedName,
        },
      ],
      nodeId,
    );

    if (name === previousName) {
      return node;
    }

    node.name = name;

    await manager.save(node);
    await this.auditService.record(manager, {
      action: AuditAction.NodeRenamed,
      actorId: userId,
      nodeIds: [nodeId],
      metadata: { previousName, name },
    });

    return node;
  }
}

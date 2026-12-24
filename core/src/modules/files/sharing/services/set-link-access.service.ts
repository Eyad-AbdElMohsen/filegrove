import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { AuditAction } from '../../audit/enums/audit-action.enum.js';
import { AuditService } from '../../audit/services/audit.service.js';
import { Node } from '../../data/entities/node.entity.js';
import { DriveLocksService } from '../../data/services/drive-locks.service.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { HiddenParentsService } from '../../permissions/services/hidden-parents.service.js';
import { LinkAccessService } from '../../permissions/services/link-access.service.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import { keepHighestSettings } from '../../permissions/utilities/keep-highest-settings.utility.js';
import type { NodeLinkAccess } from '../types/node-link-access.type.js';

@Injectable()
export class SetLinkAccessService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly driveLocksService: DriveLocksService,
    private readonly nodeAccessService: NodeAccessService,
    private readonly linkAccessService: LinkAccessService,
    private readonly hiddenParentsService: HiddenParentsService,
    private readonly auditService: AuditService,
  ) {}

  find(userId: string, nodeId: string): Promise<NodeLinkAccess> {
    return this.dataSource.transaction('REPEATABLE READ', async (manager) => {
      await this.requireEditor(manager, userId, nodeId);

      return this.findLinkAccess(manager, userId, nodeId);
    });
  }

  /** Link access from a folder above stays, also when the role is null. */
  set(
    userId: string,
    nodeId: string,
    role: NodeRole | null,
  ): Promise<NodeLinkAccess> {
    return this.dataSource.transaction(async (manager) => {
      await this.driveLocksService.lockForNodes(manager, [nodeId]);
      const node = await this.requireEditor(manager, userId, nodeId);

      await manager.update(
        Node,
        { id: nodeId },
        {
          linkAccess: role,
          linkAccessSetById: role ? userId : null,
          // Sharing an item does not change the item.
          updatedAt: () => '"updatedAt"',
        },
      );
      await this.auditService.record(manager, {
        action: AuditAction.LinkAccessSet,
        actorId: userId,
        nodeIds: [nodeId],
        metadata: { role, previousRole: node.linkAccess },
      });

      return this.findLinkAccess(manager, userId, nodeId);
    });
  }

  private requireEditor(
    manager: EntityManager,
    userId: string,
    nodeId: string,
  ): Promise<Node> {
    return this.nodeAccessService.requireOwnRole(
      manager,
      userId,
      nodeId,
      NodeRole.Editor,
    );
  }

  private async findLinkAccess(
    manager: EntityManager,
    userId: string,
    nodeId: string,
  ): Promise<NodeLinkAccess> {
    const settings = await this.linkAccessService.findSettings(manager, [
      nodeId,
    ]);

    const effectiveSetting = keepHighestSettings(settings).get(nodeId);
    const [effective = null] = await this.hiddenParentsService.hideSources(
      manager,
      userId,
      effectiveSetting ? [effectiveSetting] : [],
    );

    return {
      ownRole:
        settings.find(({ sourceNodeId }) => sourceNodeId === nodeId)?.role ??
        null,
      effective,
    };
  }
}

import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AuditAction } from '../../audit/enums/audit-action.enum.js';
import { AuditService } from '../../audit/services/audit.service.js';
import type { Node } from '../../data/entities/node.entity.js';
import { LockDriveQuery } from '../../data/queries/lock-drive.query.js';
import { NodeLookupService } from './node-lookup.service.js';
import { NodeNamesService } from './node-names.service.js';

@Injectable()
export class RenameNodeService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly lockDriveQuery: LockDriveQuery,
    private readonly nodeLookupService: NodeLookupService,
    private readonly nodeNamesService: NodeNamesService,
    private readonly auditService: AuditService,
  ) {}

  rename(userId: string, nodeId: string, wantedName: string): Promise<Node> {
    return this.dataSource.transaction(async (manager) => {
      await this.lockDriveQuery.execute(manager, userId);

      const node = await this.nodeLookupService.getNode(
        manager,
        userId,
        nodeId,
      );
      const previousName = node.name;

      const [name = wantedName] =
        await this.nodeNamesService.findAvailableNames(
          manager,
          node,
          [{ type: node.type, name: wantedName }],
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
    });
  }
}

import { HttpStatus, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import type { Node } from '../../data/entities/node.entity.js';
import { DriveLocksService } from '../../data/services/drive-locks.service.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { HiddenParentsService } from '../../permissions/services/hidden-parents.service.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import { createInsufficientRoleException } from '../../permissions/utilities/create-insufficient-role-exception.utility.js';
import type { GroupNodesDto } from '../dtos/group-nodes.dto.js';
import { CreateFolderService } from './create-folder.service.js';
import { MoveNodesService } from './move-nodes.service.js';

@Injectable()
export class GroupNodesService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly driveLocksService: DriveLocksService,
    private readonly nodeAccessService: NodeAccessService,
    private readonly hiddenParentsService: HiddenParentsService,
    private readonly createFolderService: CreateFolderService,
    private readonly moveNodesService: MoveNodesService,
  ) {}

  /** Creates a folder next to the nodes, moves them in, and returns it. */
  group(userId: string, { name, nodeIds }: GroupNodesDto): Promise<Node> {
    return this.dataSource.transaction(async (manager) => {
      await this.driveLocksService.lockForNodes(manager, nodeIds);

      const nodes = await this.nodeAccessService.requireNodes(
        manager,
        userId,
        nodeIds,
        NodeRole.Editor,
      );
      const parentId = this.findSharedParentId(nodes, userId);
      const folder = await this.createFolderService.createInTransaction(
        manager,
        userId,
        { name, parentId },
      );

      await this.moveNodesService.moveInTransaction(manager, userId, {
        nodeIds,
        destinationId: folder.id,
      });

      await this.hiddenParentsService.hide(manager, userId, [folder]);

      return folder;
    });
  }

  private findSharedParentId(nodes: Node[], userId: string): string | null {
    const parentIds = new Set(nodes.map(({ parentId }) => parentId));
    const [parentId = null] = parentIds;

    if (parentIds.size > 1) {
      throw new AppException(
        HttpStatus.CONFLICT,
        ErrorCode.DifferentFolders,
        'The items must be in the same folder.',
      );
    }

    // Without a parent, the new folder would land in the user's own drive.
    if (!parentId && nodes.some(({ treeOwnerId }) => treeOwnerId !== userId)) {
      throw createInsufficientRoleException();
    }

    return parentId;
  }
}

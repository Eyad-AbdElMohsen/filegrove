import { HttpStatus, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import { AuditAction } from '../../audit/enums/audit-action.enum.js';
import { AuditService } from '../../audit/services/audit.service.js';
import { MAX_FOLDER_DEPTH } from '../../data/constants/node-limits.constant.js';
import { Node } from '../../data/entities/node.entity.js';
import { NodeType } from '../../data/enums/node-type.enum.js';
import { DriveLocksService } from '../../data/services/drive-locks.service.js';
import { NodeNamesService } from '../../data/services/node-names.service.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import type { CreateFolderDto } from '../dtos/create-folder.dto.js';

@Injectable()
export class CreateFolderService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly driveLocksService: DriveLocksService,
    private readonly nodeAccessService: NodeAccessService,
    private readonly nodeNamesService: NodeNamesService,
    private readonly auditService: AuditService,
  ) {}

  create(userId: string, input: CreateFolderDto): Promise<Node> {
    return this.dataSource.transaction(async (manager) => {
      if (input.parentId) {
        await this.driveLocksService.lockForNodes(manager, [input.parentId]);
      } else {
        await this.driveLocksService.lockDrive(manager, userId);
      }

      return this.createInTransaction(manager, userId, input);
    });
  }

  /** The caller must hold the drive lock. */
  async createInTransaction(
    manager: EntityManager,
    userId: string,
    { name, parentId }: CreateFolderDto,
  ): Promise<Node> {
    const parent = parentId
      ? await this.nodeAccessService.requireFolder(
          manager,
          userId,
          parentId,
          NodeRole.Editor,
        )
      : null;
    const folder = await this.insert(manager, userId, name, parent);

    await this.auditService.record(manager, {
      action: AuditAction.FolderCreated,
      actorId: userId,
      nodeIds: [folder.id],
    });

    return folder;
  }

  private async insert(
    manager: EntityManager,
    userId: string,
    wantedName: string,
    parent: Node | null,
  ): Promise<Node> {
    const depth = (parent?.depth ?? 0) + 1;

    if (depth > MAX_FOLDER_DEPTH) {
      throw new AppException(
        HttpStatus.CONFLICT,
        ErrorCode.TooDeep,
        'The folder would be nested too deep.',
      );
    }

    const treeOwnerId = parent?.treeOwnerId ?? userId;
    const containerId = parent?.id ?? treeOwnerId;
    const [name] = await this.nodeNamesService.findAvailableNames(manager, [
      { containerId, type: NodeType.Folder, name: wantedName },
    ]);

    return manager.save(
      manager.create(Node, {
        treeOwnerId,
        containerId,
        parentId: parent?.id ?? null,
        ownerId: userId,
        type: NodeType.Folder,
        name,
        depth,
      }),
    );
  }
}

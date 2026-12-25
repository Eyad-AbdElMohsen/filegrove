import { Injectable } from '@nestjs/common';
import { DataSource, In, MoreThan } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { UsersService } from '../../../users/services/users.service.js';
import { AuditAction } from '../../audit/enums/audit-action.enum.js';
import { AuditService } from '../../audit/services/audit.service.js';
import { Node } from '../../data/entities/node.entity.js';
import { StorageDeletion } from '../../data/entities/storage-deletion.entity.js';
import { NodeType } from '../../data/enums/node-type.enum.js';
import { DriveLocksService } from '../../data/services/drive-locks.service.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import { createNotAFileException } from '../../permissions/utilities/create-not-a-file-exception.utility.js';
import { RecentsService } from '../../recents/services/recents.service.js';
import type { ReplaceContentDto } from '../dtos/replace-content.dto.js';
import { Upload } from '../entities/upload.entity.js';
import type { UploadWithParts } from '../types/upload-with-parts.type.js';
import { createContentChangedException } from '../utilities/create-content-changed-exception.utility.js';
import { createUploadNotFoundException } from '../utilities/create-upload-not-found-exception.utility.js';
import { CreateUploadService } from './create-upload.service.js';

/** Gives a file new content. The item keeps its id, name, owner and sharing. */
@Injectable()
export class ReplaceContentService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly driveLocksService: DriveLocksService,
    private readonly usersService: UsersService,
    private readonly nodeAccessService: NodeAccessService,
    private readonly createUploadService: CreateUploadService,
    private readonly recentsService: RecentsService,
    private readonly auditService: AuditService,
  ) {}

  /**
   * The owner of the file pays, whoever uploads. The space of the old content
   * is free again when the upload is complete.
   */
  async start(
    userId: string,
    nodeId: string,
    { contentId: fileId, mimeType, sizeBytes, requestId }: ReplaceContentDto,
  ): Promise<UploadWithParts> {
    const node = await this.dataSource.transaction(
      'REPEATABLE READ',
      (manager) => this.requireFile(manager, userId, nodeId, fileId),
    );

    return this.createUploadService.create(
      {
        userId,
        payerId: node.ownerId,
        parentId: null,
        replacedFileId: fileId,
        fileName: node.name,
        mimeType,
        sizeBytes,
        requestId: requestId ?? null,
      },
      async (manager) => {
        await this.driveLocksService.lockForNodes(manager, [nodeId]);
        const { ownerId } = await this.requireFile(
          manager,
          userId,
          nodeId,
          fileId,
        );

        if (ownerId !== node.ownerId) {
          throw createContentChangedException();
        }
      },
    );
  }

  /** Swaps the content, once all the bytes are in storage. */
  finish(upload: Upload, replacedFileId: string): Promise<void> {
    return this.dataSource.transaction(async (manager) => {
      const node = await this.lockFile(manager, upload, replacedFileId);

      if (node.fileId === upload.id) {
        // The same request ran twice, and the other one was faster.
        return;
      }

      // The space was reserved for the owner the file had at the start.
      if (node.fileId !== replacedFileId || node.ownerId !== upload.payerId) {
        throw createContentChangedException();
      }

      // Whoever deletes the row decides what happens to the upload.
      const { affected } = await manager.delete(Upload, {
        id: upload.id,
        expiresAt: MoreThan(new Date()),
      });

      if (affected === 0) {
        throw createUploadNotFoundException();
      }

      await this.usersService.requireActive(upload.userId, manager);

      node.fileId = upload.id;
      node.mimeType = upload.mimeType;
      node.sizeBytes = upload.sizeBytes;

      await manager.save(node);
      await manager.insert(StorageDeletion, { fileId: replacedFileId });
      await this.recentsService.record(manager, upload.userId, node.id);
      await this.auditService.record(manager, {
        action: AuditAction.ContentReplaced,
        actorId: upload.userId,
        nodeIds: [node.id],
        metadata: { previousContentId: replacedFileId, contentId: upload.id },
      });
    });
  }

  private async requireFile(
    manager: EntityManager,
    userId: string,
    nodeId: string,
    fileId: string,
  ): Promise<Node> {
    const node = await this.nodeAccessService.requireNode(
      manager,
      userId,
      nodeId,
      NodeRole.Editor,
    );

    if (node.type !== NodeType.File) {
      throw createNotAFileException();
    }

    if (node.fileId !== fileId) {
      throw createContentChangedException();
    }

    return node;
  }

  /** The user may have lost access since the upload started. */
  private async lockFile(
    manager: EntityManager,
    { id, userId }: Upload,
    replacedFileId: string,
  ): Promise<Node> {
    const file = await manager.findOneBy(Node, {
      fileId: In([id, replacedFileId]),
    });

    if (!file) {
      throw createContentChangedException();
    }

    await this.driveLocksService.lockForNodes(manager, [file.id]);

    return this.nodeAccessService.requireNode(
      manager,
      userId,
      file.id,
      NodeRole.Editor,
    );
  }
}

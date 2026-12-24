import { Injectable } from '@nestjs/common';
import { DataSource, MoreThan } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { UsersService } from '../../../users/services/users.service.js';
import { AuditAction } from '../../audit/enums/audit-action.enum.js';
import { AuditService } from '../../audit/services/audit.service.js';
import { Node } from '../../data/entities/node.entity.js';
import { NodeType } from '../../data/enums/node-type.enum.js';
import { DriveLocksService } from '../../data/services/drive-locks.service.js';
import { InsertNodeService } from '../../data/services/insert-node.service.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { HiddenParentsService } from '../../permissions/services/hidden-parents.service.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import { RecentsService } from '../../recents/services/recents.service.js';
import { Upload } from '../entities/upload.entity.js';
import { createUploadNotFoundException } from '../utilities/create-upload-not-found-exception.utility.js';
import { AssembleUploadService } from './assemble-upload.service.js';
import { OpenUploadsService } from './open-uploads.service.js';
import { ReplaceContentService } from './replace-content.service.js';

@Injectable()
export class CompleteUploadService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly openUploadsService: OpenUploadsService,
    private readonly assembleUploadService: AssembleUploadService,
    private readonly driveLocksService: DriveLocksService,
    private readonly usersService: UsersService,
    private readonly nodeAccessService: NodeAccessService,
    private readonly hiddenParentsService: HiddenParentsService,
    private readonly insertNodeService: InsertNodeService,
    private readonly replaceContentService: ReplaceContentService,
    private readonly recentsService: RecentsService,
    private readonly auditService: AuditService,
  ) {}

  /** Returns the file. A repeated request returns the same one. */
  async complete(userId: string, uploadId: string): Promise<Node> {
    const upload = await this.openUploadsService.find(userId, uploadId);

    if (upload) {
      await this.finish(upload);
    }

    return this.dataSource.transaction('REPEATABLE READ', async (manager) => {
      const file = await this.requireFile(manager, userId, uploadId);
      await this.hiddenParentsService.hide(manager, userId, [file]);

      return file;
    });
  }

  private async finish(upload: Upload): Promise<void> {
    await this.assembleUploadService.assemble(upload);

    if (upload.replacedFileId) {
      await this.replaceContentService.finish(upload, upload.replacedFileId);
    } else {
      await this.dataSource.transaction((manager) =>
        this.createFile(manager, upload),
      );
    }
  }

  private async createFile(
    manager: EntityManager,
    upload: Upload,
  ): Promise<void> {
    await this.lockDrive(manager, upload);
    // Storage can take minutes to put a large file together. A user who was
    // suspended since then may have lost their drive to someone else.
    await this.usersService.requireActive(upload.userId, manager);

    // Whoever deletes the row decides what happens to the upload. The file
    // takes over its space, so the quota needs no second check.
    const { affected } = await manager.delete(Upload, {
      id: upload.id,
      expiresAt: MoreThan(new Date()),
    });

    if (affected === 0) {
      return;
    }

    // The user may have lost access since the upload started.
    const parent = upload.parentId
      ? await this.nodeAccessService.requireFolder(
          manager,
          upload.userId,
          upload.parentId,
          NodeRole.Editor,
        )
      : null;
    const file = await this.insertNodeService.insert(
      manager,
      {
        ownerId: upload.userId,
        type: NodeType.File,
        name: upload.fileName,
        fileId: upload.id,
        mimeType: upload.mimeType,
        sizeBytes: upload.sizeBytes,
      },
      parent,
    );

    await this.recentsService.record(manager, upload.userId, file.id);
    await this.auditService.record(manager, {
      action: AuditAction.FileUploaded,
      actorId: upload.userId,
      nodeIds: [file.id],
    });
  }

  private async lockDrive(
    manager: EntityManager,
    { userId, parentId }: Upload,
  ): Promise<void> {
    if (parentId) {
      await this.driveLocksService.lockForNodes(manager, [parentId]);
    } else {
      await this.driveLocksService.lockDrive(manager, userId);
    }
  }

  /** The upload may be complete already, as a new file or as new content. */
  private async requireFile(
    manager: EntityManager,
    userId: string,
    uploadId: string,
  ): Promise<Node> {
    const file = await manager.findOneBy(Node, { fileId: uploadId });

    const isVisible =
      file !== null &&
      (await this.nodeAccessService.hasRoleOnAll(
        manager,
        userId,
        [file.id],
        NodeRole.Viewer,
      ));

    if (!isVisible) {
      throw createUploadNotFoundException();
    }

    return file;
  }
}

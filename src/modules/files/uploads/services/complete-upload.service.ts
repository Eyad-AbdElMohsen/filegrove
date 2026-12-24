import { Injectable } from '@nestjs/common';
import { DataSource, MoreThan } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { AuditAction } from '../../audit/enums/audit-action.enum.js';
import { AuditService } from '../../audit/services/audit.service.js';
import { Node } from '../../data/entities/node.entity.js';
import { NodeType } from '../../data/enums/node-type.enum.js';
import { DriveLocksService } from '../../data/services/drive-locks.service.js';
import { InsertNodeService } from '../../data/services/insert-node.service.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import { Upload } from '../entities/upload.entity.js';
import { createUploadNotFoundException } from '../utilities/create-upload-not-found-exception.utility.js';
import { AssembleUploadService } from './assemble-upload.service.js';
import { OpenUploadsService } from './open-uploads.service.js';

@Injectable()
export class CompleteUploadService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly openUploadsService: OpenUploadsService,
    private readonly assembleUploadService: AssembleUploadService,
    private readonly driveLocksService: DriveLocksService,
    private readonly nodeAccessService: NodeAccessService,
    private readonly insertNodeService: InsertNodeService,
    private readonly auditService: AuditService,
  ) {}

  /** Returns the new file. A repeated request returns the same one. */
  async complete(userId: string, uploadId: string): Promise<Node> {
    const upload = await this.openUploadsService.find(userId, uploadId);

    if (!upload) {
      return this.requireFile(this.dataSource.manager, userId, uploadId);
    }

    await this.assembleUploadService.assemble(upload);

    return this.dataSource.transaction((manager) =>
      this.createFile(manager, upload),
    );
  }

  private async createFile(
    manager: EntityManager,
    upload: Upload,
  ): Promise<Node> {
    await this.lockDrive(manager, upload);

    // Whoever deletes the row decides what happens to the upload. The file
    // takes over its space, so the quota needs no second check.
    const { affected } = await manager.delete(Upload, {
      id: upload.id,
      expiresAt: MoreThan(new Date()),
    });

    if (affected === 0) {
      return this.requireFile(manager, upload.userId, upload.id);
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

    await this.auditService.record(manager, {
      action: AuditAction.FileUploaded,
      actorId: upload.userId,
      nodeIds: [file.id],
    });

    return file;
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

  private async requireFile(
    manager: EntityManager,
    userId: string,
    uploadId: string,
  ): Promise<Node> {
    const file = await manager.findOneBy(Node, {
      fileId: uploadId,
      ownerId: userId,
    });

    if (!file) {
      throw createUploadNotFoundException();
    }

    return file;
  }
}

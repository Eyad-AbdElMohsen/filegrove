import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import type { StartUploadDto } from '../dtos/start-upload.dto.js';
import type { UploadWithParts } from '../types/upload-with-parts.type.js';
import { CreateUploadService } from './create-upload.service.js';

@Injectable()
export class StartUploadService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly nodeAccessService: NodeAccessService,
    private readonly createUploadService: CreateUploadService,
  ) {}

  /** The file joins the tree when the upload is complete. */
  async start(
    userId: string,
    { fileName, parentId, mimeType, sizeBytes, requestId }: StartUploadDto,
  ): Promise<UploadWithParts> {
    if (parentId) {
      await this.requireEditableFolder(userId, parentId);
    }

    return this.createUploadService.create({
      userId,
      payerId: userId,
      parentId: parentId ?? null,
      replacedFileId: null,
      fileName,
      mimeType,
      sizeBytes,
      requestId: requestId ?? null,
    });
  }

  private async requireEditableFolder(
    userId: string,
    folderId: string,
  ): Promise<void> {
    await this.dataSource.transaction('REPEATABLE READ', (manager) =>
      this.nodeAccessService.requireFolder(
        manager,
        userId,
        folderId,
        NodeRole.Editor,
      ),
    );
  }
}

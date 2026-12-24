import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { StorageProvider } from '../../../storage/providers/storage.provider.js';
import type { SignedPart } from '../../../storage/types/storage-part.type.js';
import type { StorageUpload } from '../../../storage/types/storage-upload.type.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import { QuotaService } from '../../quota/services/quota.service.js';
import {
  MAX_SIGNED_PARTS_PER_REQUEST,
  UPLOAD_LIFETIME_DAYS,
} from '../constants/upload.constant.js';
import type { StartUploadDto } from '../dtos/start-upload.dto.js';
import { Upload } from '../entities/upload.entity.js';
import type { UploadWithParts } from '../types/upload-with-parts.type.js';
import { choosePartSize } from '../utilities/choose-part-size.utility.js';
import { countParts } from '../utilities/count-parts.utility.js';
import { getFileKey } from '../utilities/get-file-key.utility.js';
import { UploadPartsService } from './upload-parts.service.js';

const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

@Injectable()
export class StartUploadService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly nodeAccessService: NodeAccessService,
    private readonly quotaService: QuotaService,
    private readonly storageProvider: StorageProvider,
    private readonly uploadPartsService: UploadPartsService,
  ) {}

  /** Reserves the space. The file joins the tree when the upload is complete. */
  async start(userId: string, input: StartUploadDto): Promise<UploadWithParts> {
    if (input.parentId) {
      await this.requireEditableFolder(userId, input.parentId);
    }

    const id = randomUUID();
    const storageUpload = await this.storageProvider.startUpload(
      getFileKey(id),
    );
    const upload = this.createUpload(id, userId, input, storageUpload);

    try {
      await this.save(upload);
    } catch (error) {
      // Nothing points to the upload in storage, so nobody could clean it up.
      await this.storageProvider.abortUpload(storageUpload);

      throw error;
    }

    return { upload, parts: await this.signFirstParts(upload) };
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

  private createUpload(
    id: string,
    userId: string,
    { fileName, parentId, mimeType, sizeBytes }: StartUploadDto,
    { uploadId }: StorageUpload,
  ): Upload {
    return this.dataSource.manager.create(Upload, {
      id,
      userId,
      parentId: parentId ?? null,
      fileName,
      mimeType,
      sizeBytes,
      partSizeBytes: choosePartSize(sizeBytes),
      storageUploadId: uploadId,
      expiresAt: new Date(
        Date.now() + UPLOAD_LIFETIME_DAYS * DAY_IN_MILLISECONDS,
      ),
    });
  }

  private async save(upload: Upload): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      await this.quotaService.requireSpace(
        manager,
        upload.userId,
        upload.sizeBytes,
      );
      await manager.insert(Upload, upload);
    });
  }

  private signFirstParts(upload: Upload): Promise<SignedPart[]> {
    const partCount = Math.min(
      countParts(upload.sizeBytes, upload.partSizeBytes),
      MAX_SIGNED_PARTS_PER_REQUEST,
    );

    return this.uploadPartsService.signForUpload(
      upload,
      Array.from({ length: partCount }, (_part, index) => index + 1),
    );
  }
}

import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { StorageProvider } from '../../../storage/providers/storage.provider.js';
import type { SignedPart } from '../../../storage/types/storage-part.type.js';
import type { StorageUpload } from '../../../storage/types/storage-upload.type.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import {
  MAX_SIGNED_PARTS_PER_REQUEST,
  UPLOAD_LIFETIME_DAYS,
} from '../constants/upload.constant.js';
import type { StartUploadDto } from '../dtos/start-upload.dto.js';
import { Upload } from '../entities/upload.entity.js';
import type { UploadWithParts } from '../types/upload-with-parts.type.js';
import { choosePartSize } from '../utilities/choose-part-size.utility.js';
import { countParts } from '../utilities/count-parts.utility.js';
import { UploadPartsService } from './upload-parts.service.js';

const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

@Injectable()
export class StartUploadService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly nodeAccessService: NodeAccessService,
    private readonly storageProvider: StorageProvider,
    private readonly uploadPartsService: UploadPartsService,
  ) {}

  /** The file joins the tree only when the upload is complete. */
  async start(userId: string, input: StartUploadDto): Promise<UploadWithParts> {
    if (input.parentId) {
      await this.requireEditableFolder(userId, input.parentId);
    }

    const storageUpload = await this.storageProvider.startUpload(
      `files/${randomUUID()}`,
    );
    const upload = await this.save(userId, input, storageUpload);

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

  private async save(
    userId: string,
    { fileName, parentId, mimeType, sizeBytes }: StartUploadDto,
    storageUpload: StorageUpload,
  ): Promise<Upload> {
    const uploads = this.dataSource.getRepository(Upload);

    try {
      return await uploads.save(
        uploads.create({
          userId,
          parentId: parentId ?? null,
          fileName,
          mimeType,
          sizeBytes,
          partSizeBytes: choosePartSize(sizeBytes),
          storageKey: storageUpload.key,
          storageUploadId: storageUpload.uploadId,
          expiresAt: new Date(
            Date.now() + UPLOAD_LIFETIME_DAYS * DAY_IN_MILLISECONDS,
          ),
        }),
      );
    } catch (error) {
      // Nothing points to the upload in storage, so nobody could clean it up.
      await this.storageProvider.abortUpload(storageUpload);

      throw error;
    }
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

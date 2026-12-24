import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { StorageProvider } from '../../../storage/providers/storage.provider.js';
import type { SignedPart } from '../../../storage/types/storage-part.type.js';
import type { StorageUpload } from '../../../storage/types/storage-upload.type.js';
import { QuotaService } from '../../quota/services/quota.service.js';
import {
  MAX_SIGNED_PARTS_PER_REQUEST,
  UPLOAD_LIFETIME_DAYS,
} from '../constants/upload.constant.js';
import { Upload } from '../entities/upload.entity.js';
import type { NewUpload } from '../types/new-upload.type.js';
import type { UploadWithParts } from '../types/upload-with-parts.type.js';
import { choosePartSize } from '../utilities/choose-part-size.utility.js';
import { countParts } from '../utilities/count-parts.utility.js';
import { getFileKey } from '../../data/utilities/get-file-key.utility.js';
import { UploadPartsService } from './upload-parts.service.js';
import { UploadRulesService } from './upload-rules.service.js';

const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

@Injectable()
export class CreateUploadService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly quotaService: QuotaService,
    private readonly storageProvider: StorageProvider,
    private readonly uploadPartsService: UploadPartsService,
    private readonly uploadRulesService: UploadRulesService,
  ) {}

  /**
   * Reserves the space of the payer. The caller checks permissions first, and
   * can pass a check to repeat after the slow request to the storage.
   */
  async create(
    newUpload: NewUpload,
    checkAgain?: (manager: EntityManager) => Promise<void>,
  ): Promise<UploadWithParts> {
    this.uploadRulesService.assertAllowed(newUpload);

    const id = randomUUID();
    const storageUpload = await this.storageProvider.startUpload(
      getFileKey(id),
    );
    const upload = this.buildUpload(id, newUpload, storageUpload);

    try {
      const parts = await this.signFirstParts(upload);
      await this.save(upload, checkAgain);

      return { upload, parts };
    } catch (error) {
      // Nothing points to the upload in storage, so nobody could clean it up.
      await this.storageProvider.abortUpload(storageUpload);

      throw error;
    }
  }

  private buildUpload(
    id: string,
    newUpload: NewUpload,
    { uploadId }: StorageUpload,
  ): Upload {
    return this.dataSource.manager.create(Upload, {
      ...newUpload,
      id,
      partSizeBytes: choosePartSize(newUpload.sizeBytes),
      storageUploadId: uploadId,
      expiresAt: new Date(
        Date.now() + UPLOAD_LIFETIME_DAYS * DAY_IN_MILLISECONDS,
      ),
    });
  }

  private async save(
    upload: Upload,
    checkAgain?: (manager: EntityManager) => Promise<void>,
  ): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      await checkAgain?.(manager);
      await this.quotaService.requireSpace(
        manager,
        upload.payerId,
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

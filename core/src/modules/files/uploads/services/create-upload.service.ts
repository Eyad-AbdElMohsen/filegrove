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
import { RepeatedUploadsService } from './repeated-uploads.service.js';
import { UploadPartsService } from './upload-parts.service.js';
import { UploadRulesService } from './upload-rules.service.js';

const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

@Injectable()
export class CreateUploadService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly quotaService: QuotaService,
    private readonly repeatedUploadsService: RepeatedUploadsService,
    private readonly storageProvider: StorageProvider,
    private readonly uploadPartsService: UploadPartsService,
    private readonly uploadRulesService: UploadRulesService,
  ) {}

  /**
   * Reserves the space of the payer, or returns the upload that the same
   * request started before. The caller checks permissions first, and can pass a
   * check to repeat after the slow request to the storage.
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
    // TypeScript does not see that the callback below changes it.
    let isInserted = false as boolean;

    try {
      const parts = await this.signFirstParts(upload);
      const earlierUpload = await this.dataSource.transaction(
        async (manager) => {
          await checkAgain?.(manager);
          const earlier = await this.insertOnce(manager, upload);
          isInserted = earlier === null;

          return earlier;
        },
      );

      if (!earlierUpload) {
        return { upload, parts };
      }

      await this.storageProvider.abortUpload(storageUpload);

      return {
        upload: earlierUpload,
        parts: await this.signFirstParts(earlierUpload),
      };
    } catch (error) {
      // After the insert only the commit can fail, and it may have worked with
      // its answer lost. A repeated request must then find a usable upload.
      if (!isInserted) {
        await this.storageProvider.abortUpload(storageUpload);
      }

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

  /** Returns the upload of an earlier request, or null after the insert. */
  private async insertOnce(
    manager: EntityManager,
    upload: Upload,
  ): Promise<Upload | null> {
    const earlierUpload = await this.repeatedUploadsService.findEarlier(
      manager,
      upload,
    );

    if (earlierUpload) {
      return earlierUpload;
    }

    await this.quotaService.requireSpace(
      manager,
      upload.payerId,
      upload.sizeBytes,
    );
    await manager.insert(Upload, upload);

    return null;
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

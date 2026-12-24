import { HttpStatus, Injectable } from '@nestjs/common';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import { StorageProvider } from '../../../storage/providers/storage.provider.js';
import type { StorageUpload } from '../../../storage/types/storage-upload.type.js';
import type { Upload } from '../entities/upload.entity.js';
import { findMissingParts } from '../utilities/find-missing-parts.utility.js';
import { getFileKey } from '../../data/utilities/get-file-key.utility.js';
import { OpenUploadsService } from './open-uploads.service.js';

@Injectable()
export class AssembleUploadService {
  constructor(
    private readonly openUploadsService: OpenUploadsService,
    private readonly storageProvider: StorageProvider,
  ) {}

  /** Turns the parts into one object, unless an earlier request did. */
  async assemble(upload: Upload): Promise<void> {
    const storageUpload = {
      key: getFileKey(upload.id),
      uploadId: upload.storageUploadId,
    };

    try {
      await this.joinParts(upload, storageUpload);
    } catch (error) {
      // Storage forgets an upload once it is complete. The object is there when
      // another request was faster, or one stopped before it saved the file.
      if (!(await this.storageProvider.hasObject(storageUpload.key))) {
        // Or it is gone because the user aborted the upload meanwhile.
        await this.openUploadsService.require(upload.userId, upload.id);

        throw error;
      }
    }
  }

  private async joinParts(
    upload: Upload,
    storageUpload: StorageUpload,
  ): Promise<void> {
    const parts = await this.storageProvider.listParts(storageUpload);
    const missingParts = findMissingParts(upload, parts);

    if (missingParts.length > 0) {
      throw new AppException(
        HttpStatus.CONFLICT,
        ErrorCode.UploadIncomplete,
        'Send the parts in the details first.',
        missingParts.map(String),
      );
    }

    await this.storageProvider.completeUpload(storageUpload, parts);
  }
}

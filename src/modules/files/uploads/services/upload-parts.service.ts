import { HttpStatus, Injectable } from '@nestjs/common';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import { StorageProvider } from '../../../storage/providers/storage.provider.js';
import type { SignedPart } from '../../../storage/types/storage-part.type.js';
import { PART_URL_LIFETIME_SECONDS } from '../constants/upload.constant.js';
import type { Upload } from '../entities/upload.entity.js';
import { countParts } from '../utilities/count-parts.utility.js';
import { getFileKey } from '../../data/utilities/get-file-key.utility.js';
import { getPartSize } from '../utilities/get-part-size.utility.js';
import { OpenUploadsService } from './open-uploads.service.js';

@Injectable()
export class UploadPartsService {
  constructor(
    private readonly openUploadsService: OpenUploadsService,
    private readonly storageProvider: StorageProvider,
  ) {}

  async sign(
    userId: string,
    uploadId: string,
    partNumbers: number[],
  ): Promise<SignedPart[]> {
    const upload = await this.openUploadsService.require(userId, uploadId);
    const partCount = countParts(upload.sizeBytes, upload.partSizeBytes);

    if (partNumbers.some((partNumber) => partNumber > partCount)) {
      throw new AppException(
        HttpStatus.BAD_REQUEST,
        ErrorCode.PartNotFound,
        `The upload has ${partCount.toString()} parts.`,
      );
    }

    return this.signForUpload(upload, partNumbers);
  }

  signForUpload(upload: Upload, partNumbers: number[]): Promise<SignedPart[]> {
    return this.storageProvider.signParts(
      { key: getFileKey(upload.id), uploadId: upload.storageUploadId },
      partNumbers.map((partNumber) => ({
        partNumber,
        sizeBytes: getPartSize(upload, partNumber),
      })),
      PART_URL_LIFETIME_SECONDS,
    );
  }
}

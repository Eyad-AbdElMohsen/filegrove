import { HttpStatus, Injectable } from '@nestjs/common';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import { StorageProvider } from '../../../storage/providers/storage.provider.js';
import type { Node } from '../../data/entities/node.entity.js';
import { getFileKey } from '../../data/utilities/get-file-key.utility.js';
import { getZipKey } from '../../data/utilities/get-zip-key.utility.js';
import { matchesMimeType } from '../../data/utilities/matches-mime-type.utility.js';
import { createNotAFileException } from '../../permissions/utilities/create-not-a-file-exception.utility.js';
import {
  DOWNLOAD_URL_LIFETIME_SECONDS,
  PREVIEWABLE_MIME_TYPES,
  TEXT_MIME_TYPE,
  TEXT_PREVIEW_CONTENT_TYPE,
} from '../constants/download.constant.js';
import { Disposition } from '../enums/disposition.enum.js';
import type { FileUrl } from '../types/file-url.type.js';
import { createContentDisposition } from '../utilities/create-content-disposition.utility.js';

/** Signs URLs to files in storage. Permissions are the caller's job. */
@Injectable()
export class FileUrlsService {
  constructor(private readonly storageProvider: StorageProvider) {}

  async create(
    { name, fileId, mimeType }: Node,
    disposition: Disposition,
  ): Promise<FileUrl> {
    if (!fileId || !mimeType) {
      throw createNotAFileException();
    }

    const contentType =
      disposition === Disposition.Inline
        ? this.getPreviewContentType(mimeType)
        : mimeType;

    return this.sign(getFileKey(fileId), contentType, name, disposition);
  }

  createForZip(fileId: string, fileName: string): Promise<FileUrl> {
    return this.sign(
      getZipKey(fileId),
      'application/zip',
      fileName,
      Disposition.Attachment,
    );
  }

  private async sign(
    key: string,
    contentType: string,
    fileName: string,
    disposition: Disposition,
  ): Promise<FileUrl> {
    const expiresAt = new Date(
      Date.now() + DOWNLOAD_URL_LIFETIME_SECONDS * 1000,
    );
    const url = await this.storageProvider.signDownload(
      key,
      {
        contentType,
        contentDisposition: createContentDisposition(disposition, fileName),
      },
      DOWNLOAD_URL_LIFETIME_SECONDS,
    );

    return { url, expiresAt };
  }

  private getPreviewContentType(mimeType: string): string {
    const isPreviewable = PREVIEWABLE_MIME_TYPES.some((pattern) =>
      matchesMimeType(mimeType, pattern),
    );

    if (!isPreviewable) {
      throw new AppException(
        HttpStatus.BAD_REQUEST,
        ErrorCode.PreviewNotAvailable,
        'Files of this type cannot be shown, only downloaded.',
      );
    }

    return matchesMimeType(mimeType, TEXT_MIME_TYPE)
      ? TEXT_PREVIEW_CONTENT_TYPE
      : mimeType;
  }
}

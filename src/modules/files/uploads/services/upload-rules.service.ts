import { HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import { EnvironmentConfig } from '../../../../config/environment/environment.config.js';
import type { NewUpload } from '../types/new-upload.type.js';
import { matchesMimeType } from '../../data/utilities/matches-mime-type.utility.js';

/** The limits that whoever runs the service sets for uploads. */
@Injectable()
export class UploadRulesService {
  constructor(
    private readonly config: ConfigService<EnvironmentConfig, true>,
  ) {}

  assertAllowed({ mimeType, sizeBytes }: NewUpload): void {
    const maxSizeBytes = this.config.get('UPLOAD_MAX_FILE_SIZE_BYTES', {
      infer: true,
    });
    const allowedTypes = this.config.get('UPLOAD_ALLOWED_MIME_TYPES', {
      infer: true,
    });

    if (sizeBytes > maxSizeBytes) {
      throw new AppException(
        HttpStatus.PAYLOAD_TOO_LARGE,
        ErrorCode.FileTooLarge,
        `The file is larger than ${String(maxSizeBytes)} bytes.`,
      );
    }

    if (
      allowedTypes.length > 0 &&
      !allowedTypes.some((pattern) => matchesMimeType(mimeType, pattern))
    ) {
      throw new AppException(
        HttpStatus.UNSUPPORTED_MEDIA_TYPE,
        ErrorCode.FileTypeNotAllowed,
        `Only these file types are allowed: ${allowedTypes.join(', ')}.`,
      );
    }
  }
}

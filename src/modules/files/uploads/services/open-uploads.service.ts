import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThan, Repository } from 'typeorm';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import { Upload } from '../entities/upload.entity.js';

@Injectable()
export class OpenUploadsService {
  constructor(
    @InjectRepository(Upload) private readonly uploads: Repository<Upload>,
  ) {}

  /** Only the uploader can use an upload, and only until it expires. */
  async require(userId: string, uploadId: string): Promise<Upload> {
    const upload = await this.uploads.findOneBy({
      id: uploadId,
      userId,
      expiresAt: MoreThan(new Date()),
    });

    if (!upload) {
      throw new AppException(
        HttpStatus.NOT_FOUND,
        ErrorCode.UploadNotFound,
        'Upload not found.',
      );
    }

    return upload;
  }
}

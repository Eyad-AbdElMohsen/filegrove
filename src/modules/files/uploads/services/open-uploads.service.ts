import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThan, Repository } from 'typeorm';
import { Upload } from '../entities/upload.entity.js';
import { createUploadNotFoundException } from '../utilities/create-upload-not-found-exception.utility.js';

/** Only the uploader can use an upload, and only until it expires. */
@Injectable()
export class OpenUploadsService {
  constructor(
    @InjectRepository(Upload) private readonly uploads: Repository<Upload>,
  ) {}

  find(userId: string, uploadId: string): Promise<Upload | null> {
    return this.uploads.findOneBy({
      id: uploadId,
      userId,
      expiresAt: MoreThan(new Date()),
    });
  }

  async require(userId: string, uploadId: string): Promise<Upload> {
    const upload = await this.find(userId, uploadId);

    if (!upload) {
      throw createUploadNotFoundException();
    }

    return upload;
  }
}

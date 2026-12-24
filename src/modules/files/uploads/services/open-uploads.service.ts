import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { And, Equal, LessThan, MoreThan, Repository } from 'typeorm';
import type { PageQueryDto } from '../../../../common/dtos/page-query.dto.js';
import { decodeTimeCursor } from '../../../../common/utilities/decode-time-cursor.utility.js';
import { encodeCursor } from '../../../../common/utilities/encode-cursor.utility.js';
import { Upload } from '../entities/upload.entity.js';
import type { UploadPage } from '../types/upload-page.type.js';
import { createUploadNotFoundException } from '../utilities/create-upload-not-found-exception.utility.js';

/** Only the uploader can use an upload, and only until it expires. */
@Injectable()
export class OpenUploadsService {
  constructor(
    @InjectRepository(Upload) private readonly uploads: Repository<Upload>,
  ) {}

  /** The ones that expire last come first, so roughly the newest first. */
  async list(
    userId: string,
    { cursor, limit }: PageQueryDto,
  ): Promise<UploadPage> {
    const after = cursor ? decodeTimeCursor(cursor) : undefined;
    const isOpen = MoreThan(new Date());
    const rows = await this.uploads.find({
      where: after
        ? [
            { userId, expiresAt: And(isOpen, LessThan(after.time)) },
            {
              userId,
              expiresAt: And(isOpen, Equal(after.time)),
              id: LessThan(after.id),
            },
          ]
        : { userId, expiresAt: isOpen },
      order: { expiresAt: 'DESC', id: 'DESC' },
      take: limit + 1,
    });
    const uploads = rows.slice(0, limit);
    const lastUpload = uploads.at(-1);

    return {
      uploads,
      nextCursor:
        rows.length > limit && lastUpload
          ? encodeCursor([lastUpload.expiresAt.toISOString(), lastUpload.id])
          : null,
    };
  }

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

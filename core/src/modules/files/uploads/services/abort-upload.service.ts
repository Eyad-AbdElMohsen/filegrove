import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CloseUploadsQuery } from '../queries/close-uploads.query.js';
import { createUploadNotFoundException } from '../utilities/create-upload-not-found-exception.utility.js';

@Injectable()
export class AbortUploadService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly closeUploadsQuery: CloseUploadsQuery,
  ) {}

  async abort(userId: string, uploadId: string): Promise<void> {
    const isClosed = await this.closeUploadsQuery.closeOne(
      this.dataSource.manager,
      userId,
      uploadId,
    );

    if (!isClosed) {
      throw createUploadNotFoundException();
    }
  }
}

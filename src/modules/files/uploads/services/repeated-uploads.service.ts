import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { Upload } from '../entities/upload.entity.js';
import type { NewUpload } from '../types/new-upload.type.js';
import { createRequestIdUsedException } from '../utilities/create-request-id-used-exception.utility.js';
import { isSameUpload } from '../utilities/is-same-upload.utility.js';

/** Recognizes a request that a client sends again because no answer arrived. */
@Injectable()
export class RepeatedUploadsService {
  /**
   * Returns the upload that an earlier request started. Requests with the same
   * id wait until the transaction ends, so it must also save the upload.
   */
  async findEarlier(
    manager: EntityManager,
    newUpload: NewUpload,
  ): Promise<Upload | null> {
    const { userId, requestId } = newUpload;

    if (!requestId) {
      return null;
    }

    await manager.query(
      `SELECT pg_advisory_xact_lock(hashtextextended('upload:' || $1 || $2, 0))`,
      [userId, requestId],
    );

    const upload = await manager.findOneBy(Upload, { userId, requestId });

    if (!upload) {
      return null;
    }

    // An expired upload keeps its request id until the cleanup job runs.
    if (upload.expiresAt <= new Date() || !isSameUpload(upload, newUpload)) {
      throw createRequestIdUsedException();
    }

    return upload;
  }
}

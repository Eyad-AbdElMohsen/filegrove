import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';

/**
 * Ends uploads that will not become files. That frees their space at once, and
 * leaves their bytes to the storage cleanup job.
 */
@Injectable()
export class CloseUploadsQuery {
  /** Returns whether the user had this upload. */
  async closeOne(
    manager: EntityManager,
    userId: string,
    uploadId: string,
  ): Promise<boolean> {
    const rows = await manager.query<{ fileId: string }[]>(
      `WITH "closed" AS (
         DELETE FROM "uploads"
         WHERE "id" = $1 AND "userId" = $2
         RETURNING "id", "storageUploadId"
       )
       INSERT INTO "storageDeletions" ("fileId", "storageUploadId")
       SELECT "id", "storageUploadId" FROM "closed"
       RETURNING "fileId"`,
      [uploadId, userId],
    );

    return rows.length > 0;
  }

  async closeExpired(manager: EntityManager): Promise<void> {
    await manager.query(
      `WITH "closed" AS (
         DELETE FROM "uploads"
         WHERE "expiresAt" < now()
         RETURNING "id", "storageUploadId"
       )
       INSERT INTO "storageDeletions" ("fileId", "storageUploadId")
       SELECT "id", "storageUploadId" FROM "closed"`,
    );
  }
}

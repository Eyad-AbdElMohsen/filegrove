import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';

@Injectable()
export class ExpireDownloadsQuery {
  /** Removes old zips and leaves their bytes to the storage cleanup job. */
  async execute(manager: EntityManager): Promise<void> {
    await manager.query(
      `WITH "expired" AS (
         DELETE FROM "downloads" WHERE "expiresAt" < now() RETURNING "fileId"
       )
       INSERT INTO "storageDeletions" ("fileId", "isZip")
       SELECT "fileId", true FROM "expired" WHERE "fileId" IS NOT NULL`,
    );
  }
}

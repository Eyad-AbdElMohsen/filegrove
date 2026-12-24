import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import type { StorageUsage } from '../types/storage-usage.type.js';

@Injectable()
export class StorageUsageQuery {
  async execute(manager: EntityManager, userId: string): Promise<StorageUsage> {
    // One statement sees one moment. An upload that completes meanwhile counts
    // either as reserved or as used, never as both or none.
    const [usage] = await manager.query<StorageUsage[]>(
      `SELECT "storageLimitBytes" AS "limitBytes",
              (
                SELECT COALESCE(sum("sizeBytes"), 0)::bigint
                FROM "nodes"
                WHERE "ownerId" = $1 AND "type" = 'file'
              ) AS "usedBytes",
              (
                SELECT COALESCE(sum("sizeBytes"), 0)::bigint
                FROM "uploads"
                WHERE "payerId" = $1
              ) AS "reservedBytes"
       FROM "users"
       WHERE "id" = $1`,
      [userId],
    );

    if (!usage) {
      throw new Error(`User ${userId} does not exist`);
    }

    return usage;
  }
}

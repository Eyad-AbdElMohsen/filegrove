import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';

@Injectable()
export class LockDrivesQuery {
  /** Waits for the lock of each drive, always in the same order. */
  async execute(manager: EntityManager, treeOwnerIds: string[]): Promise<void> {
    // MATERIALIZED sorts first, so two requests cannot wait for each other.
    await manager.query(
      `WITH "drives" AS MATERIALIZED (
         SELECT DISTINCT "id" FROM unnest($1::uuid[]) AS "id" ORDER BY "id"
       )
       SELECT pg_advisory_xact_lock(hashtextextended('drive:' || "id"::text, 0))
       FROM "drives"`,
      [treeOwnerIds],
    );
  }
}

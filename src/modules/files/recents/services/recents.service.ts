import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';

@Injectable()
export class RecentsService {
  /** Puts the file at the top of the user's recent section. */
  async record(
    manager: EntityManager,
    userId: string,
    nodeId: string,
  ): Promise<void> {
    // The row lock waits for a delete that is running, and then finds nothing.
    // Without it, the foreign key would fail the request.
    await manager.query(
      `INSERT INTO "nodeRecents" ("userId", "nodeId", "usedAt")
       SELECT $1, "id", clock_timestamp()
       FROM (SELECT "id" FROM "nodes" WHERE "id" = $2 FOR KEY SHARE) AS "node"
       ON CONFLICT ("userId", "nodeId")
       DO UPDATE SET "usedAt" = EXCLUDED."usedAt"`,
      [userId, nodeId],
    );
  }
}

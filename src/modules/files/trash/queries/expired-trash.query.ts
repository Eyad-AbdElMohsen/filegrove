import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';

@Injectable()
export class ExpiredTrashQuery {
  /** Returns ids of the oldest items trashed before a moment. */
  async findIds(
    manager: EntityManager,
    trashedBefore: Date,
    limit: number,
  ): Promise<string[]> {
    const rows = await manager.query<{ id: string }[]>(
      `SELECT "id"
       FROM "nodes"
       WHERE "trashedAt" < $1
       ORDER BY "trashedAt"
       LIMIT $2`,
      [trashedBefore, limit],
    );

    return rows.map(({ id }) => id);
  }

  /** Keeps only the ids that are still expired. */
  async filterIds(
    manager: EntityManager,
    trashedBefore: Date,
    nodeIds: string[],
  ): Promise<string[]> {
    const rows = await manager.query<{ id: string }[]>(
      `SELECT "id"
       FROM "nodes"
       WHERE "trashedAt" < $1 AND "id" = ANY($2::uuid[])`,
      [trashedBefore, nodeIds],
    );

    return rows.map(({ id }) => id);
  }
}

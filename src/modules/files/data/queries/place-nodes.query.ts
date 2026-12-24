import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import type { NodePlacement } from '../types/node-placement.type.js';

@Injectable()
export class PlaceNodesQuery {
  /** Sets the parent and name of many nodes in one statement. */
  async execute(
    manager: EntityManager,
    parentId: string | null,
    placements: NodePlacement[],
  ): Promise<void> {
    await manager.query(
      `UPDATE "nodes"
       SET "parentId" = $1, "name" = "placement"."name", "updatedAt" = now()
       FROM unnest($2::uuid[], $3::text[]) AS "placement" ("id", "name")
       WHERE "nodes"."id" = "placement"."id"`,
      [
        parentId,
        placements.map(({ id }) => id),
        placements.map(({ name }) => name),
      ],
    );
  }
}

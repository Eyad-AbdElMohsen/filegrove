import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import type { NodePlacement } from '../types/node-placement.type.js';

@Injectable()
export class PlaceNodesQuery {
  /** Sets the drive, parent and name of many nodes in one statement. */
  async execute(
    manager: EntityManager,
    placements: NodePlacement[],
  ): Promise<void> {
    await manager.query(
      `UPDATE "nodes"
       SET "treeOwnerId" = "placement"."treeOwnerId",
           "parentId" = "placement"."parentId",
           "containerId" =
             COALESCE("placement"."parentId", "placement"."treeOwnerId"),
           "name" = "placement"."name",
           "updatedAt" = now()
       FROM unnest($1::uuid[], $2::uuid[], $3::uuid[], $4::text[])
            AS "placement" ("id", "treeOwnerId", "parentId", "name")
       WHERE "nodes"."id" = "placement"."id"`,
      [
        placements.map(({ id }) => id),
        placements.map(({ treeOwnerId }) => treeOwnerId),
        placements.map(({ parentId }) => parentId),
        placements.map(({ name }) => name),
      ],
    );
  }
}

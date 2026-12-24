import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import type { NamedNode } from '../types/named-node.type.js';
import type { NodeLocation } from '../types/node-location.type.js';

@Injectable()
export class SiblingNamesQuery {
  /** Tells whether any of the names is already used in the folder. */
  async hasAny(
    manager: EntityManager,
    { treeOwnerId, parentId }: NodeLocation,
    nodes: NamedNode[],
  ): Promise<boolean> {
    const [row] = await manager.query<[{ hasAny: boolean }]>(
      `SELECT EXISTS (
         SELECT 1
         FROM unnest($3::text[], $4::text[]) AS "wanted" ("type", "name")
         JOIN "nodes" USING ("type", "name")
         WHERE "treeOwnerId" = $1
           AND ("parentId" = $2 OR ($2::uuid IS NULL AND "parentId" IS NULL))
       ) AS "hasAny"`,
      [
        treeOwnerId,
        parentId,
        nodes.map(({ type }) => type),
        nodes.map(({ name }) => name),
      ],
    );

    return row.hasAny;
  }

  async findAll(
    manager: EntityManager,
    { treeOwnerId, parentId }: NodeLocation,
    excludedNodeId: string | null,
  ): Promise<NamedNode[]> {
    return manager.query<NamedNode[]>(
      `SELECT "type", "name"
       FROM "nodes"
       WHERE "treeOwnerId" = $1
         AND ("parentId" = $2 OR ($2::uuid IS NULL AND "parentId" IS NULL))
         AND "id" IS DISTINCT FROM $3`,
      [treeOwnerId, parentId, excludedNodeId],
    );
  }
}

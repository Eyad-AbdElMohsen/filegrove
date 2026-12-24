import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import type { ContainedNode } from '../types/contained-node.type.js';

@Injectable()
export class SiblingNamesQuery {
  /**
   * Returns every name in the containers where a wanted name is taken or wanted
   * twice, and nothing when there is no such conflict. The excluded node is
   * ignored.
   */
  async execute(
    manager: EntityManager,
    wantedNodes: ContainedNode[],
    excludedNodeId: string | null,
  ): Promise<ContainedNode[]> {
    // The list of a container can be long, so only containers with a conflict
    // are read. The first step is one index lookup per wanted name.
    return manager.query<ContainedNode[]>(
      `WITH "conflicts" AS (
         SELECT DISTINCT "containerId", "type"
         FROM (
           SELECT "containerId", "type", "name", count(*) AS "requests"
           FROM unnest($1::uuid[], $2::text[], $3::text[])
                AS "input" ("containerId", "type", "name")
           GROUP BY "containerId", "type", "name"
         ) AS "wanted"
         WHERE "requests" > 1 OR EXISTS (
           SELECT 1
           FROM "nodes"
           WHERE "nodes"."containerId" = "wanted"."containerId"
             AND "nodes"."type" = "wanted"."type"
             AND "nodes"."name" = "wanted"."name"
             AND "nodes"."trashedAt" IS NULL
         )
       )
       SELECT "containerId", "type", "name"
       FROM "conflicts"
       JOIN "nodes" USING ("containerId", "type")
       WHERE "nodes"."trashedAt" IS NULL
         AND "nodes"."id" IS DISTINCT FROM $4`,
      [
        wantedNodes.map(({ containerId }) => containerId),
        wantedNodes.map(({ type }) => type),
        wantedNodes.map(({ name }) => name),
        excludedNodeId,
      ],
    );
  }
}

import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import type { Node } from '../entities/node.entity.js';
import { NodeType } from '../enums/node-type.enum.js';
import type { NamedNode } from '../types/named-node.type.js';
import type { FolderPageRequest } from '../types/folder-page-request.type.js';

/** Sorts before every node, because folders come first. */
const LISTING_START: NamedNode = { type: NodeType.Folder, name: '' };

@Injectable()
export class FolderPageQuery {
  /** Lists what is directly in a container: folders first, then by name. */
  async execute(
    manager: EntityManager,
    { containerId, ownerId, after = LISTING_START, limit }: FolderPageRequest,
  ): Promise<Node[]> {
    // Two index seeks: the rest of the current type, then the types after it.
    // One combined condition would read every row before the cursor again.
    return manager.query<Node[]>(
      `WITH "children" AS NOT MATERIALIZED (
         SELECT *
         FROM "nodes"
         WHERE "containerId" = $1
           AND "trashedAt" IS NULL
           AND ($2::uuid IS NULL OR "ownerId" = $2)
       )
       (
         SELECT * FROM "children"
         WHERE "type" = $3 AND "name" > $4
         ORDER BY "name"
         LIMIT $5
       )
       UNION ALL
       (
         SELECT * FROM "children"
         WHERE "type" < $3
         ORDER BY "type" DESC, "name"
         LIMIT $5
       )
       ORDER BY "type" DESC, "name"
       LIMIT $5`,
      [containerId, ownerId ?? null, after.type, after.name, limit],
    );
  }
}

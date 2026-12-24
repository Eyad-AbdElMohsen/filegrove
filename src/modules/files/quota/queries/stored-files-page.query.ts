import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import type { Node } from '../../data/entities/node.entity.js';
import { SortOrder } from '../enums/sort-order.enum.js';
import type { SizePosition } from '../types/size-position.type.js';

const LARGEST_FIRST_SQL = `
  SELECT *
  FROM "nodes"
  WHERE "ownerId" = $1 AND "type" = 'file'
    AND ($2::bigint IS NULL OR ("sizeBytes", "id") < ($2, $3::uuid))
  ORDER BY "sizeBytes" DESC, "id" DESC
  LIMIT $4`;

const SMALLEST_FIRST_SQL = `
  SELECT *
  FROM "nodes"
  WHERE "ownerId" = $1 AND "type" = 'file'
    AND ($2::bigint IS NULL OR ("sizeBytes", "id") > ($2, $3::uuid))
  ORDER BY "sizeBytes", "id"
  LIMIT $4`;

@Injectable()
export class StoredFilesPageQuery {
  /** Lists every file the user owns, wherever it is, by size. */
  execute(
    manager: EntityManager,
    userId: string,
    order: SortOrder,
    after: SizePosition | undefined,
    limit: number,
  ): Promise<Node[]> {
    return manager.query<Node[]>(
      order === SortOrder.Descending ? LARGEST_FIRST_SQL : SMALLEST_FIRST_SQL,
      [userId, after?.sizeBytes ?? null, after?.nodeId ?? null, limit],
    );
  }
}

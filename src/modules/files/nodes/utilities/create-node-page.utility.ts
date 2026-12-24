import { encodeCursor } from '../../../../common/utilities/encode-cursor.utility.js';
import type { Node } from '../../data/entities/node.entity.js';
import type { NodePage } from '../types/node-page.type.js';

/** Expects one row more than the limit when another page follows. */
export function createNodePage<Row extends Node>(
  rows: Row[],
  limit: number,
  getSortValues: (row: Row) => string[],
): NodePage {
  const nodes = rows.slice(0, limit);
  const lastNode = nodes.at(-1);
  const hasNextPage = rows.length > limit;

  return {
    nodes,
    nextCursor:
      hasNextPage && lastNode ? encodeCursor(getSortValues(lastNode)) : null,
  };
}

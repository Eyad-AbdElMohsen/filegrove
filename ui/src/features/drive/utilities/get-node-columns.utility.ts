import type { NodeColumn } from '../types/node-column.type.js';

const MEDIUM_WIDTH = 576;

const WIDE_WIDTH = 768;

const NARROW_COLUMNS: NodeColumn[] = ['name'];

const MEDIUM_COLUMNS: NodeColumn[] = ['name', 'updatedAt', 'size'];

const WIDE_COLUMNS: NodeColumn[] = ['name', 'owner', 'updatedAt', 'size'];

/**
 * A narrow table has one column, with the other facts below each name. The same
 * width gives the same array, so rows are not rendered again for nothing.
 */
export function getNodeColumns(tableWidth: number): NodeColumn[] {
  if (tableWidth < MEDIUM_WIDTH) {
    return NARROW_COLUMNS;
  }

  return tableWidth < WIDE_WIDTH ? MEDIUM_COLUMNS : WIDE_COLUMNS;
}

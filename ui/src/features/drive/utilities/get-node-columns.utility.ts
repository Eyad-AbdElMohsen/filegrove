import type { NodeColumn } from '../types/node-column.type.js';

/** In rem, so larger letters get fewer columns. */
const MEDIUM_WIDTH = 36;

const WIDE_WIDTH = 48;

const NARROW_COLUMNS: NodeColumn[] = ['name'];

const MEDIUM_COLUMNS: NodeColumn[] = ['name', 'updatedAt', 'size'];

const WIDE_COLUMNS: NodeColumn[] = ['name', 'owner', 'updatedAt', 'size'];

/**
 * A narrow table has one column, with the other facts below each name. The same
 * width gives the same array, so rows are not rendered again for nothing.
 */
export function getNodeColumns(tableWidthInRem: number): NodeColumn[] {
  if (tableWidthInRem < MEDIUM_WIDTH) {
    return NARROW_COLUMNS;
  }

  return tableWidthInRem < WIDE_WIDTH ? MEDIUM_COLUMNS : WIDE_COLUMNS;
}

import type { NodeColumn } from './node-column.type.js';

interface RowSizes {
  headingHeight: number;
  loaderHeight: number;
  rowHeight: number;
}

/** In pixels, or as a part of the room that is left. */
export interface TableSizes {
  checkboxColumn: number;
  columns: Record<NodeColumn, number | `${number}fr`>;
  compactLayout: RowSizes;
  layout: RowSizes;
  menuColumn: number;
}

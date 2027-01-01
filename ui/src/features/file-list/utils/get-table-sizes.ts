import type { NodeColumn } from '../../../shared/types.js';
import { remToPixels } from '../../../shared/utils/rem-to-pixels.js';

type RowSizes = {
  headingHeight: number;
  loaderHeight: number;
  rowHeight: number;
};

/** In pixels, or as a part of the room that is left. */
export type TableSizes = {
  checkboxColumn: number;
  columns: Record<NodeColumn, number | `${number}fr`>;
  compactLayout: RowSizes;
  layout: RowSizes;
  menuColumn: number;

  /** For the buttons that show under the pointer, beside the name. */
  quickColumn: number;
};

/** In rem. A narrow table has room for the details below the name. */
const ROW_HEIGHTS = { compact: 3.75, normal: 3.25 };

const HEADING_HEIGHT = 2.5;

const CHECKBOX_COLUMN_WIDTH = 2.75;

const MENU_COLUMN_WIDTH = 3.25;

const QUICK_COLUMN_WIDTH = 12;

/** React Aria calculates in pixels. */
export function getTableSizes(): TableSizes {
  const layout = {
    headingHeight: remToPixels(HEADING_HEIGHT),
    loaderHeight: remToPixels(ROW_HEIGHTS.normal),
    rowHeight: remToPixels(ROW_HEIGHTS.normal),
  };

  return {
    checkboxColumn: remToPixels(CHECKBOX_COLUMN_WIDTH),
    columns: {
      name: '3fr',
      owner: '1fr',
      updatedAt: remToPixels(9),
      size: remToPixels(7),
    },
    compactLayout: { ...layout, rowHeight: remToPixels(ROW_HEIGHTS.compact) },
    layout,
    menuColumn: remToPixels(MENU_COLUMN_WIDTH),
    quickColumn: remToPixels(QUICK_COLUMN_WIDTH),
  };
}

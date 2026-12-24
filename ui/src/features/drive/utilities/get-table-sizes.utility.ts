import { remToPixels } from '../../../common/utilities/rem-to-pixels.utility.js';
import type { TableSizes } from '../types/table-sizes.type.js';

/** In rem. A narrow table has room for the details below the name. */
const ROW_HEIGHTS = { compact: 3.5, normal: 2.75 };

const HEADING_HEIGHT = 2.25;

const CHECKBOX_COLUMN_WIDTH = 2.75;

const MENU_COLUMN_WIDTH = 3.25;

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
  };
}

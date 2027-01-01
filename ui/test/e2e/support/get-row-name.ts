import type { Locator } from '@playwright/test';

/**
 * The part of a row to click or drag. The middle of the row gets buttons when
 * the pointer is on it, and a click there can hit one of them.
 */
export function getRowName(row: Locator): Locator {
  return row.getByRole('rowheader');
}

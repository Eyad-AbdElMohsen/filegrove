import type { DriveClient } from '@filegrove/sdk';
import { MAX_ITEMS_PER_CHANGE } from '../../items/index.js';

/** The most items that core lists in one request. */
const PAGE_SIZE = 100;

/**
 * Deletes or restores everything in the trash, also what is not on screen yet.
 * Core takes a limited number of items at once. Deleting a folder also takes
 * what was in the trash by itself, so the rest is listed again each time.
 */
export async function changeWholeTrash(
  drive: DriveClient,
  action: 'delete' | 'restore',
): Promise<void> {
  const nodeIds = await listTrashedIds(drive, []);

  if (nodeIds.length === 0) {
    return;
  }

  await drive.nodes[action](nodeIds);

  // Fewer than that were all of them.
  if (nodeIds.length === MAX_ITEMS_PER_CHANGE) {
    await changeWholeTrash(drive, action);
  }
}

async function listTrashedIds(
  drive: DriveClient,
  knownIds: string[],
  cursor?: string,
): Promise<string[]> {
  const { items, nextCursor } = await drive.nodes.list({
    cursor,
    limit: PAGE_SIZE,
    section: 'trash',
  });
  const nodeIds = [...knownIds, ...items.map(({ id }) => id)];

  return nextCursor === null || nodeIds.length >= MAX_ITEMS_PER_CHANGE
    ? nodeIds.slice(0, MAX_ITEMS_PER_CHANGE)
    : listTrashedIds(drive, nodeIds, nextCursor);
}

import type { Messages } from '../../../messages/types.js';
import type { FilegroveLocation } from '../../../shared/types.js';

/** What to say when a place has no items. */
export function getEmptyText(
  { folderId, search, section }: FilegroveLocation,
  messages: Messages,
): string {
  if (search) {
    return messages.emptySearch;
  }

  return folderId ? messages.emptyFolder : messages.emptySections[section];
}

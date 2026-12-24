import type { Messages } from '../../../i18n/types/messages.type.js';
import type { FilegroveLocation } from '../../../types/filegrove-location.type.js';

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

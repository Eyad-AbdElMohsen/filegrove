import type { Messages } from '../../../messages/types.js';
import type { FilegroveLocation } from '../../../shared/types.js';

/** The name of the place on screen. */
export function getPathTitle(
  { folderId, search, section }: FilegroveLocation,
  /** Undefined until it is loaded. */
  folderName: string | undefined,
  messages: Messages,
): string {
  if (search) {
    return messages.searchResults(search);
  }

  return folderId ? (folderName ?? messages.folder) : messages[section];
}

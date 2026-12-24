import type { FilegroveLocation } from '../../../types/filegrove-location.type.js';

/** The same text for the same place, because an app can pass a new object. */
export function getPlace({
  folderId,
  search,
  section,
}: FilegroveLocation): string {
  return JSON.stringify([section, folderId, search]);
}

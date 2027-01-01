import type { FilegroveLocation } from '../../../shared/types.js';

/** The same text for the same place, because an app can pass a new object. */
export function getPlace({
  folderId,
  search,
  section,
}: FilegroveLocation): string {
  return JSON.stringify([section, folderId, search]);
}

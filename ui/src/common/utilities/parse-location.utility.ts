import type { FilegroveLocation } from '../../types/filegrove-location.type.js';
import { SECTIONS } from '../constants/sections.constant.js';

/** Reads the open place from the address of the page. See `setLocation`. */
export function parseLocation(parameters: URLSearchParams): FilegroveLocation {
  const name = parameters.get('section');

  return {
    // Anyone can change the address, so it can hold anything.
    section: SECTIONS.find((section) => section === name) ?? 'myFiles',
    folderId: parameters.get('folderId') ?? undefined,
    search: parameters.get('search') ?? undefined,
  };
}

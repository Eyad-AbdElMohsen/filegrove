import type { FilegroveLocation, Section } from '../../../shared/types.js';

/** The section to mark in the menu. A search looks in all of them. */
export function getCurrentSection({
  search,
  section,
}: FilegroveLocation): Section | null {
  return search ? null : section;
}

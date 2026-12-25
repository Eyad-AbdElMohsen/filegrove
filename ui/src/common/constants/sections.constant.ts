import type { Section } from '../../types/filegrove-location.type.js';

/** Every section, in the order of the menu. */
export const SECTIONS = [
  'myFiles',
  'recent',
  'sharedWithMe',
  'starred',
  'trash',
  'storage',
] as const satisfies Section[];

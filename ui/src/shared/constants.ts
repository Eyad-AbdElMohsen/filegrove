import type { Section } from './types.js';

/** Every section, in the order of the menu. */
export const SECTIONS = [
  'myFiles',
  'recent',
  'sharedWithMe',
  'starred',
  'trash',
  'storage',
] as const satisfies Section[];

/** Finds who is signed in. */
export const SESSION_KEY = ['session'];

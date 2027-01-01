import { ARABIC } from './arabic.js';
import { ENGLISH } from './english.js';
import type { Locale, Messages } from './types.js';

export const MESSAGES: Record<Locale, Messages> = { en: ENGLISH, ar: ARABIC };

export const DIRECTIONS: Record<Locale, 'ltr' | 'rtl'> = {
  en: 'ltr',
  ar: 'rtl',
};

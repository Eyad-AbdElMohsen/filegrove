import type { Locale, Messages } from '../types/messages.type.js';
import { ARABIC } from './arabic.constant.js';
import { ENGLISH } from './english.constant.js';

export const MESSAGES: Record<Locale, Messages> = { en: ENGLISH, ar: ARABIC };

export const DIRECTIONS: Record<Locale, 'ltr' | 'rtl'> = {
  en: 'ltr',
  ar: 'rtl',
};

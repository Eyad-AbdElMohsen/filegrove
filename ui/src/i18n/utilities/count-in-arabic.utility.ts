import type { ArabicCountForms } from '../types/arabic-count-forms.type.js';

const PLURAL_RULES = new Intl.PluralRules('ar');

export function countInArabic(count: number, forms: ArabicCountForms): string {
  const form = PLURAL_RULES.select(count);

  if (form === 'one' || form === 'two') {
    return forms[form];
  }

  const noun = form === 'zero' ? forms.other : forms[form];

  return `${count.toLocaleString('ar')} ${noun}`;
}

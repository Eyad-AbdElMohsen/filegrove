import { expect, test } from 'vitest';
import type { ShareLinkValues } from '../types.js';
import { checkShareLinkValues } from './check-share-link-values.js';

const TODAY = '2026-06-15';

const NEW_LINK: ShareLinkValues = {
  allowDownload: true,
  lastDay: null,
  password: null,
};

const OLD_LINK: ShareLinkValues = {
  allowDownload: true,
  lastDay: '2026-06-01',
  password: '',
};

test('allows a link without a password and a last day', () => {
  expect(
    checkShareLinkValues(NEW_LINK, { firstValues: NEW_LINK, today: TODAY }),
  ).toEqual({ firstDay: TODAY, isDayAllowed: true, isPasswordAllowed: true });
});

test('refuses a short password and a day that is over', () => {
  const values = { ...NEW_LINK, lastDay: '2026-06-14', password: 'abc' };

  expect(
    checkShareLinkValues(values, { firstValues: NEW_LINK, today: TODAY }),
  ).toEqual({ firstDay: TODAY, isDayAllowed: false, isPasswordAllowed: false });
});

test('refuses an empty password for a link that has none', () => {
  const values = { ...NEW_LINK, password: '' };

  expect(
    checkShareLinkValues(values, { firstValues: NEW_LINK, today: TODAY })
      .isPasswordAllowed,
  ).toBe(false);
});

test('lets an old link keep its password and its day', () => {
  expect(
    checkShareLinkValues(OLD_LINK, { firstValues: OLD_LINK, today: TODAY }),
  ).toEqual({
    firstDay: '2026-06-01',
    isDayAllowed: true,
    isPasswordAllowed: true,
  });
});

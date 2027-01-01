import type { ShareLink, ShareLinkChanges } from '@filegrove/sdk';
import type { ShareLinkValues } from '../types.js';
import { getEndOfDay, toCalendarDay } from './calendar-day.js';

/**
 * Leaves out what stays the same. Core ends the current visits when it gets a
 * password or an end, and someone else may have changed the rest meanwhile.
 */
export function createShareLinkBody(
  { allowDownload, lastDay, password }: ShareLinkValues,
  link: ShareLink | null,
): ShareLinkChanges {
  const currentDay = link?.expiresAt
    ? toCalendarDay(new Date(link.expiresAt))
    : null;

  return {
    ...(allowDownload !== link?.allowDownload && { allowDownload }),
    ...(!isPasswordKept(password, link) && { password }),
    ...(lastDay !== currentDay && {
      expiresAt: lastDay && getEndOfDay(lastDay).toISOString(),
    }),
  };
}

function isPasswordKept(
  password: string | null,
  link: ShareLink | null,
): boolean {
  return password === null ? !link?.hasPassword : password === '';
}

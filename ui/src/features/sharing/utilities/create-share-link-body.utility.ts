import type { Schemas } from '../../../api/types/api-client.type.js';
import type { ShareLinkValues } from '../types/share-link-values.type.js';
import { getEndOfDay, toCalendarDay } from './calendar-day.utility.js';

/**
 * Leaves out what stays the same. Core ends the current visits when it gets a
 * password or an end, and someone else may have changed the rest meanwhile.
 */
export function createShareLinkBody(
  { allowDownload, lastDay, password }: ShareLinkValues,
  link: Schemas['ShareLinkResponseDto'] | null,
): Schemas['UpdateShareLinkDto'] {
  const currentDay = link?.expiresAt
    ? toCalendarDay(new Date(link.expiresAt))
    : null;
  const keepsPassword =
    password === null ? !link?.hasPassword : password === '';

  return {
    ...(allowDownload !== link?.allowDownload && { allowDownload }),
    ...(!keepsPassword && { password }),
    ...(lastDay !== currentDay && {
      expiresAt: lastDay && getEndOfDay(lastDay).toISOString(),
    }),
  };
}

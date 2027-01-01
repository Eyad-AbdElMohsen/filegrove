import { PASSWORD_LENGTH } from '../constants.js';
import type { ShareLinkValues } from '../types.js';

type ShareLinkCheck = {
  /** The first day that the user can choose. */
  firstDay: string;
  isDayAllowed: boolean;
  isPasswordAllowed: boolean;
};

/** Decides whether core would take what the user has chosen. */
export function checkShareLinkValues(
  { lastDay, password }: ShareLinkValues,
  { firstValues, today }: { firstValues: ShareLinkValues; today: string },
): ShareLinkCheck {
  // An empty password at the start stands for the one that the link has.
  const isPasswordKept = password === '' && firstValues.password === '';
  // The day of an old link can stay, even when it is over.
  const isDayKept = lastDay === firstValues.lastDay;

  return {
    firstDay: getFirstDay(firstValues.lastDay, today),
    isDayAllowed: lastDay === null || isDayKept || lastDay >= today,
    isPasswordAllowed:
      password === null ||
      isPasswordKept ||
      password.length >= PASSWORD_LENGTH.min,
  };
}

function getFirstDay(lastDay: string | null, today: string): string {
  return lastDay && lastDay < today ? lastDay : today;
}

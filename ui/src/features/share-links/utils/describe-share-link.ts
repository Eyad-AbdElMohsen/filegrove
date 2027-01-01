import type { ShareLink } from '@filegrove/sdk';
import type { Messages } from '../../../messages/types.js';

/** The name of a share link, and what the user should know about it. */
export function describeShareLink(
  link: ShareLink,
  messages: Messages,
  locale: string,
): { facts: string[]; name: string } {
  const createdAt = new Date(link.createdAt).toLocaleString(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const facts = [
    !link.isActive && messages.linkInactive,
    link.expiresAt && messages.linkUntil(formatDay(link.expiresAt, locale)),
    link.hasPassword && messages.linkHasPassword,
    !link.allowDownload && messages.linkOnlyShows,
  ];

  return {
    facts: facts.filter((fact) => typeof fact === 'string'),
    // The time tells links of the same day apart.
    name: messages.shareLinkFrom(createdAt),
  };
}

function formatDay(date: string, locale: string): string {
  return new Date(date).toLocaleDateString(locale, { dateStyle: 'medium' });
}

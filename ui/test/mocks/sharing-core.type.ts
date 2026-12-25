import type { LinkAccess, Member, ShareLink } from '@filegrove/sdk';

/** Who can open `plan.pdf`. A test changes it, and so do the requests. */
export interface SharingCore {
  /** What was sent, such as `PUT grants/ali {"role":"viewer"}`. */
  changes: string[];
  linkAccess: LinkAccess;
  links: ShareLink[];
  members: Member[];
}

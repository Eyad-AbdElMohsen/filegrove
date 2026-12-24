import type { Schemas } from '../../src/api/types/api-client.type.js';

/** Who can open `plan.pdf`. A test changes it, and so do the requests. */
export interface SharingCore {
  /** What was sent, such as `PUT grants/ali {"role":"viewer"}`. */
  changes: string[];
  linkAccess: Schemas['LinkAccessResponseDto'];
  links: Schemas['ShareLinkResponseDto'][];
  members: Schemas['MemberResponseDto'][];
}

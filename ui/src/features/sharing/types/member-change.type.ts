import type { ShareInput } from '@filegrove/sdk';

/** Gives someone a role, or takes it away with null. */
export interface MemberChange {
  userId: string;
  role: ShareInput['role'] | null;
}

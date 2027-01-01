import type { ShareInput } from '@filegrove/sdk';

/** Gives someone a role, or takes it away with null. */
export type MemberChange = {
  userId: string;
  role: ShareInput['role'] | null;
};

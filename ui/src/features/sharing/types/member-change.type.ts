import type { Schemas } from '../../../api/types/api-client.type.js';

/** Gives someone a role, or takes it away with null. */
export interface MemberChange {
  externalId: string;
  role: Schemas['SetGrantDto']['role'] | null;
}

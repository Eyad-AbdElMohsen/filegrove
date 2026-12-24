import type { MemberPageRequest } from './member-page-request.type.js';

export interface NodeAccessFilter extends Partial<MemberPageRequest> {
  nodeIds: string[];
  /** Left out to find everyone. */
  userId?: string;
}

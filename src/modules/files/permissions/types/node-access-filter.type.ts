import type { MemberPageRequest } from './member-page-request.type.js';

export interface NodeAccessFilter extends Partial<MemberPageRequest> {
  nodeIds: string[];
  /** One user for each node, in the same order. Left out to find everyone. */
  userIds?: string[];
}

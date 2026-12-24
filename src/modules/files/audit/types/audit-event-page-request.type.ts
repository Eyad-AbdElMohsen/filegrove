import type { TimePosition } from '../../../../common/types/time-position.type.js';

export interface AuditEventPageRequest {
  nodeId?: string;
  after?: TimePosition;
  limit: number;
}

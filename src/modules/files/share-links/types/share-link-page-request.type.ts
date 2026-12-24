import type { TimePosition } from '../../../../common/types/time-position.type.js';

export interface ShareLinkPageRequest {
  nodeId: string;
  /** The last link of the previous page. Left out for the first page. */
  after?: TimePosition | undefined;
  limit: number;
}

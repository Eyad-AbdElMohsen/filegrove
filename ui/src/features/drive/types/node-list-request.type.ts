import type { Schemas } from '../../../api/types/api-client.type.js';

/** How to load one list of items, page by page. */
export interface NodeListRequest {
  queryKey: readonly string[];
  loadPage: (
    cursor: string | undefined,
    signal: AbortSignal,
  ) => Promise<Schemas['NodePageResponseDto']>;
}

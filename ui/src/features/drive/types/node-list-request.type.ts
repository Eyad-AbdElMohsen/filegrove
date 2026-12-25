import type { NodeView, Page, PageOptions } from '@filegrove/sdk';

/** How to load one list of items, page by page. */
export interface NodeListRequest {
  queryKey: readonly string[];
  loadPage: (options: PageOptions) => Promise<Page<NodeView>>;
}

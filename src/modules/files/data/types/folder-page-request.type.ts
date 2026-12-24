import type { NamedNode } from './named-node.type.js';
import type { NodeLocation } from './node-location.type.js';

export interface FolderPageRequest {
  location: NodeLocation;
  /** The last node of the previous page. Left out for the first page. */
  after?: NamedNode | undefined;
  limit: number;
}

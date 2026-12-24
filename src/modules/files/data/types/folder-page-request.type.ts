import type { NamedNode } from './named-node.type.js';

export interface FolderPageRequest {
  /** The folder, or the drive owner for the drive root. */
  containerId: string;
  /** Lists only the items of this user. Left out to list all items. */
  ownerId?: string | undefined;
  /** The last node of the previous page. Left out for the first page. */
  after?: NamedNode | undefined;
  limit: number;
}

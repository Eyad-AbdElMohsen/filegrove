import type { Page, PublicNode } from '@filegrove/sdk';

/** Reads what is inside of an open item. */
export interface SharedItemReader {
  getUrl: (
    fileId: string,
    disposition: 'attachment' | 'inline',
    signal: AbortSignal,
  ) => Promise<string>;

  listFolder: (
    folderId: string,
    cursor: string | undefined,
    signal: AbortSignal,
  ) => Promise<Page<PublicNode>>;

  /** Keeps what one link has shown away from the next one. */
  visitId: string;
}

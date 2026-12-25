import type { CallOptions } from '../../api/types/page.type.js';
import type { PublicNode } from '../../api/types/model.type.js';

/** The link of a node itself, or a share link with its own token. */
export type SharedLink =
  { nodeId: string; token?: undefined } | { nodeId?: undefined; token: string };

export interface VisitorClientOptions {
  /** The address of Filegrove as the browser sees it, without `/v1`. */
  apiUrl: string;
  link: SharedLink;
}

export interface OpenOptions extends CallOptions {
  password?: string;
}

export interface OpenedLink {
  node: PublicNode;
  allowDownload: boolean;
  /** After this, call `open` again. Null when it does not end. */
  expiresInSeconds: number | null;
}

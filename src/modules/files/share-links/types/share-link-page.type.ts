import type { ShareLinkDetails } from './share-link-details.type.js';

export interface ShareLinkPage {
  shareLinks: ShareLinkDetails[];
  nextCursor: string | null;
}

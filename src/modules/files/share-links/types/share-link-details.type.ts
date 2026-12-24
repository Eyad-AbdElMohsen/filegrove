import type { ShareLink } from '../entities/share-link.entity.js';

export interface ShareLinkDetails {
  shareLink: ShareLink;
  token: string;
  /** False when the link expired or its creator may no longer share. */
  isActive: boolean;
}

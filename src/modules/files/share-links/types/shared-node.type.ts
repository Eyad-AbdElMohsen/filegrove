import type { Node } from '../../data/entities/node.entity.js';
import type { ShareLink } from '../entities/share-link.entity.js';

/** What a visitor opened, and the link that lets them. */
export interface SharedNode {
  node: Node;
  shareLink: ShareLink;
}

import type { Node } from '../../data/entities/node.entity.js';
import type { ShareLink } from '../entities/share-link.entity.js';

export interface Visit {
  shareLink: ShareLink;
  /** The shared item itself. */
  node: Node;
  visitorToken: string;
}

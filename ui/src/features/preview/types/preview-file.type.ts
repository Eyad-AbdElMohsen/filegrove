import type { PublicNode } from '@filegrove/sdk';

/** A file of a user or of a visitor. */
export type PreviewFile = Pick<PublicNode, 'id' | 'mimeType' | 'name'>;

import type { Schemas } from '../../../api/types/api-client.type.js';

export interface SharedItem {
  allowDownload: boolean;

  /** How long core lets the visitor in. Null for as long as the link works. */
  expiresInSeconds: number | null;

  node: Schemas['PublicNodeResponseDto'];
}

import type { Schemas } from '../../../api/types/api-client.type.js';

/** A file of a user or of a visitor. */
export type PreviewFile = Pick<
  Schemas['PublicNodeResponseDto'],
  'id' | 'mimeType' | 'name'
>;

import type { PageOptions } from '../../api/types/page.type.js';

export interface StoredFileOptions extends PageOptions {
  /** By size. The largest first by default. */
  order?: 'asc' | 'desc';
}

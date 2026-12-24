import type { SharedItemsService } from '../services/shared-items.service.js';

/** Reads what is inside of an open item. */
export interface SharedItemReader extends Pick<
  SharedItemsService,
  'getFileUrl' | 'listFolder'
> {
  /** Keeps what one link has shown away from the next one. */
  visitId: string;
}

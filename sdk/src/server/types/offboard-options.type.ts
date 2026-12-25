import type { UserId } from '../../api/types/user-id.type.js';

export interface OffboardOptions {
  /** The id of the user who becomes the owner of everything. */
  giveFilesTo: UserId;
}

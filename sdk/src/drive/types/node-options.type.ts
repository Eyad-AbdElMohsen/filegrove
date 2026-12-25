import type { UserId } from '../../api/types/user-id.type.js';
import type { CallOptions, PageOptions } from '../../api/types/page.type.js';
import type { Role } from '../../api/types/model.type.js';

/** A folder, or a section of the drive. `myFiles` without both. */
export type NodeListOptions = PageOptions &
  (
    | { parentId?: string | null; section?: undefined }
    | {
        parentId?: undefined;
        section: 'myFiles' | 'recent' | 'sharedWithMe' | 'starred' | 'trash';
      }
  );

export interface FindOptions extends CallOptions {
  /** Finds it only inside this folder, or in the folders below it. */
  inside?: string;
}

export interface MoveInput {
  /** The id of a folder, or null for the top of the drive. */
  to: string | null;
}

export interface ShareInput {
  userId: UserId;
  role: Exclude<Role, 'owner'>;
}

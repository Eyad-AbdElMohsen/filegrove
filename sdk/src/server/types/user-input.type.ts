import type { UserToSave } from '../../api/types/model.type.js';
import type { UserId } from '../../api/types/user-id.type.js';

/** A user to create or update. */
export interface UserInput extends Omit<UserToSave, 'id'> {
  id: UserId;
}

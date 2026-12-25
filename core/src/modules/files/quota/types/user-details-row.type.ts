import type { User } from '../../../users/entities/user.entity.js';

export interface UserDetailsRow extends User {
  usedBytes: number;
  reservedBytes: number;
}

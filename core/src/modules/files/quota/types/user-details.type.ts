import type { User } from '../../../users/entities/user.entity.js';
import type { StorageUsage } from './storage-usage.type.js';

export interface UserDetails {
  user: User;
  usage: StorageUsage;
}

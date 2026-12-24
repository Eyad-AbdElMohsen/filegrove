import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { UsersService } from '../../../users/services/users.service.js';
import { StorageUsageQuery } from '../queries/storage-usage.query.js';
import type { UserDetails } from '../types/user-details.type.js';

@Injectable()
export class UserDetailsService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly usersService: UsersService,
    private readonly storageUsageQuery: StorageUsageQuery,
  ) {}

  /** Reads everything from one moment, so the limits always agree. */
  get(externalId: string): Promise<UserDetails> {
    return this.dataSource.transaction('REPEATABLE READ', async (manager) => {
      const user = await this.usersService.getByExternalId(externalId, manager);
      const usage = await this.storageUsageQuery.execute(manager, user.id);

      return { user, usage };
    });
  }
}

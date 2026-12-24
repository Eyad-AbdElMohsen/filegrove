import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { User } from '../entities/user.entity.js';
import type { UserStatus } from '../enums/user-status.enum.js';

@Injectable()
export class SetUserStatusQuery {
  constructor(private readonly dataSource: DataSource) {}

  /** Returns the row this statement wrote, or null when there is no user. */
  async execute(externalId: string, status: UserStatus): Promise<User | null> {
    // TypeORM returns the rows of an UPDATE together with their count.
    const [[user]] = await this.dataSource.query<[User[], number]>(
      `UPDATE "users"
       SET "status" = $2, "updatedAt" = now()
       WHERE "externalId" = $1
       RETURNING *`,
      [externalId, status],
    );

    return user ?? null;
  }
}

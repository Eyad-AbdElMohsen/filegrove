import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { User } from '../entities/user.entity.js';
import type { UserChanges } from '../types/user-changes.type.js';

@Injectable()
export class UpdateUserQuery {
  constructor(private readonly dataSource: DataSource) {}

  /** Returns the row this statement wrote, or null when there is no user. */
  async execute(
    externalId: string,
    { name, status, storageLimitBytes }: UserChanges,
  ): Promise<User | null> {
    // TypeORM returns the rows of an UPDATE together with their count.
    const [[user]] = await this.dataSource.query<[User[], number]>(
      `UPDATE "users"
       SET "name" = COALESCE($2, "name"),
           "status" = COALESCE($3, "status"),
           "storageLimitBytes" = COALESCE($4::bigint, "storageLimitBytes"),
           "updatedAt" = now()
       WHERE "externalId" = $1
       RETURNING *`,
      [externalId, name ?? null, status ?? null, storageLimitBytes ?? null],
    );

    return user ?? null;
  }
}

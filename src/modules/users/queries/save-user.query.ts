import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { User } from '../entities/user.entity.js';
import type { SaveUserParameters } from '../types/save-user-parameters.type.js';

@Injectable()
export class SaveUserQuery {
  constructor(private readonly dataSource: DataSource) {}

  /** One statement, so two first requests for the same user cannot collide. */
  async execute(parameters: SaveUserParameters): Promise<User> {
    const [user] = await this.dataSource.query<[User]>(
      `INSERT INTO "users" ("externalId", "name", "storageLimitBytes")
       VALUES ($1, $2, COALESCE($3::bigint, $4::bigint))
       ON CONFLICT ("externalId") DO UPDATE
       SET "name" = EXCLUDED."name",
           "storageLimitBytes" = COALESCE($3::bigint, "users"."storageLimitBytes"),
           "updatedAt" = now()
       RETURNING *`,
      [
        parameters.externalId,
        parameters.name,
        parameters.storageLimitBytes,
        parameters.defaultStorageLimitBytes,
      ],
    );

    return user;
  }
}

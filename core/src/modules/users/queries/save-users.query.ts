import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { User } from '../entities/user.entity.js';
import type { UserToSave } from '../types/user-to-save.type.js';

@Injectable()
export class SaveUsersQuery {
  constructor(private readonly dataSource: DataSource) {}

  /**
   * One statement, so two first requests for the same user cannot collide. It
   * sorts the rows, so two requests with the same users cannot block each
   * other. The external ids must be different.
   */
  execute(
    users: UserToSave[],
    defaultStorageLimitBytes: number,
  ): Promise<User[]> {
    return this.dataSource.query<User[]>(
      `WITH "input" AS (
         SELECT *
         FROM unnest($1::text[], $2::text[], $3::bigint[])
           AS "row" ("externalId", "name", "storageLimitBytes")
       )
       INSERT INTO "users" ("externalId", "name", "storageLimitBytes")
       SELECT "externalId", "name", COALESCE("storageLimitBytes", $4::bigint)
       FROM "input"
       ORDER BY "externalId"
       ON CONFLICT ("externalId") DO UPDATE
       SET "name" = EXCLUDED."name",
           "storageLimitBytes" = COALESCE(
             (
               SELECT "input"."storageLimitBytes"
               FROM "input"
               WHERE "input"."externalId" = EXCLUDED."externalId"
             ),
             "users"."storageLimitBytes"
           ),
           "updatedAt" = now()
       RETURNING *`,
      [
        users.map(({ externalId }) => externalId),
        users.map(({ name }) => name),
        users.map(({ storageLimitBytes }) => storageLimitBytes ?? null),
        defaultStorageLimitBytes,
      ],
    );
  }
}

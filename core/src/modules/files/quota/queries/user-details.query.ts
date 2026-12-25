import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { UserDetailsRow } from '../types/user-details-row.type.js';

@Injectable()
export class UserDetailsQuery {
  constructor(private readonly dataSource: DataSource) {}

  /** One statement sees one moment, so the numbers of a user always agree. */
  execute(externalIds: string[]): Promise<UserDetailsRow[]> {
    return this.dataSource.query<UserDetailsRow[]>(
      `SELECT "user".*, "used"."bytes" AS "usedBytes",
              "reserved"."bytes" AS "reservedBytes"
       FROM "users" "user"
       CROSS JOIN LATERAL (
         SELECT COALESCE(sum("sizeBytes"), 0)::bigint AS "bytes"
         FROM "nodes"
         WHERE "ownerId" = "user"."id" AND "type" = 'file'
       ) "used"
       CROSS JOIN LATERAL (
         SELECT COALESCE(sum("sizeBytes"), 0)::bigint AS "bytes"
         FROM "uploads"
         WHERE "payerId" = "user"."id"
       ) "reserved"
       WHERE "user"."externalId" = ANY($1::text[])`,
      [externalIds],
    );
  }
}

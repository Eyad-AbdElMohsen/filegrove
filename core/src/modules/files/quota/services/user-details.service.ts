import { Injectable } from '@nestjs/common';
import { createUserNotFoundException } from '../../../users/utilities/create-user-not-found-exception.utility.js';
import { UserDetailsQuery } from '../queries/user-details.query.js';
import type { UserDetails } from '../types/user-details.type.js';

@Injectable()
export class UserDetailsService {
  constructor(private readonly userDetailsQuery: UserDetailsQuery) {}

  async get(externalId: string): Promise<UserDetails> {
    const [details] = await this.find([externalId]);

    if (!details) {
      throw createUserNotFoundException();
    }

    return details;
  }

  /** Keeps the order of the ids and leaves out users that do not exist. */
  async find(externalIds: string[]): Promise<UserDetails[]> {
    const rows = await this.userDetailsQuery.execute(externalIds);
    const rowsByExternalId = new Map(rows.map((row) => [row.externalId, row]));

    return externalIds.flatMap((externalId) => {
      const row = rowsByExternalId.get(externalId);

      return row
        ? {
            user: row,
            usage: {
              limitBytes: row.storageLimitBytes,
              usedBytes: row.usedBytes,
              reservedBytes: row.reservedBytes,
            },
          }
        : [];
    });
  }
}

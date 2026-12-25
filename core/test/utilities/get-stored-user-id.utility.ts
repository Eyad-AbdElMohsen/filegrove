import type { INestApplication } from '@nestjs/common';
import { User } from '../../src/modules/users/entities/user.entity.js';
import { DataSource } from 'typeorm';

/** The id that the tables use. The API never shows it. */
export async function getStoredUserId(
  app: INestApplication,
  userId: string,
): Promise<string> {
  const { id } = await app
    .get(DataSource)
    .getRepository(User)
    .findOneByOrFail({ externalId: userId });

  return id;
}

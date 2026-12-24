import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { TEST_API_KEY } from '../constants/test-environment.constant.js';
import { FilesClient } from './files-client.utility.js';

/** Creates a new user and returns a client that acts as them. */
export async function createFilesClient(
  app: INestApplication<App>,
): Promise<FilesClient> {
  const externalId = randomUUID();
  const path = `/v1/users/${externalId}`;

  await request(app.getHttpServer())
    .put(path)
    .set('X-API-Key', TEST_API_KEY)
    .send({ name: 'Mona' })
    .expect(200);

  const response = await request(app.getHttpServer())
    .post(`${path}/tokens`)
    .set('X-API-Key', TEST_API_KEY)
    .expect(201);

  const { token } = response.body as { token: string };

  return new FilesClient(app, token, externalId);
}

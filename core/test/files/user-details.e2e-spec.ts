import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { Test } from 'supertest';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { TEST_API_KEY } from '../constants/test-environment.constant.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';

/** The backend of the host app reads a user. */
describe('User details', () => {
  let app: INestApplication<App>;
  let ali: FilesClient;

  beforeAll(async () => {
    app = await createTestApplication();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    ali = await createFilesClient(app);
  });

  function getUser(externalId: string): Test {
    return request(app.getHttpServer())
      .get(`/v1/users/${encodeURIComponent(externalId)}`)
      .set('X-API-Key', TEST_API_KEY);
  }

  it('returns the user with the storage they use', async () => {
    await ali.setStorageLimit(100);
    await ali.uploadFile('a.txt', 30);
    await ali.startUpload(20);

    const response = await getUser(ali.externalId).expect(200);

    expect(response.body).toEqual({
      id: expect.any(String) as string,
      externalId: ali.externalId,
      name: 'Mona',
      status: 'active',
      storageLimitBytes: 100,
      storage: {
        limitBytes: 100,
        usedBytes: 30,
        reservedBytes: 20,
        remainingBytes: 50,
      },
    });
  });

  it('returns a suspended user too', async () => {
    await ali.uploadFile('a.txt', 10);
    await ali.suspend();

    const response = await getUser(ali.externalId).expect(200);

    expect(response.body).toMatchObject({
      status: 'suspended',
      storage: { usedBytes: 10 },
    });
  });

  it('answers 404 for an unknown user, and does not create them', async () => {
    const externalId = randomUUID();
    await getUser(externalId).expect(404);

    const response = await getUser(externalId).expect(404);

    expect(response.body).toMatchObject({ error: { code: 'USER_NOT_FOUND' } });
  });

  it('needs the API key', async () => {
    await ali.get(`/users/${ali.externalId}`).expect(401);
  });
});

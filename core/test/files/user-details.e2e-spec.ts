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

  function getUser(userId: string): Test {
    return request(app.getHttpServer())
      .get(`/v1/users/${encodeURIComponent(userId)}`)
      .set('X-API-Key', TEST_API_KEY);
  }

  function lookUp(userIds: unknown): Test {
    return request(app.getHttpServer())
      .post('/v1/users/lookup')
      .set('X-API-Key', TEST_API_KEY)
      .send({ userIds });
  }

  it('returns the user with the storage they use', async () => {
    await ali.setStorageLimit(100);
    await ali.uploadFile('a.txt', 30);
    await ali.startUpload(20);

    const response = await getUser(ali.userId).expect(200);

    expect(response.body).toEqual({
      id: ali.userId,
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

    const response = await getUser(ali.userId).expect(200);

    expect(response.body).toMatchObject({
      status: 'suspended',
      storage: { usedBytes: 10 },
    });
  });

  it('answers 404 for an unknown user, and does not create them', async () => {
    const userId = randomUUID();
    await getUser(userId).expect(404);

    const response = await getUser(userId).expect(404);

    expect(response.body).toMatchObject({ error: { code: 'USER_NOT_FOUND' } });
  });

  it('returns several in the order of the ids, without unknown ones', async () => {
    const mona = await createFilesClient(app);
    await mona.uploadFile('a.txt', 7);

    const response = await lookUp([mona.userId, 'nobody', ali.userId]);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      items: [
        { id: mona.userId, storage: { usedBytes: 7 } },
        { id: ali.userId, storage: { usedBytes: 0 } },
      ],
    });
  });

  it.each([
    [[]],
    [['a', 'a']],
    [[1]],
    [['a\u0000']],
    [['']],
    ['a'],
    [Array(101).fill('a')],
  ])('refuses to look up %j', async (userIds) => {
    await lookUp(userIds).expect(400);
  });

  it('needs the API key', async () => {
    await ali.post('/users/lookup', { userIds: [ali.userId] }).expect(401);
    await ali.get(`/users/${ali.userId}`).expect(401);
  });
});

import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { Test } from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { TEST_API_KEY } from '../constants/test-environment.constant.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';

const DEFAULT_STORAGE_LIMIT_BYTES = 1024 ** 3;

describe('Users API', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApplication();
  });

  afterAll(async () => {
    await app.close();
  });

  function saveUser(externalId: string, body: object): Test {
    return request(app.getHttpServer())
      .put(`/v1/users/${encodeURIComponent(externalId)}`)
      .set('X-API-Key', TEST_API_KEY)
      .send(body);
  }

  it('creates a user with the default storage limit', async () => {
    const externalId = randomUUID();

    const response = await saveUser(externalId, { name: 'Mona' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      id: expect.any(String) as string,
      externalId,
      name: 'Mona',
      status: 'active',
      storageLimitBytes: DEFAULT_STORAGE_LIMIT_BYTES,
    });
  });

  it('updates the name and keeps the id and limit', async () => {
    const externalId = randomUUID();
    const created = await saveUser(externalId, {
      name: 'Mona',
      storageLimitBytes: 500,
    });

    const updated = await saveUser(externalId, { name: 'Mona Ali' });

    expect(updated.body).toEqual({
      ...(created.body as object),
      name: 'Mona Ali',
    });
  });

  it('keeps the largest allowed limit exact', async () => {
    const response = await saveUser(randomUUID(), {
      name: 'Mona',
      storageLimitBytes: Number.MAX_SAFE_INTEGER,
    });

    expect(response.body).toMatchObject({
      storageLimitBytes: Number.MAX_SAFE_INTEGER,
    });
  });

  it('accepts ids with slashes and spaces', async () => {
    const externalId = `team/${randomUUID()} a@b`;

    const response = await saveUser(externalId, { name: 'Mona' });

    expect(response.body).toMatchObject({ externalId });
  });

  it('creates one user when the first requests arrive together', async () => {
    const externalId = randomUUID();

    const responses = await Promise.all(
      Array.from({ length: 10 }, () => saveUser(externalId, { name: 'Mona' })),
    );

    expect(responses.map(({ status }) => status)).toEqual(
      Array.from({ length: 10 }, () => 200),
    );
    expect(
      new Set(responses.map(({ body }) => (body as { id: string }).id)).size,
    ).toBe(1);
  });

  it('does not reactivate a suspended user on update', async () => {
    const externalId = randomUUID();
    await saveUser(externalId, { name: 'Mona' });
    await request(app.getHttpServer())
      .post(`/v1/users/${externalId}/suspend`)
      .set('X-API-Key', TEST_API_KEY);

    const response = await saveUser(externalId, { name: 'Mona' });

    expect(response.body).toMatchObject({ status: 'suspended' });
  });

  it.each([
    ['a missing name', {}],
    ['a blank name', { name: '   ' }],
    ['a null character', { name: 'a\u0000b' }],
    ['a name over 255 characters', { name: 'a'.repeat(256) }],
    ['a negative limit', { name: 'Mona', storageLimitBytes: -1 }],
    ['a fractional limit', { name: 'Mona', storageLimitBytes: 1.5 }],
    ['a null limit', { name: 'Mona', storageLimitBytes: null }],
    ['an unsafe integer', { name: 'Mona', storageLimitBytes: 2 ** 53 }],
    ['an unknown field', { name: 'Mona', status: 'suspended' }],
  ])('rejects %s', async (_case, body) => {
    const response = await saveUser(randomUUID(), body);

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({
      error: { code: 'VALIDATION_FAILED' },
    });
  });

  it('rejects a null character in the id', async () => {
    const response = await saveUser('a\u0000b', { name: 'Mona' });

    expect(response.status).toBe(400);
  });

  it('returns 404 when suspending an unknown user', async () => {
    const response = await request(app.getHttpServer())
      .post(`/v1/users/${randomUUID()}/suspend`)
      .set('X-API-Key', TEST_API_KEY);

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ error: { code: 'USER_NOT_FOUND' } });
  });

  it('returns the status each concurrent request wrote', async () => {
    const externalId = randomUUID();
    await saveUser(externalId, { name: 'Mona' });

    const actions = Array.from({ length: 20 }, (_item, index) =>
      index % 2 === 0 ? 'suspend' : 'activate',
    );
    const responses = await Promise.all(
      actions.map((action) =>
        request(app.getHttpServer())
          .post(`/v1/users/${externalId}/${action}`)
          .set('X-API-Key', TEST_API_KEY),
      ),
    );

    expect(
      responses.map(({ body }) => (body as { status: string }).status),
    ).toEqual(
      actions.map((action) => (action === 'suspend' ? 'suspended' : 'active')),
    );
  });

  it.each(['-1', '9007199254740992'])(
    'refuses a limit of %s at the database level',
    async (limit) => {
      const insert = app
        .get(DataSource)
        .query(
          `INSERT INTO "users" ("externalId", "name", "storageLimitBytes") VALUES ($1, 'Mona', $2)`,
          [randomUUID(), limit],
        );

      await expect(insert).rejects.toThrow(/CHK_users_storageLimitBytes/);
    },
  );
});

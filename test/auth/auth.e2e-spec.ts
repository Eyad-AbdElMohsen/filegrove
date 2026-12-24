import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';
import type { Response } from 'supertest';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  TEST_API_KEY,
  TEST_USER_TOKEN_SECRET,
} from '../constants/test-environment.constant.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';

describe('Authentication', () => {
  let app: INestApplication<App>;
  let externalId: string;
  let userId: string;

  beforeAll(async () => {
    app = await createTestApplication();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    externalId = randomUUID();

    const response = await request(app.getHttpServer())
      .put(`/v1/users/${externalId}`)
      .set('X-API-Key', TEST_API_KEY)
      .send({ name: 'Mona' });

    userId = (response.body as { id: string }).id;
  });

  async function callAsBackend(action: string): Promise<Response> {
    return request(app.getHttpServer())
      .post(`/v1/users/${externalId}/${action}`)
      .set('X-API-Key', TEST_API_KEY);
  }

  async function issueToken(): Promise<string> {
    const response = await callAsBackend('tokens');

    return (response.body as { token: string }).token;
  }

  async function getCurrentUser(token: string): Promise<Response> {
    return request(app.getHttpServer())
      .get('/v1/me')
      .set('Authorization', `Bearer ${token}`);
  }

  describe('API key', () => {
    it.each([
      ['no key', {}],
      ['a wrong key', { 'X-API-Key': 'wrong' }],
      [
        'the key as a bearer token',
        { Authorization: `Bearer ${TEST_API_KEY}` },
      ],
    ])('rejects %s', async (_case, headers) => {
      const response = await request(app.getHttpServer())
        .post(`/v1/users/${externalId}/tokens`)
        .set(headers);

      expect(response.status).toBe(401);
      expect(response.body).toMatchObject({
        error: { code: 'INVALID_API_KEY' },
      });
    });

    it('does not accept a user token on backend routes', async () => {
      const token = await issueToken();

      const response = await request(app.getHttpServer())
        .post(`/v1/users/${externalId}/suspend`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(401);
    });
  });

  describe('User token', () => {
    it('identifies its user', async () => {
      const response = await getCurrentUser(await issueToken());

      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({ id: userId, externalId });
    });

    it('lasts 15 minutes', async () => {
      const payload = new JwtService().decode<{ iat: number; exp: number }>(
        await issueToken(),
      );

      expect(payload.exp - payload.iat).toBe(15 * 60);
    });

    it('is not issued for an unknown user', async () => {
      externalId = randomUUID();

      const response = await callAsBackend('tokens');

      expect(response.status).toBe(404);
    });

    it('is not issued for a suspended user', async () => {
      await callAsBackend('suspend');

      const response = await callAsBackend('tokens');

      expect(response.status).toBe(403);
      expect(response.body).toMatchObject({
        error: { code: 'USER_SUSPENDED' },
      });
    });

    it('stops at once when the user is suspended, and works after activation', async () => {
      const token = await issueToken();

      await callAsBackend('suspend');
      const whileSuspended = await getCurrentUser(token);

      await callAsBackend('activate');
      const afterActivation = await getCurrentUser(token);

      expect(whileSuspended.status).toBe(403);
      expect(afterActivation.status).toBe(200);
    });

    it('is required on routes without an access decorator', async () => {
      const response = await request(app.getHttpServer())
        .get('/v1/me')
        .set('X-API-Key', TEST_API_KEY);

      expect(response.status).toBe(401);
      expect(response.body).toMatchObject({
        error: { code: 'INVALID_USER_TOKEN' },
      });
    });

    it.each([
      ['expired', TEST_USER_TOKEN_SECRET, { expiresIn: -1 }],
      ['signed with another secret', 'another-secret', {}],
      ['from another issuer', TEST_USER_TOKEN_SECRET, { issuer: 'other' }],
      [
        'signed with another algorithm',
        TEST_USER_TOKEN_SECRET,
        { algorithm: 'HS512' as const },
      ],
    ])('is rejected when %s', async (_case, secret, options) => {
      const token = new JwtService().sign(
        { sub: userId },
        { secret, issuer: 'filegrove', ...options },
      );

      const response = await getCurrentUser(token);

      expect(response.status).toBe(401);
    });

    it('is rejected when the user does not exist', async () => {
      const token = app.get(JwtService, { strict: false }).sign({
        sub: randomUUID(),
      });

      const response = await getCurrentUser(token);

      expect(response.status).toBe(401);
    });
  });
});

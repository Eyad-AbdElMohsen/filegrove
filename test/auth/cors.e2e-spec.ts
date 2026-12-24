import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { Test } from 'supertest';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { TEST_ALLOWED_ORIGIN } from '../constants/test-environment.constant.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';

describe('Browser access', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApplication();
  });

  afterAll(async () => {
    await app.close();
  });

  function sendPreflight(origin: string): Test {
    return request(app.getHttpServer())
      .options('/v1/me')
      .set('Origin', origin)
      .set('Access-Control-Request-Method', 'GET')
      .set('Access-Control-Request-Headers', 'authorization');
  }

  it('allows a configured origin', async () => {
    const response = await sendPreflight(TEST_ALLOWED_ORIGIN);

    expect(response.headers['access-control-allow-origin']).toBe(
      TEST_ALLOWED_ORIGIN,
    );
  });

  it('does not allow another origin', async () => {
    const response = await sendPreflight('https://evil.example.com');

    expect(response.headers).not.toHaveProperty('access-control-allow-origin');
  });
});

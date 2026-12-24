import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestApplication } from '../utilities/create-test-application.utility.js';

describe('GET /v1/health', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApplication();
  });

  afterAll(async () => {
    await app.close();
  });

  it('reports a reachable database', async () => {
    const response = await request(app.getHttpServer()).get('/v1/health');

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      status: 'ok',
      details: { database: { status: 'up' } },
    });
  });

  it('returns 503 when the database is not reachable', async () => {
    const dataSource = app.get(DataSource);
    await dataSource.destroy();

    const response = await request(app.getHttpServer()).get('/v1/health');

    await dataSource.initialize();

    expect(response.status).toBe(503);
    expect(response.body).toMatchObject({
      error: { code: 'SERVICE_UNAVAILABLE' },
    });
  });
});

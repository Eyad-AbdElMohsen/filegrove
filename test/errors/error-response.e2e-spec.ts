import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ProbeController } from '../fixtures/probe.controller.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';

describe('Error responses', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApplication([ProbeController]);
  });

  afterAll(async () => {
    await app.close();
  });

  it('names the nested field that failed validation', async () => {
    const response = await request(app.getHttpServer())
      .post('/v1/probe')
      .send({ item: { size: 'large' } });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: {
        code: 'VALIDATION_FAILED',
        message: 'The request is not valid.',
        details: ['item.size: size must be an integer number'],
      },
    });
  });

  it('rejects unknown fields', async () => {
    const response = await request(app.getHttpServer())
      .post('/v1/probe')
      .send({ item: { size: 1 }, extra: true });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({
      error: { details: ['extra: property extra should not exist'] },
    });
  });

  it('returns a stable code for an unknown route', async () => {
    const response = await request(app.getHttpServer()).get('/v1/missing');

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ error: { code: 'NOT_FOUND' } });
  });

  it('does not repeat a malformed body', async () => {
    const response = await request(app.getHttpServer())
      .post('/v1/probe')
      .type('json')
      .send('{"token": private-value');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: {
        code: 'BAD_REQUEST',
        message: 'The request could not be processed.',
      },
    });
  });

  it('returns a stable code for a body that is too large', async () => {
    const response = await request(app.getHttpServer())
      .post('/v1/probe')
      .send({ text: 'x'.repeat(200_000) });

    expect(response.status).toBe(413);
    expect(response.body).toMatchObject({
      error: { code: 'PAYLOAD_TOO_LARGE' },
    });
  });

  it('hides the details of an unexpected error', async () => {
    const response = await request(app.getHttpServer()).get(
      '/v1/probe/failure',
    );

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      error: { code: 'INTERNAL_ERROR', message: 'Something went wrong.' },
    });
  });
});

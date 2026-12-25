import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, describe, expect, inject, it, vi } from 'vitest';
import { createTestApplication } from '../utilities/create-test-application.utility.js';

const folder = path.join(
  mkdtempSync(path.join(tmpdir(), 'filegrove-')),
  'page',
);

describe('GET /shared', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    mkdirSync(path.join(folder, 'shared'), { recursive: true });
    writeFileSync(path.join(folder, '../secret.txt'), 'secret');
    writeFileSync(path.join(folder, 'index.html'), '<p>The page</p>');
    writeFileSync(path.join(folder, 'shared/main-1.js'), 'start()');

    vi.doMock(
      '../../src/modules/shared-page/constants/shared-page.constant.js',
      () => ({
        SHARED_PAGE_FOLDER: folder,
        CHECK_FIRST: 'no-cache',
        KEEP_FOREVER: 'immutable',
      }),
    );
    app = await createTestApplication();
  });

  afterAll(async () => {
    await app.close();
    rmSync(path.dirname(folder), { recursive: true });
  });

  it('sends the page, which may reach core and the storage only', async () => {
    const response = await request(app.getHttpServer()).get('/shared');
    const { endpoint } = inject('storage');

    expect(response.status).toBe(200);
    expect(response.text).toBe('<p>The page</p>');
    expect(response.headers).toMatchObject({
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-cache',
      'referrer-policy': 'no-referrer',
    });
    const policy = response.headers['content-security-policy'];
    expect(policy).toContain("default-src 'none'; script-src 'self';");
    expect(policy).toContain("frame-ancestors 'none'");
    if (endpoint) {
      expect(policy).toContain(`frame-src ${new URL(endpoint).origin};`);
    }
  });

  it('leads to the address where the page works', async () => {
    const response = await request(app.getHttpServer()).get('/shared/');

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe('../shared');
  });

  it('sends its scripts, which browsers may keep', async () => {
    const response = await request(app.getHttpServer()).get(
      '/shared/main-1.js',
    );

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toMatch(/javascript/);
    expect(response.headers['cache-control']).toContain('immutable');
  });

  it.each([
    'missing.js',
    '..%2Findex.html',
    '..%2F..%2Fsecret.txt',
    '..%5C..%5Csecret.txt',
  ])('has nothing at /shared/%s', async (name) => {
    const response = await request(app.getHttpServer()).get(`/shared/${name}`);

    expect(response.status).toBe(404);
    expect(response.headers['cache-control']).toBeUndefined();
    expect(response.body).toMatchObject({ error: { code: 'NOT_FOUND' } });
  });
});

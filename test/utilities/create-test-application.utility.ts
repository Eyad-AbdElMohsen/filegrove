import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import type { INestApplication, Type } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { inject } from 'vitest';
import { configureApplication } from '../../src/config/application/application.config.js';
import {
  TEST_ALLOWED_ORIGIN,
  TEST_API_KEY,
  TEST_SHARE_LINK_SECRET,
  TEST_USER_TOKEN_SECRET,
} from '../constants/test-environment.constant.js';
import type { TestStorage } from '../types/test-storage.type.js';
import '../types/provided-context.type.js';

/** Starts the real app on the test database. */
export async function createTestApplication(
  extraControllers: Type[] = [],
): Promise<INestApplication<App>> {
  process.env.DATABASE_URL = inject('databaseUrl');
  process.env.ALLOWED_ORIGINS = TEST_ALLOWED_ORIGIN;
  process.env.API_KEY = TEST_API_KEY;
  process.env.USER_TOKEN_SECRET = TEST_USER_TOKEN_SECRET;
  process.env.SHARE_LINK_SECRET = TEST_SHARE_LINK_SECRET;
  setStorageEnvironment(inject('storage'));

  // AppModule reads the environment when it is imported.
  const { AppModule } = await import('../../src/app.module.js');
  const { StorageCleanupJob } =
    await import('../../src/modules/files/uploads/jobs/storage-cleanup.job.js');
  const { TrashCleanupJob } =
    await import('../../src/modules/files/trash/jobs/trash-cleanup.job.js');
  const { ZipJob } =
    await import('../../src/modules/files/downloads/jobs/zip.job.js');

  const testingModule = await Test.createTestingModule({
    imports: [AppModule],
    controllers: extraControllers,
  }).compile();

  const app = testingModule.createNestApplication<NestExpressApplication>({
    logger: false,
  });

  configureApplication(app);

  await app.init();

  // The files share the queues, so a job from one test would run in the app of
  // another and disturb it. A test that needs the worker resumes it.
  await app.get(TrashCleanupJob).worker.pause();
  await app.get(StorageCleanupJob).worker.pause();
  await app.get(ZipJob).worker.pause();

  return app;
}

function setStorageEnvironment(storage: TestStorage): void {
  delete process.env.STORAGE_ENDPOINT;
  delete process.env.STORAGE_PUBLIC_ENDPOINT;
  process.env.STORAGE_BUCKET = storage.bucket;
  process.env.STORAGE_REGION = storage.region;
  process.env.STORAGE_ACCESS_KEY_ID = storage.accessKeyId;
  process.env.STORAGE_SECRET_ACCESS_KEY = storage.secretAccessKey;

  if (storage.endpoint) {
    process.env.STORAGE_ENDPOINT = storage.endpoint;
  }
}

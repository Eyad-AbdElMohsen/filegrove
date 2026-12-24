import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { vi } from 'vitest';
import { StorageProvider } from '../../src/modules/storage/providers/storage.provider.js';

/** Runs something once, between the slow work of storage and the last checks. */
export function runAfterAssembly(
  app: INestApplication<App>,
  action: () => Promise<unknown>,
): void {
  const storage = app.get(StorageProvider);
  const completeUpload = storage.completeUpload.bind(storage);

  vi.spyOn(storage, 'completeUpload').mockImplementationOnce(
    async (...parameters) => {
      await completeUpload(...parameters);
      await action();
    },
  );
}

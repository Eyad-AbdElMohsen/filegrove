import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { QuotaService } from '../../src/modules/files/quota/services/quota.service.js';
import { StorageProvider } from '../../src/modules/storage/providers/storage.provider.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';

describe('Uploads that fail to start', () => {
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

  it('reserves no space when signing fails', async () => {
    const storage = app.get(StorageProvider);
    const abortUpload = vi.spyOn(storage, 'abortUpload');
    vi.spyOn(storage, 'signParts').mockRejectedValueOnce(
      new Error('No signature'),
    );

    await ali.post('/uploads', { fileName: 'a', sizeBytes: 1 }).expect(500);

    expect(abortUpload).toHaveBeenCalledOnce();
    abortUpload.mockRestore();
    const usage = await ali.get('/storage/usage').expect(200);
    expect(usage.body).toMatchObject({ reservedBytes: 0 });
  });

  it('leaves nothing in storage when saving fails', async () => {
    const abortUpload = vi.spyOn(app.get(StorageProvider), 'abortUpload');
    const requireSpace = vi
      .spyOn(app.get(QuotaService), 'requireSpace')
      .mockRejectedValueOnce(new Error('No database'));

    await ali.post('/uploads', { fileName: 'a', sizeBytes: 1 }).expect(500);

    expect(abortUpload).toHaveBeenCalledOnce();
    abortUpload.mockRestore();
    requireSpace.mockRestore();
  });
});

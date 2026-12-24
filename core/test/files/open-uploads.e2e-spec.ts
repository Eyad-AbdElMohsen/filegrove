import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { OpenUploadPageResponseDto } from '../../src/modules/files/uploads/dtos/open-upload-page-response.dto.js';
import { Upload } from '../../src/modules/files/uploads/entities/upload.entity.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';

describe('Open uploads', () => {
  let app: INestApplication<App>;
  let ali: FilesClient;
  let mona: FilesClient;

  beforeAll(async () => {
    app = await createTestApplication();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    [ali, mona] = await Promise.all([
      createFilesClient(app),
      createFilesClient(app),
    ]);
  });

  async function list(
    client: FilesClient,
    query = '',
  ): Promise<OpenUploadPageResponseDto> {
    const response = await client.get(`/uploads${query}`).expect(200);

    return response.body as OpenUploadPageResponseDto;
  }

  it('are listed for the uploader, newest first, page by page', async () => {
    const first = await ali.startUpload(1);
    const second = await ali.startUpload(2);
    const third = await ali.startUpload(3);

    const page = await list(ali, '?limit=2');
    const lastPage = await list(
      ali,
      `?limit=2&cursor=${page.nextCursor ?? ''}`,
    );

    expect(page.items.map(({ id }) => id)).toEqual([third.id, second.id]);
    expect(page.items[0]).toMatchObject({ sizeBytes: 3 });
    expect(lastPage.items.map(({ id }) => id)).toEqual([first.id]);
    expect(lastPage.nextCursor).toBeNull();
    expect((await list(mona)).items).toEqual([]);
  });

  it('skip none that started at the same moment', async () => {
    await Promise.all([1, 2, 3].map((size) => ali.startUpload(size)));
    const expiresAt = new Date(Date.now() + 60_000);
    const { items } = await list(ali);
    await app
      .get(DataSource)
      .getRepository(Upload)
      .update(
        items.map(({ id }) => id),
        { expiresAt },
      );

    const page = await list(ali, '?limit=2');
    const lastPage = await list(ali, `?cursor=${page.nextCursor ?? ''}`);

    expect([...page.items, ...lastPage.items].map(({ id }) => id)).toEqual(
      items
        .map(({ id }) => id)
        .toSorted()
        .toReversed(),
    );
  });

  it('leave the list when they are cancelled or expired', async () => {
    const cancelled = await ali.startUpload(1);
    const expired = await ali.startUpload(1);
    await ali.abortUpload(cancelled.id).expect(204);
    await app
      .get(DataSource)
      .getRepository(Upload)
      .update({ id: expired.id }, { expiresAt: new Date(0) });

    expect((await list(ali)).items).toEqual([]);
  });
});

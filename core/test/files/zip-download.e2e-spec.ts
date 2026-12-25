import type { INestApplication } from '@nestjs/common';
import { PassThrough, Readable } from 'node:stream';
import type { Job } from 'bullmq';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import type { DownloadResponseDto } from '../../src/modules/files/downloads/dtos/download-response.dto.js';
import { Download } from '../../src/modules/files/downloads/entities/download.entity.js';
import { ZipJob } from '../../src/modules/files/downloads/jobs/zip.job.js';
import { BuildZipService } from '../../src/modules/files/downloads/services/build-zip.service.js';
import type { ZipJobData } from '../../src/modules/files/downloads/types/zip-job-data.type.js';
import { StorageDeletion } from '../../src/modules/files/data/entities/storage-deletion.entity.js';
import { getZipKey } from '../../src/modules/files/data/utilities/get-zip-key.utility.js';
import type { NodeResponseDto } from '../../src/modules/files/nodes/dtos/node-response.dto.js';
import { StorageCleanupService } from '../../src/modules/files/uploads/services/storage-cleanup.service.js';
import { StorageProvider } from '../../src/modules/storage/providers/storage.provider.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';
import { readZip } from '../utilities/read-zip.utility.js';

/** Ali owns the files, and Mona may read the folder. */
describe('Zip download', () => {
  let app: INestApplication<App>;
  let ali: FilesClient;
  let mona: FilesClient;
  let folder: NodeResponseDto;
  let file: NodeResponseDto;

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
    folder = await ali.createFolder('Folder');
    file = await ali.uploadFile('Résumé (1).txt', 5, folder.id);
    await ali.setGrant(folder.id, mona.externalId, 'viewer').expect(200);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  async function start(
    client: FilesClient,
    ...nodeIds: string[]
  ): Promise<DownloadResponseDto> {
    const response = await client.post('/downloads', { nodeIds }).expect(202);

    return response.body as DownloadResponseDto;
  }

  async function find(
    client: FilesClient,
    id: string,
  ): Promise<DownloadResponseDto> {
    const response = await client.get(`/downloads/${id}`).expect(200);

    return response.body as DownloadResponseDto;
  }

  function getRow(id: string): Promise<Download> {
    return app.get(DataSource).getRepository(Download).findOneByOrFail({ id });
  }

  function build(id: string): Promise<void> {
    return app.get(BuildZipService).build(id);
  }

  it('holds the whole folder, and leaves out trash', async () => {
    const inside = await ali.createFolder('Inside', folder.id);
    await ali.createFolder('Empty', inside.id);
    await ali.uploadFile('empty.txt', 0, inside.id);
    const trashed = await ali.uploadFile('trashed.txt', 1, inside.id);
    await ali.trash(trashed.id).expect(200);

    const started = await start(mona, folder.id);
    expect(started).toMatchObject({ status: 'pending', url: null });
    await build(started.id);
    const ready = await find(mona, started.id);

    expect(ready.status).toBe('ready');
    const contents = await readZip(ready.url ?? '');
    expect(Object.keys(contents).sort()).toEqual([
      'Folder/',
      'Folder/Inside/',
      'Folder/Inside/Empty/',
      'Folder/Inside/empty.txt',
      'Folder/Résumé (1).txt',
    ]);
    expect(contents['Folder/Résumé (1).txt']).toHaveLength(5);
  });

  it('is built by the background job', async () => {
    const { id } = await start(ali, folder.id);
    const { worker } = app.get(ZipJob);
    const running = worker.run();

    await vi.waitFor(
      async () => {
        expect((await find(ali, id)).status).toBe('ready');
      },
      { timeout: 15_000, interval: 200 },
    );
    await worker.close();
    await running;
  });

  it('takes several items, and each one once', async () => {
    const other = await ali.uploadFile(file.name, 3);

    const { id } = await start(ali, folder.id, file.id, other.id);
    await build(id);
    const { url } = await find(ali, id);

    expect(Object.keys(await readZip(url ?? '')).sort()).toEqual([
      'Folder/',
      'Folder/Résumé (1).txt',
      'Résumé (1).txt',
    ]);
  });

  it('stops when the user loses access', async () => {
    const early = await start(mona, folder.id);
    const late = await start(mona, folder.id);
    await build(late.id);

    await ali.removeGrant(folder.id, mona.externalId).expect(200);

    await expect(build(early.id)).rejects.toThrow();
    await mona.get(`/downloads/${late.id}`).expect(404);
  });

  it('gives no URL when a file inside is moved away or changed', async () => {
    const { id } = await start(mona, folder.id);
    await build(id);
    await ali.uploadFile('new.txt', 1, folder.id);
    expect((await find(mona, id)).url).not.toBeNull();

    await ali.move([file.id], null).expect(200);

    const response = await mona.get(`/downloads/${id}`).expect(409);
    expect(response.body).toMatchObject({
      error: { code: 'CHANGED_MEANWHILE' },
    });
  });

  it('keeps the first zip when the job runs twice', async () => {
    const { id } = await start(ali, folder.id);
    const deletions = app.get(DataSource).getRepository(StorageDeletion);
    const insert = vi.spyOn(app.get(StorageProvider), 'writeObject');

    await Promise.all([build(id), build(id)]);

    const { fileId } = await getRow(id);
    const keys = insert.mock.calls.map(([key]) => key);
    expect(keys).toHaveLength(2);
    expect(keys).toContain(getZipKey(fileId ?? ''));
    expect(await deletions.existsBy({ fileId: fileId ?? '' })).toBe(false);
    const unusedKey = keys.find((key) => key !== getZipKey(fileId ?? ''));
    expect(
      await deletions.existsBy({
        fileId: unusedKey?.replace('zips/', ''),
        isZip: true,
      }),
    ).toBe(true);
    const { url } = await find(ali, id);
    expect(Object.keys(await readZip(url ?? ''))).toHaveLength(2);
  });

  it('is private to the user who asked', async () => {
    const { id } = await start(mona, folder.id);

    await ali.get(`/downloads/${id}`).expect(404);
  });

  it('refuses more than three at a time', async () => {
    await start(ali, folder.id);
    await start(ali, folder.id);
    await start(ali, folder.id);

    const response = await ali
      .post('/downloads', { nodeIds: [folder.id] })
      .expect(409);

    expect(response.body).toMatchObject({
      error: { code: 'TOO_MANY_DOWNLOADS' },
    });
  });

  it('keeps the limit when many requests come at once', async () => {
    const responses = await Promise.all(
      Array.from({ length: 6 }, () =>
        ali.post('/downloads', { nodeIds: [folder.id] }),
      ),
    );

    const statuses = responses.map(({ status }) => status);
    expect(statuses.filter((status) => status === 202)).toHaveLength(3);
    expect(statuses.filter((status) => status === 409)).toHaveLength(3);
  });

  it('refuses more items than a zip can hold', async () => {
    await app.get(DataSource).query(
      `INSERT INTO "nodes" ("treeOwnerId", "ownerId", "parentId",
                            "containerId", "type", "name", "depth")
       SELECT "treeOwnerId", "ownerId", "id", "id", 'folder', "number", 2
       FROM "nodes", generate_series(1, 4999) AS "number"
       WHERE "id" = $1`,
      [folder.id],
    );

    // The folder, its file and the new folders are one too many.
    const response = await ali
      .post('/downloads', { nodeIds: [folder.id] })
      .expect(409);
    expect(response.body).toMatchObject({
      error: { code: 'TOO_MANY_ITEMS' },
    });

    await ali.trash(file.id).expect(200);
    await start(ali, folder.id);
  });

  it('fails cleanly when a file cannot be read, and can run again', async () => {
    const { id } = await start(ali, folder.id);
    const storage = app.get(StorageProvider);
    vi.spyOn(storage, 'readObject').mockRejectedValueOnce(
      new Error('Storage is down'),
    );

    await expect(build(id)).rejects.toThrow('Storage is down');
    expect((await find(ali, id)).status).toBe('pending');

    await build(id);
    expect((await find(ali, id)).status).toBe('ready');
  });

  it('fails cleanly when a connection breaks in the middle', async () => {
    const { id } = await start(ali, folder.id);
    const storage = app.get(StorageProvider);
    vi.spyOn(storage, 'readObject').mockImplementationOnce(() =>
      Promise.resolve(
        Readable.from(
          (function* breakAfterTwoBytes(): Generator<Buffer> {
            yield Buffer.alloc(2);
            throw new Error('Connection lost');
          })(),
        ),
      ),
    );

    await expect(build(id)).rejects.toThrow('Connection lost');
  });

  it('closes the open file when storage refuses the zip', async () => {
    const { id } = await start(ali, folder.id);
    const storage = app.get(StorageProvider);
    const opened = new PassThrough();
    vi.spyOn(storage, 'readObject').mockResolvedValueOnce(opened);
    vi.spyOn(storage, 'writeObject').mockImplementationOnce(
      async (_key, content) => {
        content.resume();
        await vi.waitFor(() => {
          expect(opened.listenerCount('error')).toBeGreaterThan(0);
        });
        content.destroy();

        throw new Error('Storage is full');
      },
    );

    await expect(build(id)).rejects.toThrow('Storage is full');
    await vi.waitFor(() => {
      expect(opened.destroyed).toBe(true);
    });
  });

  it('is failed only when the job will not run again', async () => {
    const { id } = await start(ali, folder.id);
    const zipJob = app.get(ZipJob);
    const job = { data: { downloadId: id } } as Job<ZipJobData>;

    await zipJob.handleFailure(job, new Error('First try'));
    expect((await find(ali, id)).status).toBe('pending');

    job.finishedOn = Date.now();
    await zipJob.handleFailure(job, new Error('Last try'));
    expect((await find(ali, id)).status).toBe('failed');
  });

  it('is deleted with its bytes after it expires', async () => {
    const { id } = await start(ali, folder.id);
    await build(id);
    const storage = app.get(StorageProvider);
    const key = getZipKey((await getRow(id)).fileId ?? '');
    expect(await storage.hasObject(key)).toBe(true);

    await app
      .get(DataSource)
      .manager.update(Download, { id }, { expiresAt: new Date(0) });
    await ali.get(`/downloads/${id}`).expect(404);
    await app.get(StorageCleanupService).cleanUp();

    expect(await storage.hasObject(key)).toBe(false);
  });
});

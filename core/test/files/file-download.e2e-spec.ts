import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { FileUrlResponseDto } from '../../src/modules/files/downloads/dtos/file-url-response.dto.js';
import type { NodeResponseDto } from '../../src/modules/files/nodes/dtos/node-response.dto.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';
import { sendPart } from '../utilities/send-part.utility.js';

/** Ali owns the files, and Mona may read the folder. */
describe('File download', () => {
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

  async function uploadAs(mimeType: string): Promise<NodeResponseDto> {
    const started = await ali
      .post('/uploads', { fileName: 'file', sizeBytes: 5, mimeType })
      .expect(201);
    const { id, parts } = started.body as {
      id: string;
      parts: { url: string }[];
    };
    await sendPart(parts[0]?.url ?? '', 5);
    const completed = await ali.completeUpload(id).expect(200);

    return completed.body as NodeResponseDto;
  }

  it('returns a URL that saves the file under its name', async () => {
    const response = await mona.get(`/nodes/${file.id}/download`).expect(200);
    const { url } = response.body as FileUrlResponseDto;

    const download = await fetch(url);

    expect(await download.text()).toHaveLength(5);
    expect(download.headers.get('content-disposition')).toBe(
      `attachment; filename*=UTF-8''${encodeURIComponent('Résumé')}%20%281%29.txt`,
    );
    expect(await mona.listSection('recent')).toEqual([file.name]);
  });

  it('shows safe types in the browser, and refuses others', async () => {
    const image = await uploadAs('image/png');
    const page = await uploadAs('text/html');
    const drawing = await uploadAs('image/svg+xml');

    const response = await ali
      .get(`/nodes/${image.id}/download?disposition=inline`)
      .expect(200);
    const shown = await fetch((response.body as FileUrlResponseDto).url);
    expect(shown.headers.get('content-type')).toBe('image/png');
    expect(shown.headers.get('content-disposition')).toMatch(/^inline;/);

    await ali.get(`/nodes/${page.id}/download?disposition=inline`).expect(400);
    await ali
      .get(`/nodes/${drawing.id}/download?disposition=inline`)
      .expect(400);
  });

  it('shows text as UTF-8, and downloads it as it was uploaded', async () => {
    const text = await uploadAs('text/plain');

    async function getContentType(query: string): Promise<string | null> {
      const response = await ali
        .get(`/nodes/${text.id}/download${query}`)
        .expect(200);
      const file = await fetch((response.body as FileUrlResponseDto).url);

      return file.headers.get('content-type');
    }

    expect(await getContentType('?disposition=inline')).toBe(
      'text/plain; charset=utf-8',
    );
    expect(await getContentType('')).toBe('text/plain');
  });

  it('tells the browser to keep no copy of files and answers', async () => {
    const response = await ali.get(`/nodes/${file.id}/download`).expect(200);
    const download = await fetch((response.body as FileUrlResponseDto).url);

    expect(response.headers['cache-control']).toBe('private, no-store');
    expect(download.headers.get('cache-control')).toBe('private, no-store');
  });

  it('still sends parts of a file, so videos can jump', async () => {
    const response = await ali.get(`/nodes/${file.id}/download`).expect(200);
    const part = await fetch((response.body as FileUrlResponseDto).url, {
      headers: { Range: 'bytes=1-2' },
    });

    expect(part.status).toBe(206);
    expect(part.headers.get('cache-control')).toBe('private, no-store');
    expect(await part.text()).toHaveLength(2);
  });

  it('needs a file, a role and no trash', async () => {
    await ali.get(`/nodes/${folder.id}/download`).expect(400);

    await ali.removeGrant(folder.id, mona.externalId).expect(200);
    await mona.get(`/nodes/${file.id}/download`).expect(404);

    await ali.trash(folder.id).expect(200);
    await ali.get(`/nodes/${file.id}/download`).expect(409);
  });

  it('works without an account only while link access is on', async () => {
    const path = `/v1/public/nodes/${file.id}/download`;
    await request(app.getHttpServer()).get(path).expect(404);

    await ali.setLinkAccess(folder.id, 'viewer').expect(200);
    const response = await request(app.getHttpServer()).get(path).expect(200);
    const download = await fetch((response.body as FileUrlResponseDto).url);
    expect(download.status).toBe(200);

    await ali.setLinkAccess(folder.id, null).expect(200);
    await request(app.getHttpServer()).get(path).expect(404);
  });

  it('follows the download switch of a share link', async () => {
    const image = await uploadAs('image/png');
    const created = await ali
      .post(`/nodes/${image.id}/share-links`, { allowDownload: false })
      .expect(201);
    const link = created.body as { id: string; token: string };

    async function getUrl(query: string): Promise<number> {
      const visit = await request(app.getHttpServer())
        .post('/v1/public/share-links/open')
        .send({ token: link.token })
        .expect(200);
      const { visitorToken } = visit.body as { visitorToken: string };
      const response = await request(app.getHttpServer())
        .get(`/v1/public/share-links/nodes/${image.id}/download${query}`)
        .set('Authorization', `Bearer ${visitorToken}`);

      return response.status;
    }

    expect(await getUrl('')).toBe(403);
    expect(await getUrl('?disposition=inline')).toBe(200);

    await ali
      .patch(`/share-links/${link.id}`, { allowDownload: true })
      .expect(200);
    expect(await getUrl('')).toBe(200);
  });
});

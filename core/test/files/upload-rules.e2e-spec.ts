import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { NodeResponseDto } from '../../src/modules/files/nodes/dtos/node-response.dto.js';
import type { UploadResponseDto } from '../../src/modules/files/uploads/dtos/upload-response.dto.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';
import { sendPart } from '../utilities/send-part.utility.js';

describe('Upload rules', () => {
  let app: INestApplication<App>;
  let client: FilesClient;

  beforeAll(async () => {
    vi.stubEnv('UPLOAD_MAX_FILE_SIZE_BYTES', '10');
    vi.stubEnv('UPLOAD_ALLOWED_MIME_TYPES', 'image/*,application/pdf');
    app = await createTestApplication();
    client = await createFilesClient(app);
  });

  afterAll(async () => {
    await app.close();
    vi.unstubAllEnvs();
  });

  it.each(['image/png', 'application/pdf'])('accepts %s', async (mimeType) => {
    await client
      .post('/uploads', { fileName: 'file', sizeBytes: 10, mimeType })
      .expect(201);
  });

  it('refuses a file that is too large', async () => {
    const response = await client
      .post('/uploads', {
        fileName: 'file',
        sizeBytes: 11,
        mimeType: 'image/png',
      })
      .expect(413);

    expect(response.body).toMatchObject({ error: { code: 'FILE_TOO_LARGE' } });
  });

  it.each(['text/html', undefined])('refuses the type %s', async (mimeType) => {
    const response = await client
      .post('/uploads', { fileName: 'file', sizeBytes: 1, mimeType })
      .expect(415);

    expect(response.body).toMatchObject({
      error: { code: 'FILE_TYPE_NOT_ALLOWED' },
    });
  });

  it('checks new content of a file too', async () => {
    const upload = await client
      .post('/uploads', {
        fileName: 'image.png',
        sizeBytes: 1,
        mimeType: 'image/png',
      })
      .expect(201);
    const { id, parts } = upload.body as UploadResponseDto;
    await sendPart(parts[0]?.url ?? '', 1);
    const completed = await client.completeUpload(id).expect(200);
    const file = completed.body as NodeResponseDto;

    await client
      .post(`/nodes/${file.id}/content`, {
        contentId: file.contentId,
        sizeBytes: 1,
        mimeType: 'text/html',
      })
      .expect(415);
  });
});

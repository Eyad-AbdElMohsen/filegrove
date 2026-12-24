import type { ApiClient } from '../../../src/api/types/api-client.type.js';

/** Puts a small file in a folder without a browser, and returns its id. */
export async function uploadFile(
  api: ApiClient,
  file: { content: string | Buffer; mimeType: string; name: string },
  parentId?: string,
): Promise<string> {
  const content = Buffer.from(file.content);
  const { data: upload } = await api.POST('/v1/uploads', {
    body: {
      mimeType: file.mimeType,
      fileName: file.name,
      parentId,
      sizeBytes: content.length,
    },
  });
  const [part] = upload?.parts ?? [];

  if (!upload || !part) {
    throw new Error('Core gave no address for the file');
  }

  await fetch(part.url, { method: 'PUT', body: content });
  const { data: node } = await api.POST('/v1/uploads/{uploadId}/complete', {
    params: { path: { uploadId: upload.id } },
  });

  return node?.id ?? '';
}

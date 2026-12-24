import { http, HttpResponse } from 'msw';
import type { Schemas } from '../../src/api/types/api-client.type.js';
import { createErrorResponse } from './create-error-response.js';
import { API_URL, mockCore } from './mock-core.js';
import { STORAGE_URL } from './storage-url.constant.js';

const PART_SIZE = 4;

function signPart(partNumber: number): { partNumber: number; url: string } {
  return { partNumber, url: `${STORAGE_URL}/part-${String(partNumber)}` };
}

/** Core signs only the first two parts at the start. */
export function answerStart(partCount: number): Response {
  return HttpResponse.json({
    id: 'upload',
    partSizeBytes: PART_SIZE,
    partCount,
    expiresAt: '2026-01-05T10:00:00.000Z',
    parts: [1, 2].slice(0, partCount).map(signPart),
  });
}

/** Refuses only the first try. */
export function failComplete(
  status: number,
  code: Schemas['ErrorDto']['code'],
): void {
  mockCore.use(
    http.post(
      `${API_URL}/v1/uploads/:id/complete`,
      () => createErrorResponse(status, code),
      { once: true },
    ),
  );
}

/** Takes uploads in parts of four bytes, and writes down what arrives. */
export function mockUploads(requests: string[] = []): void {
  mockCore.use(
    http.post(`${API_URL}/v1/uploads`, async ({ request }) => {
      const { fileName, parentId, sizeBytes } = (await request.json()) as {
        fileName: string;
        parentId: string | null;
        sizeBytes: number;
      };
      requests.push(`start ${fileName} in ${String(parentId)}`);

      return answerStart(Math.max(1, Math.ceil(sizeBytes / PART_SIZE)));
    }),
    http.post(`${API_URL}/v1/uploads/:id/parts`, async ({ request }) => {
      const { partNumbers } = (await request.json()) as {
        partNumbers: number[];
      };
      requests.push(`sign ${partNumbers.join()}`);

      return HttpResponse.json({ parts: partNumbers.map(signPart) });
    }),
    http.put(`${STORAGE_URL}/:part`, async ({ params, request }) => {
      requests.push(`${String(params.part)} ${await request.text()}`);

      return new HttpResponse();
    }),
    http.post(`${API_URL}/v1/uploads/:id/complete`, () => {
      requests.push('complete');

      return HttpResponse.json({ id: 'new-file' });
    }),
    http.delete(`${API_URL}/v1/uploads/:id`, () => {
      requests.push('discard');

      return new HttpResponse(null, { status: 204 });
    }),
    http.post(`${API_URL}/v1/folders`, async ({ request }) => {
      const { name, parentId } = (await request.json()) as {
        name: string;
        parentId: string | null;
      };
      requests.push(`folder ${name} in ${String(parentId)}`);

      return HttpResponse.json({ id: `${name}-id` });
    }),
  );
}

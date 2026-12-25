import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  fakeNetwork,
  refuse,
} from '../../../test/utilities/fake-network.utility.js';
import type {
  Answer,
  SentRequest,
} from '../../../test/types/fake-network.type.js';
import { DriveClient } from '../../drive/services/drive-client.service.js';

const PART_URL = 'https://storage.example.com';
const START = 'POST /v1/uploads';
const COMPLETE = 'POST /v1/uploads/upload/complete';
const CANCEL = 'DELETE /v1/uploads/upload';

function toParts(partNumbers: number[]): object[] {
  return partNumbers.map((partNumber) => ({
    partNumber,
    url: `${PART_URL}/${partNumber}`,
  }));
}

/** Three parts of two bytes. Only the first is signed at the start. */
function startUpload(): Response {
  return Response.json({
    id: 'upload',
    partSizeBytes: 2,
    partCount: 3,
    parts: toParts([1]),
  });
}

const ANSWERS: Record<string, Answer> = {
  [START]: startUpload,
  'POST /v1/uploads/upload/parts': ({ body }) =>
    Response.json({
      parts: toParts((body as { partNumbers: number[] }).partNumbers),
    }),
  'PUT /1': () => new Response(),
  'PUT /2': () => new Response(),
  'PUT /3': () => new Response(),
  [COMPLETE]: () => Response.json({ id: 'file' }),
  [CANCEL]: () => new Response(null, { status: 204 }),
};

const FILE = new File(['abcde'], 'a.txt', { type: 'text/plain' });

function list(requests: SentRequest[]): string[] {
  return requests.map(
    ({ method, url }) => `${method} ${new URL(url).pathname}`,
  );
}

describe('Upload', () => {
  let drive: DriveClient;
  const onChange = vi.fn();

  beforeEach(() => {
    onChange.mockClear();
    drive = new DriveClient({
      getSession: () =>
        Promise.resolve({
          apiUrl: 'https://files.example.com',
          userId: 'ali',
          token: 'token',
          canSearchUsers: false,
        }),
      onChange,
    });
  });

  it('sends every part and never the token to the storage', async () => {
    const requests = fakeNetwork(ANSWERS);
    const sentBytes: number[] = [];

    const node = await drive.files.upload(FILE, {
      onProgress: (progress) => sentBytes.push(progress.sentBytes),
    });

    expect(node).toEqual({ id: 'file' });
    expect(requests[0]?.body).toMatchObject({
      fileName: 'a.txt',
      sizeBytes: 5,
      mimeType: 'text/plain',
    });
    expect(list(requests)).toEqual([
      START,
      'PUT /1',
      'POST /v1/uploads/upload/parts',
      'PUT /2',
      'PUT /3',
      COMPLETE,
    ]);
    const parts = requests.filter(({ method }) => method === 'PUT');
    expect(
      await Promise.all(parts.map(({ body }) => (body as Blob).text())),
    ).toEqual(['ab', 'cd', 'e']);
    expect(parts.some(({ headers }) => headers.has('Authorization'))).toBe(
      false,
    );
    expect(sentBytes).toEqual([2, 4, 5]);
    expect(onChange).toHaveBeenCalledWith({
      action: 'upload',
      nodeIds: ['file'],
    });
  });

  it('sends every part once when it is started twice', async () => {
    const requests = fakeNetwork(ANSWERS);
    const upload = drive.files.createUpload(FILE);

    const nodes = await Promise.all([upload.run(), upload.run()]);

    expect(nodes).toEqual([{ id: 'file' }, { id: 'file' }]);
    expect(list(requests).filter((name) => name.startsWith('PUT'))).toEqual([
      'PUT /1',
      'PUT /2',
      'PUT /3',
    ]);
  });

  it('waits for a start that is under way before it cancels', async () => {
    let answerStart: (response: Response) => void = () => undefined;
    const requests = fakeNetwork({
      ...ANSWERS,
      [START]: () =>
        new Promise((resolve) => {
          answerStart = resolve;
        }),
    });
    const upload = drive.files.createUpload(FILE);

    const run = upload.run();
    await vi.waitFor(() => {
      expect(requests).toHaveLength(1);
    });
    const cancel = upload.cancel();
    answerStart(startUpload());

    await expect(run).rejects.toMatchObject({ name: 'AbortError' });
    await cancel;
    expect(list(requests)).toEqual([START, CANCEL]);
    expect(upload.id).toBeNull();
  });

  it('takes bytes with a name, and refuses content without one', async () => {
    const requests = fakeNetwork(ANSWERS);

    await drive.files.upload(Buffer.from('abcde'), { name: 'b.bin' });

    expect(requests[0]?.body).toMatchObject({
      fileName: 'b.bin',
      mimeType: 'application/octet-stream',
    });
    expect(() => drive.files.createUpload(new Blob(['a']))).toThrow(
      /name of the file/,
    );
  });

  it('goes on after the last part when it was paused', async () => {
    const controller = new AbortController();
    const requests = fakeNetwork({
      ...ANSWERS,
      'PUT /2': () => {
        controller.abort();
        controller.signal.throwIfAborted();

        return new Response();
      },
    });
    const upload = drive.files.createUpload(FILE);

    await expect(
      upload.run({ signal: controller.signal }),
    ).rejects.toMatchObject({ name: 'AbortError' });
    expect(upload.id).toBe('upload');

    const laterRequests = fakeNetwork(ANSWERS);
    await upload.run();

    expect(list(requests)).toContain('PUT /1');
    expect(list(laterRequests)).not.toContain(START);
    expect(list(laterRequests)).not.toContain('PUT /1');
  });

  it('sends the same request id when the first answer got lost', async () => {
    vi.useFakeTimers();
    let isLost = true;
    const requests = fakeNetwork({
      ...ANSWERS,
      [START]: () => {
        if (isLost) {
          isLost = false;
          throw new TypeError('Lost');
        }

        return startUpload();
      },
    });

    const work = drive.files.upload(FILE);
    await vi.runAllTimersAsync();
    vi.useRealTimers();
    await work;

    const [first, second] = requests
      .slice(0, 2)
      .map(({ body }) => (body as { requestId: string }).requestId);
    expect(first).toMatch(/^[0-9a-f-]{36}$/);
    expect(second).toBe(first);
  });

  it('starts over when Filegrove no longer has the upload', async () => {
    fakeNetwork({
      ...ANSWERS,
      [COMPLETE]: () => refuse('UPLOAD_NOT_FOUND', 404),
    });
    const upload = drive.files.createUpload(FILE);
    await expect(upload.run()).rejects.toMatchObject({
      code: 'UPLOAD_NOT_FOUND',
    });
    expect(upload.id).toBeNull();

    const requests = fakeNetwork(ANSWERS);
    await upload.run();

    expect(list(requests).slice(0, 2)).toEqual([START, 'PUT /1']);
  });

  it('frees the space when an upload in one call fails', async () => {
    const requests = fakeNetwork({
      ...ANSWERS,
      [COMPLETE]: () => refuse('NODE_NOT_FOUND', 404),
    });

    await expect(drive.files.upload(FILE)).rejects.toMatchObject({
      code: 'NODE_NOT_FOUND',
    });

    await vi.waitFor(() => {
      expect(list(requests)).toContain(CANCEL);
    });
  });

  it('replaces the content that is there now', async () => {
    const requests = fakeNetwork({
      ...ANSWERS,
      'GET /v1/nodes/file': () =>
        Response.json({ id: 'file', contentId: 'content' }),
      'POST /v1/nodes/file/content': startUpload,
    });

    await drive.files.replaceContent('file', FILE);

    expect(requests[1]?.body).toMatchObject({ contentId: 'content' });
    expect(onChange).toHaveBeenCalledWith({
      action: 'replaceContent',
      nodeIds: ['file'],
    });
  });
});

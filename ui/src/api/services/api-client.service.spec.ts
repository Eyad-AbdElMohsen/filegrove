import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { API_URL, mockCore } from '../../../test/mocks/mock-core.js';
import { createApiClient } from './api-client.service.js';

const NODE_URL = `${API_URL}/v1/public/nodes/plan`;

function getNode(signal?: AbortSignal): Promise<unknown> {
  return createApiClient(API_URL).GET('/v1/public/nodes/{nodeId}', {
    params: { path: { nodeId: 'plan' } },
    signal,
  });
}

describe('createApiClient', () => {
  it('describes answers that are not from core', async () => {
    mockCore.use(
      http.get(NODE_URL, () => new HttpResponse('<html>', { status: 502 })),
    );

    await expect(getNode()).rejects.toMatchObject({
      code: 'UNKNOWN',
      status: 502,
    });
  });

  it('never passes on a code that core does not use', async () => {
    mockCore.use(
      http.get(NODE_URL, () =>
        HttpResponse.json(
          { error: { code: 'user mona@example.com failed' } },
          { status: 500 },
        ),
      ),
    );

    await expect(getNode()).rejects.toMatchObject({ code: 'UNKNOWN' });
  });

  it('notices a connection that is lost during the answer', async () => {
    const brokenBody = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode('{"name":'));
        controller.error(new TypeError('Connection lost'));
      },
    });
    mockCore.use(http.get(NODE_URL, () => new HttpResponse(brokenBody)));

    await expect(getNode()).rejects.toMatchObject({ code: 'NETWORK_FAILED' });
  });

  it('tells a lost connection from a cancelled request', async () => {
    mockCore.use(http.get(NODE_URL, () => HttpResponse.error()));

    await expect(getNode()).rejects.toMatchObject({ code: 'NETWORK_FAILED' });
    await expect(getNode(AbortSignal.abort())).rejects.toMatchObject({
      name: 'AbortError',
    });
  });
});

import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { createErrorResponse } from '../../../test/mocks/create-error-response.js';
import { API_URL, mockCore } from '../../../test/mocks/mock-core.js';
import { createApiClient } from './api-client.service.js';

const ME_URL = `${API_URL}/v1/me`;

describe('createApiClient', () => {
  it('sends the token of the user', async () => {
    let authorization: string | null = null;
    mockCore.use(
      http.get(ME_URL, ({ request }) => {
        authorization = request.headers.get('Authorization');

        return HttpResponse.json({ externalId: 'mona', name: 'Mona' });
      }),
    );
    const api = createApiClient(API_URL, () => Promise.resolve('token'));

    const { data } = await api.GET('/v1/me');

    expect(data).toEqual({ externalId: 'mona', name: 'Mona' });
    expect(authorization).toBe('Bearer token');
  });

  it('sends a request again with a new token, body included', async () => {
    const bodies: unknown[] = [];
    mockCore.use(
      http.post(`${API_URL}/v1/folders`, async ({ request }) => {
        bodies.push(await request.json());

        return request.headers.get('Authorization') === 'Bearer second'
          ? HttpResponse.json({ name: 'Work' }, { status: 201 })
          : createErrorResponse(401, 'INVALID_USER_TOKEN');
      }),
    );
    const getToken = vi
      .fn<() => Promise<string>>()
      .mockResolvedValueOnce('first')
      .mockResolvedValueOnce('second');
    const api = createApiClient(API_URL, getToken);

    const { data } = await api.POST('/v1/folders', { body: { name: 'Work' } });

    expect(data).toMatchObject({ name: 'Work' });
    expect(bodies).toEqual([{ name: 'Work' }, { name: 'Work' }]);
  });

  it('gives up when the new token is refused too', async () => {
    mockCore.use(
      http.get(ME_URL, () => createErrorResponse(401, 'INVALID_USER_TOKEN')),
    );
    const getToken = vi.fn(() => Promise.resolve('token'));
    const api = createApiClient(API_URL, getToken);

    await expect(api.GET('/v1/me')).rejects.toMatchObject({ status: 401 });
    expect(getToken).toHaveBeenCalledTimes(2);
  });

  it('asks for no new token after another error', async () => {
    mockCore.use(
      http.get(ME_URL, () => createErrorResponse(403, 'USER_SUSPENDED')),
    );
    const getToken = vi.fn(() => Promise.resolve('token'));
    const api = createApiClient(API_URL, getToken);

    await expect(api.GET('/v1/me')).rejects.toMatchObject({
      code: 'USER_SUSPENDED',
      status: 403,
    });
    expect(getToken).toHaveBeenCalledOnce();
  });

  it('describes answers that are not from core', async () => {
    mockCore.use(
      http.get(ME_URL, () => new HttpResponse('<html>', { status: 502 })),
    );
    const api = createApiClient(API_URL, () => Promise.resolve('token'));

    await expect(api.GET('/v1/me')).rejects.toMatchObject({
      code: 'UNKNOWN',
      status: 502,
    });
  });

  it('never passes on a code that core does not use', async () => {
    mockCore.use(
      http.get(ME_URL, () =>
        HttpResponse.json(
          { error: { code: 'user mona@example.com failed' } },
          { status: 500 },
        ),
      ),
    );
    const api = createApiClient(API_URL, () => Promise.resolve('token'));

    await expect(api.GET('/v1/me')).rejects.toMatchObject({ code: 'UNKNOWN' });
  });

  it('notices a connection that is lost during the answer', async () => {
    const brokenBody = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode('{"name":'));
        controller.error(new TypeError('Connection lost'));
      },
    });
    mockCore.use(http.get(ME_URL, () => new HttpResponse(brokenBody)));
    const api = createApiClient(API_URL, () => Promise.resolve('token'));

    await expect(api.GET('/v1/me')).rejects.toMatchObject({
      code: 'NETWORK_FAILED',
    });
  });

  it('tells a lost connection from a cancelled request', async () => {
    mockCore.use(http.get(ME_URL, () => HttpResponse.error()));
    const api = createApiClient(API_URL, () => Promise.resolve('token'));

    await expect(api.GET('/v1/me')).rejects.toMatchObject({
      code: 'NETWORK_FAILED',
    });
    await expect(
      api.GET('/v1/me', { signal: AbortSignal.abort() }),
    ).rejects.toMatchObject({ name: 'AbortError' });
  });
});

import { vi } from 'vitest';
import type { Answer, SentRequest } from '../types/fake-network.type.js';

/**
 * Replaces `fetch`. The key of an answer is a method and a path, such as
 * `GET /v1/nodes`. Returns the requests, in order.
 */
export function fakeNetwork(answers: Record<string, Answer>): SentRequest[] {
  const requests: SentRequest[] = [];

  vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
    init.signal?.throwIfAborted();
    const { method = 'GET', body } = init;
    const request: SentRequest = {
      method,
      url,
      headers: new Headers(init.headers),
      body: typeof body === 'string' ? JSON.parse(body) : body,
    };
    requests.push(request);
    const answer = answers[`${method} ${new URL(url).pathname}`];

    return answer ? answer(request) : refuse('NODE_NOT_FOUND', 404);
  });

  return requests;
}

export function refuse(code: string, status: number): Response {
  return Response.json(
    { error: { code, message: 'No', details: [] } },
    { status },
  );
}

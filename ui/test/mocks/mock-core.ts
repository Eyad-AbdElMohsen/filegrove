import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { MONA } from './users.constant.js';

export const API_URL = 'https://files.test';

/** Answers like core. A test adds what it needs with `mockCore.use`. */
export const mockCore = setupServer(
  http.get(`${API_URL}/v1/me`, () => HttpResponse.json(MONA)),
  http.get(`${API_URL}/v1/nodes`, () =>
    HttpResponse.json({ items: [], nextCursor: null }),
  ),
  http.get(`${API_URL}/v1/ownership-invitations`, () =>
    HttpResponse.json({ items: [], nextCursor: null }),
  ),
);

import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { API_URL } from './api-url.constant.js';
import { MONA_SESSION, PEOPLE } from './users.constant.js';

export { API_URL } from './api-url.constant.js';

/** The route in the backend of the app, at its usual address. */
export const ROUTE_URL = '*/api/filegrove';

/**
 * Answers like core and like the backend of an app. A test adds what it needs
 * with `mockCore.use`.
 */
export const mockCore = setupServer(
  http.post(ROUTE_URL, () => HttpResponse.json(MONA_SESSION)),
  http.get(`${ROUTE_URL}/users`, ({ request }) => {
    const query = new URL(request.url).searchParams.get('query') ?? '';

    return HttpResponse.json({
      userId: MONA_SESSION.userId,
      users: PEOPLE.filter(({ name }) => name.toLowerCase().includes(query)),
    });
  }),
  http.get(`${API_URL}/v1/nodes`, () =>
    HttpResponse.json({ items: [], nextCursor: null }),
  ),
  http.get(`${API_URL}/v1/storage/usage`, () =>
    HttpResponse.json({ limitBytes: 1000, usedBytes: 0, reservedBytes: 0 }),
  ),
  http.get(`${API_URL}/v1/ownership-invitations`, () =>
    HttpResponse.json({ items: [], nextCursor: null }),
  ),
);

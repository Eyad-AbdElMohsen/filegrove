import type { DriveSession, FoundUser } from '@filegrove/sdk';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';

const {
  VITE_FILEGROVE_API_URL: API_URL = 'http://localhost:3000',
  FILEGROVE_API_KEY: API_KEY = 'local-only-api-key-never-use-in-production',
} = process.env;

const PEOPLE: FoundUser[] = ['mona', 'ali', 'aliaa'].map((name) => ({
  id: name,
  name,
  details: `${name}@example.com`,
}));

/**
 * Stands in for the backend of your app, which is the only place that knows the
 * API key. The playground has no sign-in, so anyone can be anyone. In a real
 * app, read who is signed in from your own session.
 */
export function filegroveRoute(): Plugin {
  return {
    name: 'filegrove-route',
    configureServer(server) {
      server.middlewares.use('/api/filegrove', (request, response) => {
        answer(request).then(
          (body) => {
            sendJson(response, 200, body);
          },
          (error: unknown) => {
            server.config.logger.error(String(error));
            sendJson(response, 502, { error: { code: 'TOKEN_FAILED' } });
          },
        );
      });
    },
  };
}

function answer({ headers, url = '' }: IncomingMessage): Promise<object> {
  const { pathname, searchParams } = new URL(url, 'http://localhost');

  return pathname === '/users'
    ? findPeople(searchParams.get('query') ?? '')
    : createSession(String(headers['x-playground-user']));
}

async function createSession(userId: string): Promise<DriveSession> {
  const { token } = (await callCore(
    'POST',
    `/v1/users/${encodeURIComponent(userId)}/tokens`,
    { name: userId },
  )) as { token: string };

  return { apiUrl: API_URL, canSearchUsers: true, token, userId };
}

/** Core has to know people before anyone can share with them. */
async function findPeople(query: string): Promise<{ users: FoundUser[] }> {
  const users = PEOPLE.filter(({ name }) => name.includes(query.toLowerCase()));

  if (users.length > 0) {
    await callCore('PUT', '/v1/users', {
      users: users.map(({ id, name }) => ({ id, name })),
    });
  }

  return { users };
}

async function callCore(
  method: string,
  path: string,
  body: object,
): Promise<unknown> {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-API-Key': API_KEY },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(
      `Filegrove answered ${String(response.status)} for ${path}`,
    );
  }

  return response.status === 204 ? undefined : response.json();
}

function sendJson(
  response: ServerResponse,
  status: number,
  body: object,
): void {
  response.writeHead(status, {
    'Cache-Control': 'no-store',
    'Content-Type': 'application/json',
  });
  response.end(JSON.stringify(body));
}

import type { ServerResponse } from 'node:http';
import type { Plugin } from 'vite';

const {
  VITE_FILEGROVE_API_URL: API_URL = 'http://localhost:3000',
  FILEGROVE_API_KEY: API_KEY = 'local-only-api-key-never-use-in-production',
} = process.env;

/**
 * Stands in for the backend of your app, which is the only place that knows the
 * API key. The playground has no sign-in, so anyone can be anyone. In a real
 * app, read who is signed in from your own session.
 */
export function tokenPlugin(): Plugin {
  return {
    name: 'filegrove-token',
    configureServer(server) {
      server.middlewares.use('/people', (request, response) => {
        const query = decodeURIComponent((request.url ?? '').slice(1));

        findPeople(query).then(
          (people) => {
            sendJson(response, 200, people);
          },
          (error: unknown) => {
            server.config.logger.error(String(error));
            sendJson(response, 502, { message: 'Filegrove did not answer' });
          },
        );
      });
      server.middlewares.use('/token', (request, response) => {
        const name = decodeURIComponent((request.url ?? '').slice(1));

        createToken(name).then(
          (token) => {
            sendJson(response, 200, { token });
          },
          (error: unknown) => {
            server.config.logger.error(String(error));
            sendJson(response, 502, { message: 'Filegrove did not answer' });
          },
        );
      });
    },
  };
}

const PEOPLE = [
  { externalId: 'mona', name: 'mona', details: 'mona@example.com' },
  { externalId: 'ali', name: 'ali', details: 'ali@example.com' },
  { externalId: 'aliaa', name: 'aliaa', details: 'aliaa@example.com' },
];

/** Core has to know a person before anyone can share with them. */
async function findPeople(query: string): Promise<typeof PEOPLE> {
  const people = PEOPLE.filter(({ name }) =>
    name.includes(query.toLowerCase()),
  );
  await Promise.all(
    people.map(({ externalId, name }) =>
      callCore(`${API_URL}/v1/users/${externalId}`, 'PUT', { name }),
    ),
  );

  return people;
}

async function createToken(name: string): Promise<string> {
  const userUrl = `${API_URL}/v1/users/${encodeURIComponent(name)}`;
  await callCore(userUrl, 'PUT', { name });
  const { token } = (await callCore(`${userUrl}/tokens`, 'POST')) as {
    token: string;
  };

  return token;
}

async function callCore(
  url: string,
  method: string,
  body?: object,
): Promise<unknown> {
  const response = await fetch(url, {
    method,
    headers: {
      'X-API-Key': API_KEY,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    throw new Error(`Filegrove answered ${String(response.status)} for ${url}`);
  }

  return response.json();
}

function sendJson(
  response: ServerResponse,
  status: number,
  body: object,
): void {
  response.writeHead(status, { 'Content-Type': 'application/json' });
  response.end(JSON.stringify(body));
}

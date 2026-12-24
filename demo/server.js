/**
 * Stands in for your app: it serves a page and gets tokens for its users. The
 * demo has no sign-in. In a real app, never take the user from the request:
 * read who is signed in from your own session.
 */
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';

const {
  API_URL = 'http://localhost:3000',
  PUBLIC_API_URL = API_URL,
  API_KEY,
  HOST = '127.0.0.1',
  PORT = '5173',
} = process.env;

if (!API_KEY) {
  throw new Error('Set API_KEY to the API key of Filegrove');
}

const PAGE_FILES = new Map([
  ['/', ['index.html', 'text/html']],
  ['/style.css', ['style.css', 'text/css']],
  ['/app.js', ['app.js', 'text/javascript']],
  ['/api.js', ['api.js', 'text/javascript']],
]);

const DEMO_USERS = ['mona', 'ali'];

/** Only your backend may do this, because it needs the API key. */
async function createToken(userName) {
  const userUrl = `${API_URL}/v1/users/${userName}`;
  const headers = { 'X-API-Key': API_KEY, 'Content-Type': 'application/json' };

  await request(userUrl, {
    method: 'PUT',
    headers,
    body: JSON.stringify({ name: userName }),
  });

  return request(`${userUrl}/tokens`, { method: 'POST', headers });
}

async function request(url, options) {
  const response = await fetch(url, options);

  if (!response.ok) {
    throw new Error(`Filegrove answered ${response.status} for ${url}`);
  }

  return response.json();
}

async function answer(method, path) {
  const pageFile = PAGE_FILES.get(path);

  if (method === 'GET' && pageFile) {
    const [name, type] = pageFile;
    const content = await readFile(
      new URL(`./public/${name}`, import.meta.url),
    );

    return { status: 200, type, content };
  }

  const userName = path.replace('/token/', '');

  if (
    method === 'POST' &&
    path.startsWith('/token/') &&
    DEMO_USERS.includes(userName)
  ) {
    const { token } = await createToken(userName);

    return {
      status: 200,
      type: 'application/json',
      content: JSON.stringify({ token, apiUrl: PUBLIC_API_URL }),
    };
  }

  return { status: 404, type: 'text/plain', content: 'Not found' };
}

const server = createServer(async (request, response) => {
  try {
    const { status, type, content } = await answer(request.method, request.url);

    response.writeHead(status, {
      'Content-Type': `${type}; charset=utf-8`,
      'Cache-Control': 'no-store',
    });
    response.end(content);
  } catch (error) {
    console.error(error);
    response.writeHead(502, { 'Content-Type': 'text/plain' });
    response.end('Filegrove did not answer');
  }
});

server.listen(Number(PORT), HOST, () => {
  console.log(`Demo: http://localhost:${PORT}`);
});

process.on('SIGTERM', () => server.close());

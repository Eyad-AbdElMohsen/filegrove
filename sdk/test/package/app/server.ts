import { openAsBlob } from 'node:fs';
import express from 'express';
import type { Request } from 'express';
import { FilegroveClient, FilegroveError } from '@filegrove/sdk/server';

const app = express();
const filegrove = new FilegroveClient({
  url: 'http://localhost:3000',
  apiKey: 'key',
});

// Both ways to write it get the request of Express.
app.use(
  '/api/filegrove',
  filegrove.nodeHandler({
    getUser: (request: Request) =>
      request.path === '/' ? { id: 1, name: 'Ali', team: 7 } : null,
    // The user has the type that `getUser` gives.
    searchUsers: async (query, user) => [
      { id: user.id.toFixed(), name: query, details: user.team.toFixed() },
    ],
  }),
);

export const handler = filegrove.handler({
  getUser: async (request) =>
    request.headers.has('Cookie') ? { id: '1', name: 'Ali' } : undefined,
});

export async function upload(): Promise<string> {
  try {
    const { id } = await filegrove
      .asUser('1')
      .files.upload(await openAsBlob('a.pdf'), { name: 'a.pdf' });

    return id;
  } catch (error) {
    if (error instanceof FilegroveError && error.code === 'QUOTA_EXCEEDED') {
      return '';
    }

    throw error;
  }
}

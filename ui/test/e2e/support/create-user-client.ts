import { randomUUID } from 'node:crypto';
import { DriveClient } from '@filegrove/sdk';
import type { DriveSession } from '@filegrove/sdk';

const ROUTE_URL = 'http://localhost:5173/api/filegrove';

/** A new user with an empty drive, and a client to fill it. */
export function createUserClient(): { drive: DriveClient; userName: string } {
  const userName = `user-${randomUUID()}`;
  const drive = new DriveClient({
    getSession: async ({ signal }) => {
      const response = await fetch(ROUTE_URL, {
        method: 'POST',
        headers: { 'X-Filegrove': '1', 'X-Playground-User': userName },
        signal,
      });

      return (await response.json()) as DriveSession;
    },
  });

  return { drive, userName };
}

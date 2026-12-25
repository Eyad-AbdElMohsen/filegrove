import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  fakeNetwork,
  refuse,
} from '../../../test/utilities/fake-network.utility.js';
import type { ConnectOptions } from '../types/connect-options.type.js';
import { FilegroveClient } from './filegrove-client.service.js';

const OPTIONS = {
  url: 'http://filegrove:3000/',
  apiKey: 'secret',
  publicUrl: 'https://files.example.com/',
};
const TOKENS = 'POST /v1/users/ali/tokens';
const ADDRESS = 'https://app.example.com/api/filegrove';

const giveToken = (): Response =>
  Response.json({ token: 'token', expiresInSeconds: 900 }, { status: 201 });

function call(
  options: ConnectOptions<Request>,
  { method = 'POST', path = '', headers = { 'X-Filegrove': '1' } } = {},
): Promise<Response> {
  const handler = new FilegroveClient(OPTIONS).handler(options);

  return handler(new Request(`${ADDRESS}${path}`, { method, headers }));
}

describe('FilegroveClient', () => {
  describe('settings', () => {
    beforeEach(() => {
      vi.stubEnv('FILEGROVE_URL', undefined);
      vi.stubEnv('FILEGROVE_API_KEY', undefined);
    });

    it('come from the environment', async () => {
      vi.stubEnv('FILEGROVE_URL', 'http://localhost:3000');
      vi.stubEnv('FILEGROVE_API_KEY', 'from-environment');
      const requests = fakeNetwork({
        'GET /v1/users/ali': () => Response.json({ id: 'ali' }),
      });

      await new FilegroveClient().users.get('ali');

      expect(requests[0]?.headers.get('X-API-Key')).toBe('from-environment');
      vi.unstubAllEnvs();
    });

    it('are named when they are missing or wrong', () => {
      expect(() => new FilegroveClient()).toThrow(/FILEGROVE_URL is not set/);
      expect(
        () => new FilegroveClient({ url: 'http://localhost:3000' }),
      ).toThrow(/FILEGROVE_API_KEY is not set/);
      expect(
        () => new FilegroveClient({ url: 'localhost:3000', apiKey: 'a' }),
      ).toThrow(/FILEGROVE_URL must be an address/);
    });
  });

  describe('the route', () => {
    const getUser = (): { id: string; name: string } => ({
      id: 'ali',
      name: 'Ali',
    });

    it('answers with a session for the user who is signed in', async () => {
      const requests = fakeNetwork({ [TOKENS]: giveToken });

      const response = await call({ getUser });

      expect(await response.json()).toEqual({
        apiUrl: 'https://files.example.com',
        userId: 'ali',
        token: 'token',
        canSearchUsers: false,
      });
      expect(response.headers.get('Cache-Control')).toBe('no-store');
      expect(requests[0]?.url).toBe(
        'http://filegrove:3000/v1/users/ali/tokens',
      );
      expect(requests[0]?.body).toEqual({ name: 'Ali' });
    });

    it.each([null, undefined])('refuses when the user is %s', async (user) => {
      const response = await call({ getUser: () => user });

      expect(response.status).toBe(401);
      expect(await response.json()).toEqual({
        error: { code: 'NOT_SIGNED_IN' },
      });
    });

    it('refuses a request without the header before it asks who it is', async () => {
      const spy = vi.fn(getUser);

      const response = await call({ getUser: spy }, { headers: {} as never });

      expect(response.status).toBe(403);
      expect(spy).not.toHaveBeenCalled();
    });

    it.each([
      ['GET', ''],
      ['POST', '/users'],
      ['DELETE', '/users'],
      ['GET', '/users?query=a'],
    ])('has nothing at %s %s without searchUsers', async (method, path) => {
      expect((await call({ getUser }, { method, path })).status).toBe(404);
    });

    it('saves the people it finds, so sharing with them works', async () => {
      const requests = fakeNetwork({
        'PUT /v1/users': () => Response.json({ items: [] }),
      });
      const searchUsers = vi.fn(() => [
        { id: 'mona', name: 'Mona', details: 'mona@example.com', secret: 'x' },
      ]);

      const response = await call(
        { getUser, searchUsers },
        { method: 'GET', path: '/users?query=mo%20na' },
      );

      expect(searchUsers).toHaveBeenCalledWith(
        'mo na',
        getUser(),
        expect.any(Request),
      );
      expect(requests[0]?.body).toEqual({
        users: [{ id: 'mona', name: 'Mona' }],
      });
      expect(await response.json()).toEqual({
        users: [{ id: 'mona', name: 'Mona', details: 'mona@example.com' }],
      });
    });

    it('asks Filegrove nothing when it finds nobody', async () => {
      const requests = fakeNetwork({});

      const response = await call(
        { getUser, searchUsers: () => [] },
        { method: 'GET', path: '/users?query=x' },
      );

      expect(await response.json()).toEqual({ users: [] });
      expect(requests).toEqual([]);
    });

    it('tells a suspended user, and hides other failures', async () => {
      const log = vi.spyOn(console, 'error').mockReturnValue();
      fakeNetwork({ [TOKENS]: () => refuse('USER_SUSPENDED', 403) });
      const suspended = await call({ getUser });
      fakeNetwork({ [TOKENS]: () => refuse('INVALID_API_KEY', 401) });
      const wrongKey = await call({ getUser });

      expect(await suspended.json()).toEqual({
        error: { code: 'USER_SUSPENDED' },
      });
      expect(wrongKey.status).toBe(502);
      expect(await wrongKey.json()).toEqual({
        error: { code: 'TOKEN_FAILED' },
      });
      expect(log).toHaveBeenCalledOnce();
    });

    it.each([undefined, '', 42])('refuses the user id %j', async (id) => {
      await expect(
        call({ getUser: () => ({ id: id as string, name: 'Ali' }) }),
      ).rejects.toThrow(/must be a string/);
    });

    it('works with plain Node.js, and gives errors to the framework', async () => {
      const failure = new Error('No database');
      const next = vi.fn();
      const users = [getUser];
      const handler = new FilegroveClient(OPTIONS).nodeHandler({
        getUser: () => {
          const work = users.shift();

          if (!work) {
            throw failure;
          }

          return work();
        },
      });
      const server = createServer((request, response) => {
        void handler(request, response, (error) => {
          next(error);
          response.writeHead(500).end();
        });
      });
      await new Promise<void>((resolve) => {
        server.listen(0, '127.0.0.1', resolve);
      });
      const { port } = server.address() as AddressInfo;
      const realFetch = globalThis.fetch;
      fakeNetwork({ [TOKENS]: giveToken });
      const send = (): Promise<Response> =>
        realFetch(`http://127.0.0.1:${port}/api/filegrove`, {
          method: 'POST',
          headers: { 'X-Filegrove': '1' },
        });

      const first = await send();
      const second = await send();
      server.close();

      expect(await first.json()).toMatchObject({ token: 'token' });
      expect(second.status).toBe(500);
      expect(next).toHaveBeenCalledExactlyOnceWith(failure);
    });
  });

  describe('asUser', () => {
    const answers = {
      'GET /v1/storage/usage': () => Response.json({ usedBytes: 0 }),
      [TOKENS]: giveToken,
    };

    it('uses one token for many calls', async () => {
      const requests = fakeNetwork(answers);
      const filegrove = new FilegroveClient(OPTIONS);

      await filegrove.asUser('ali').storage.getUsage();
      await filegrove.asUser('ali').storage.getUsage();

      expect(requests).toHaveLength(3);
      expect(requests[1]?.url).toBe('http://filegrove:3000/v1/storage/usage');
      expect(requests[1]?.headers.has('X-API-Key')).toBe(false);
    });

    it('gets a new token when the old one is refused or ends', async () => {
      vi.useFakeTimers({ toFake: ['Date'] });
      let isRefused = false;
      const requests = fakeNetwork({
        ...answers,
        'GET /v1/storage/usage': () => {
          if (isRefused) {
            isRefused = false;

            return refuse('INVALID_USER_TOKEN', 401);
          }

          return Response.json({ usedBytes: 0 });
        },
      });
      const filegrove = new FilegroveClient(OPTIONS);
      const countTokens = (): number =>
        requests.filter(({ url }) => url.endsWith('/tokens')).length;

      await filegrove.asUser('ali').storage.getUsage();
      isRefused = true;
      await filegrove.asUser('ali').storage.getUsage();
      expect(countTokens()).toBe(2);

      vi.advanceTimersByTime(14.5 * 60_000);
      await filegrove.asUser('ali').storage.getUsage();
      vi.useRealTimers();
      expect(countTokens()).toBe(3);
    });

    it('renames the user when the name is new', async () => {
      const requests = fakeNetwork(answers);
      const filegrove = new FilegroveClient(OPTIONS);

      await filegrove.asUser({ id: 'ali', name: 'Ali' }).storage.getUsage();
      await filegrove.asUser({ id: 'ali', name: 'Ali B' }).storage.getUsage();

      expect(requests[2]?.body).toEqual({ name: 'Ali B' });
    });
  });

  describe('users', () => {
    it('saves a list of any length', async () => {
      const requests = fakeNetwork({
        'PUT /v1/users': ({ body }) =>
          Response.json({ items: (body as { users: object[] }).users }),
      });
      const users = Array.from({ length: 150 }, (_, index) => ({
        id: `${index}`,
        name: 'Ali',
      }));

      expect(await new FilegroveClient(OPTIONS).users.save(users)).toEqual(
        users,
      );
      expect(requests).toHaveLength(2);
    });

    it('sends only what Filegrove keeps', async () => {
      const requests = fakeNetwork({
        'PUT /v1/users/ali': () => Response.json({}),
        'PUT /v1/users': () => Response.json({ items: [] }),
      });
      const user = { id: 'ali', name: 'Ali', email: 'ali@example.com' };
      const { users } = new FilegroveClient(OPTIONS);

      await users.save(user);
      await users.save([user]);

      expect(requests.map(({ body }) => body)).toEqual([
        { name: 'Ali' },
        { users: [{ id: 'ali', name: 'Ali' }] },
      ]);
    });

    it('has nothing to give away for someone it does not know', async () => {
      const requests = fakeNetwork({
        'POST /v1/users/ali/suspend': () => refuse('USER_NOT_FOUND', 404),
      });

      await new FilegroveClient(OPTIONS).users.offboard('ali', {
        giveFilesTo: 'mona',
      });

      expect(requests).toHaveLength(1);
    });

    it('blocks someone before it gives their files away', async () => {
      const requests = fakeNetwork({
        'POST /v1/users/a%2Fb/suspend': () => Response.json({ id: 'a/b' }),
        'POST /v1/users/a%2Fb/transfer': () =>
          new Response(null, { status: 204 }),
      });
      const { users } = new FilegroveClient(OPTIONS);

      await users.offboard('a/b', { giveFilesTo: 'mona' });

      expect(requests.map(({ body }) => body)).toEqual([
        undefined,
        { toUserId: 'mona' },
      ]);
    });
  });
});

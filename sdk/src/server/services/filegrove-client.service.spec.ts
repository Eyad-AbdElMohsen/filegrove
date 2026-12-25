import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { inspect } from 'node:util';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  fakeNetwork,
  refuse,
} from '../../../test/utilities/fake-network.utility.js';
import type { FilegroveClientOptions } from '../types/client-options.type.js';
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
      const start = (options?: FilegroveClientOptions): unknown =>
        new FilegroveClient(options).nodeHandler({ getUser: () => null });

      expect(() => start()).toThrow(/FILEGROVE_URL is not set/);
      expect(() => start({ url: 'http://localhost:3000' })).toThrow(
        /FILEGROVE_API_KEY is not set/,
      );
      expect(() => start({ url: 'localhost:3000', apiKey: 'a' })).toThrow(
        /FILEGROVE_URL must be an address/,
      );
    });

    it('are not needed for the build of a framework', async () => {
      const handler = new FilegroveClient().handler({
        getUser: () => ({ id: 'ali', name: 'Ali' }),
      });

      await expect(
        handler(
          new Request(ADDRESS, {
            method: 'POST',
            headers: { 'X-Filegrove': '1' },
          }),
        ),
      ).rejects.toThrow(/FILEGROVE_URL is not set/);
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
        userId: 'ali',
        users: [{ id: 'mona', name: 'Mona', details: 'mona@example.com' }],
      });
    });

    it('asks Filegrove nothing when it finds nobody', async () => {
      const requests = fakeNetwork({});

      const response = await call(
        { getUser, searchUsers: () => [] },
        { method: 'GET', path: '/users?query=x' },
      );

      expect(await response.json()).toEqual({ userId: 'ali', users: [] });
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

    it.each([undefined, null, '', 1.5, {}])(
      'refuses the user id %j',
      async (id) => {
        await expect(
          call({ getUser: () => ({ id: id as string, name: 'Ali' }) }),
        ).rejects.toThrow(/must be a string/);
      },
    );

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
        handler(request, response, (error) => {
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

  it('shows its key in no log', () => {
    const filegrove = new FilegroveClient(OPTIONS);

    expect(inspect(filegrove, { depth: 9 })).not.toContain('secret');
    expect(JSON.stringify(filegrove)).not.toContain('secret');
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

    it('takes a number as the id, and shares one request', async () => {
      const requests = fakeNetwork({
        ...answers,
        'POST /v1/users/7/tokens': giveToken,
      });
      const filegrove = new FilegroveClient(OPTIONS);

      await Promise.all([
        filegrove.asUser(7).storage.getUsage(),
        filegrove.asUser('7').storage.getUsage(),
      ]);

      expect(
        requests.filter(({ url }) => url.endsWith('/tokens')),
      ).toHaveLength(1);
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
});

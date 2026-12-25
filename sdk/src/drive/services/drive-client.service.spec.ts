import { describe, expect, it, vi } from 'vitest';
import {
  fakeNetwork,
  refuse,
} from '../../../test/utilities/fake-network.utility.js';
import type { FilegroveError } from '../../api/errors/filegrove.error.js';
import type { DriveClientOptions } from '../types/drive-client-options.type.js';
import { DriveClient } from './drive-client.service.js';

const ROUTE = 'POST /api/filegrove';
const API_URL = 'https://files.example.com/base';

/** A backend that gives out `token-1`, `token-2` and so on. */
function createRoute(userIds = ['ali']): () => Response {
  let count = 0;

  return () => {
    const userId = userIds[Math.min(count, userIds.length - 1)];
    count += 1;

    return Response.json({
      apiUrl: `${API_URL}/`,
      userId,
      token: `token-${count}`,
      canSearchUsers: true,
    });
  };
}

function createDrive(options: DriveClientOptions = {}): DriveClient {
  return new DriveClient({
    endpoint: 'https://app.example.com/api/filegrove/',
    ...options,
  });
}

function getFailure(work: Promise<unknown>): Promise<FilegroveError> {
  return work.then(
    () => Promise.reject(new Error('It did not fail')),
    (error: unknown) => error as FilegroveError,
  );
}

describe('DriveClient', () => {
  it('asks the route once for many requests', async () => {
    const requests = fakeNetwork({
      [ROUTE]: createRoute(),
      'GET /base/v1/storage/usage': () => Response.json({ usedBytes: 1 }),
    });
    const drive = createDrive({ headers: () => ({ Authorization: 'app' }) });

    await Promise.all([drive.storage.getUsage(), drive.storage.getUsage()]);

    const [route, ...others] = requests;
    expect(route?.headers.get('X-Filegrove')).toBe('1');
    expect(route?.headers.get('Authorization')).toBe('app');
    expect(others.map(({ headers }) => headers.get('Authorization'))).toEqual([
      'Bearer token-1',
      'Bearer token-1',
    ]);
  });

  it('replaces an expired token once for all, and sends again', async () => {
    const requests = fakeNetwork({
      [ROUTE]: createRoute(),
      'POST /base/v1/folders': ({ headers }) =>
        headers.get('Authorization') === 'Bearer token-1'
          ? refuse('INVALID_USER_TOKEN', 401)
          : Response.json({ id: 'folder' }, { status: 201 }),
    });
    const drive = createDrive();

    await Promise.all([
      drive.folders.create({ name: 'A' }),
      drive.folders.create({ name: 'B' }),
    ]);

    const urls = requests.map(({ url }) => url);
    expect(urls.filter((url) => url.endsWith('/filegrove'))).toHaveLength(2);
    expect(urls.filter((url) => url.endsWith('/folders'))).toHaveLength(4);
  });

  it('gives up when the new token is refused too', async () => {
    const requests = fakeNetwork({
      [ROUTE]: createRoute(),
      'POST /base/v1/folders': () => refuse('INVALID_USER_TOKEN', 401),
    });

    const error = await getFailure(createDrive().folders.create({ name: 'A' }));

    expect(error.code).toBe('INVALID_USER_TOKEN');
    expect(requests).toHaveLength(4);
  });

  it('closes itself when someone else signed in', async () => {
    const requests = fakeNetwork({ [ROUTE]: createRoute(['ali', 'mona']) });
    const onClose = vi.fn();
    const drive = createDrive({ onClose });
    await drive.getSession();

    const error = await getFailure(drive.getSession({ refresh: true }));

    expect(error.code).toBe('USER_CHANGED');
    expect(onClose).toHaveBeenCalledExactlyOnceWith(error);
    expect(await getFailure(drive.storage.getUsage())).toBe(error);
    expect(requests).toHaveLength(2);
  });

  it('sends nothing after it is closed, also when a token comes late', async () => {
    let answerRoute: (response: Response) => void = () => undefined;
    const requests = fakeNetwork({
      [ROUTE]: () =>
        new Promise((resolve) => {
          answerRoute = resolve;
        }),
    });
    const drive = createDrive();
    const usage = getFailure(drive.storage.getUsage());

    await vi.waitFor(() => {
      expect(requests).toHaveLength(1);
    });
    drive.close();
    drive.close();
    answerRoute(createRoute()());

    expect((await usage).name).toBe('AbortError');
    expect((await getFailure(drive.nodes.list())).name).toBe('AbortError');
    expect(requests).toHaveLength(1);
  });

  it.each([
    [
      'the page of a dev server',
      () => new Response('<html>'),
      'ROUTE_NOT_FOUND',
    ],
    ['JSON of another route', () => Response.json({}), 'ROUTE_NOT_FOUND'],
    ['404', () => new Response('', { status: 404 }), 'ROUTE_NOT_FOUND'],
    ['401', () => new Response('', { status: 401 }), 'NOT_SIGNED_IN'],
    [
      'another refusal',
      () => new Response('', { status: 403 }),
      'TOKEN_FAILED',
    ],
    ['our own error', () => refuse('USER_SUSPENDED', 403), 'USER_SUSPENDED'],
  ])('explains when the route answers with %s', async (_case, answer, code) => {
    fakeNetwork({ [ROUTE]: answer });

    expect((await getFailure(createDrive().getSession())).code).toBe(code);
  });

  it('asks the route again after a failure', async () => {
    const answers = [() => refuse('NOT_SIGNED_IN', 401), createRoute()];
    fakeNetwork({ [ROUTE]: () => (answers.shift() ?? createRoute())() });
    const drive = createDrive();

    await getFailure(drive.getSession());

    expect(await drive.getSession()).toMatchObject({
      userId: 'ali',
      apiUrl: API_URL,
    });
  });

  it('searches people only when the backend can', async () => {
    const users = [{ id: 'mona', name: 'Mona' }];
    const requests = fakeNetwork({
      [ROUTE]: createRoute(),
      'GET /api/filegrove/users': () => Response.json({ userId: 'ali', users }),
    });

    expect(await createDrive().searchUsers('mo na&x')).toEqual(users);
    expect(requests[1]?.url).toContain('/users?query=mo+na%26x');

    const quiet = createDrive({
      getSession: () =>
        Promise.resolve({
          apiUrl: API_URL,
          userId: 'ali',
          token: 'token',
          canSearchUsers: false,
        }),
    });
    expect(await quiet.searchUsers('mona')).toEqual([]);
  });

  it('stops when the app has another user during a search', async () => {
    fakeNetwork({
      [ROUTE]: createRoute(),
      'GET /api/filegrove/users': () =>
        Response.json({ userId: 'sara', users: [] }),
    });
    const drive = createDrive();

    await expect(drive.searchUsers('mona')).rejects.toMatchObject({
      code: 'USER_CHANGED',
    });
    await expect(drive.nodes.list()).rejects.toMatchObject({
      code: 'USER_CHANGED',
    });
  });

  it('stops one call that waits for the session, and not the others', async () => {
    let answerRoute: (response: Response) => void = () => undefined;
    fakeNetwork({
      [ROUTE]: () =>
        new Promise((resolve) => {
          answerRoute = resolve;
        }),
      'GET /base/v1/nodes': () => Response.json({ items: [] }),
    });
    const drive = createDrive();
    const controller = new AbortController();

    const stopped = drive.nodes.list({ signal: controller.signal });
    const other = drive.nodes.list();
    await new Promise((resolve) => {
      setTimeout(resolve);
    });
    controller.abort();
    await expect(stopped).rejects.toMatchObject({ name: 'AbortError' });
    answerRoute(createRoute()());

    expect(await other).toEqual({ items: [] });
  });

  describe('fetch', () => {
    it('sends other requests with the token', async () => {
      const requests = fakeNetwork({
        [ROUTE]: createRoute(),
        'GET /base/v1/uploads': () => Response.json({ items: [] }),
      });
      const drive = createDrive();

      await drive.fetch('/v1/uploads?limit=1');
      await drive.fetch(new Request(`${API_URL}/v1/uploads`));

      expect(requests[1]?.url).toBe(`${API_URL}/v1/uploads?limit=1`);
      expect(requests[2]?.headers.get('Authorization')).toBe('Bearer token-1');
    });

    it.each([
      'https://evil.example.com/base/v1/uploads',
      'https://files.example.com/other/v1/uploads',
      'https://files.example.com/base/v1/../../other',
      '/../v1/uploads',
      '//evil.example.com/v1/uploads',
    ])('never sends the token to %s', async (address) => {
      const requests = fakeNetwork({ [ROUTE]: createRoute() });

      const error = await getFailure(createDrive().fetch(address));

      expect(error).toBeInstanceOf(TypeError);
      expect(requests).toHaveLength(1);
    });
  });

  describe('repeating', () => {
    it('sends a read again when the network fails', async () => {
      vi.useFakeTimers();
      let failures = 2;
      fakeNetwork({
        [ROUTE]: createRoute(),
        'GET /base/v1/storage/usage': () => {
          failures -= 1;

          return failures < 0
            ? Response.json({ usedBytes: 1 })
            : Response.error();
        },
      });

      const usage = createDrive().storage.getUsage();
      await vi.runAllTimersAsync();
      vi.useRealTimers();

      expect(await usage).toEqual({ usedBytes: 1 });
    });

    it('never repeats a write that may have worked', async () => {
      const requests = fakeNetwork({
        [ROUTE]: createRoute(),
        'POST /base/v1/folders': () => {
          throw new TypeError('Lost');
        },
      });

      const error = await getFailure(
        createDrive().folders.create({ name: 'A' }),
      );

      expect(error.code).toBe('NETWORK_FAILED');
      expect(requests).toHaveLength(2);
    });
  });

  it('cancels one request with the reason of its signal', async () => {
    fakeNetwork({ [ROUTE]: createRoute() });
    const controller = new AbortController();
    const reason = new Error('Enough');
    controller.abort(reason);

    const work = createDrive().nodes.list({ signal: controller.signal });

    expect(await getFailure(work)).toBe(reason);
  });

  it('tells what it changed', async () => {
    fakeNetwork({
      [ROUTE]: createRoute(),
      'DELETE /base/v1/nodes/a/grants/ali': () =>
        Response.json({ role: null, sourceNodeId: null }),
      'DELETE /base/v1/nodes/a/grants/mona': () =>
        Response.json({ role: null, sourceNodeId: null }),
      'POST /base/v1/nodes/trash': () => Response.json({ items: [] }),
    });
    const onChange = vi.fn();
    const drive = createDrive({ onChange });

    await drive.nodes.unshare('a', { userId: 'ali' });
    await drive.nodes.unshare('a', { userId: 'mona' });
    await drive.nodes.trash('b');

    expect(onChange.mock.calls).toEqual([
      [{ action: 'leave', nodeIds: ['a'] }],
      [{ action: 'share', nodeIds: ['a'] }],
      [{ action: 'trash', nodeIds: ['b'] }],
    ]);
  });
});

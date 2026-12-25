import { describe, expect, it } from 'vitest';
import {
  fakeNetwork,
  refuse,
} from '../../../test/utilities/fake-network.utility.js';
import { FilegroveClient } from './filegrove-client.service.js';

describe('UsersService', () => {
  const filegrove = new FilegroveClient({
    url: 'http://filegrove:3000',
    apiKey: 'secret',
  });

  it('saves a list of any length', async () => {
    const requests = fakeNetwork({
      'PUT /v1/users': ({ body }) =>
        Response.json({ items: (body as { users: object[] }).users }),
    });
    const users = Array.from({ length: 150 }, (_, index) => ({
      id: `${index}`,
      name: 'Ali',
    }));

    expect(await filegrove.users.save(users)).toEqual(users);
    expect(requests).toHaveLength(2);
  });

  it('sends only what Filegrove keeps', async () => {
    const requests = fakeNetwork({
      'PUT /v1/users/ali': () => Response.json({}),
      'PUT /v1/users': () => Response.json({ items: [] }),
    });
    const user = { id: 'ali', name: 'Ali', email: 'ali@example.com' };
    const { users } = filegrove;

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

    await filegrove.users.offboard('ali', {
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
    const { users } = filegrove;

    await users.offboard('a/b', { giveFilesTo: 'mona' });

    expect(requests.map(({ body }) => body)).toEqual([
      undefined,
      { toUserId: 'mona' },
    ]);
  });
});

import { describe, expect, it } from 'vitest';
import {
  fakeNetwork,
  refuse,
} from '../../../test/utilities/fake-network.utility.js';
import { DriveClient } from './drive-client.service.js';

function createDrive(): DriveClient {
  return new DriveClient({
    getSession: () =>
      Promise.resolve({
        apiUrl: 'https://files.example.com',
        userId: 'ali',
        token: 'token',
        canSearchUsers: false,
      }),
  });
}

describe('NodesService', () => {
  describe('find', () => {
    const file = { id: 'file', type: 'file', isInTrash: false };
    const ancestors = [{ id: 'top' }, { id: 'folder' }];

    it.each([
      ['a folder above', { ...file, ancestors }, 'top', true],
      ['another folder', { ...file, ancestors }, 'other', false],
      ['itself', { ...file, ancestors }, 'file', false],
      ['trash', { ...file, ancestors, isInTrash: true }, 'top', false],
    ])('checks that it is inside %s', async (_case, node, inside, isFound) => {
      fakeNetwork({ 'GET /v1/nodes/file': () => Response.json(node) });

      const found = await createDrive().nodes.find('file', { inside });

      expect(found !== null).toBe(isFound);
    });

    it('returns null for what the user may not see', async () => {
      fakeNetwork({});

      expect(await createDrive().nodes.find('file')).toBeNull();
    });

    it('fails for other reasons', async () => {
      fakeNetwork({ 'GET /v1/nodes/file': () => refuse('BAD_REQUEST', 400) });

      await expect(createDrive().nodes.find('file')).rejects.toMatchObject({
        code: 'BAD_REQUEST',
      });
    });

    it('finds only files through `files`', async () => {
      const folder = { ...file, type: 'folder', ancestors };
      fakeNetwork({ 'GET /v1/nodes/file': () => Response.json(folder) });

      expect(await createDrive().files.find('file')).toBeNull();
    });
  });

  it('iterates over all the pages of a folder', async () => {
    fakeNetwork({
      'GET /v1/nodes/folder/children': ({ url }) =>
        url.includes('cursor=next')
          ? Response.json({ items: [{ id: 'c' }], nextCursor: null })
          : Response.json({
              items: [{ id: 'a' }, { id: 'b' }],
              nextCursor: 'next',
            }),
    });

    const ids: string[] = [];
    for await (const { id } of createDrive().nodes.iterate({
      parentId: 'folder',
    })) {
      ids.push(id);
    }

    expect(ids).toEqual(['a', 'b', 'c']);
  });

  it('looks up any number of ids, each of them once', async () => {
    const requests = fakeNetwork({
      'POST /v1/nodes/lookup': ({ body }) =>
        Response.json({
          items: (body as { nodeIds: string[] }).nodeIds.map((id) => ({ id })),
        }),
    });
    const ids = Array.from({ length: 250 }, (_, index) => `id-${index}`);

    const nodes = await createDrive().nodes.getMany([...ids, 'id-0']);

    expect(nodes.map(({ id }) => id)).toEqual(ids);
    expect(requests).toHaveLength(3);
    expect(await createDrive().nodes.getMany([])).toEqual([]);
  });

  it.each(['', '.', '..'])('refuses the id %j', async (nodeId) => {
    fakeNetwork({});

    await expect(createDrive().nodes.get(nodeId)).rejects.toThrow(TypeError);
  });
});

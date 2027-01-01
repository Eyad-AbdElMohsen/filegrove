import { DriveClient } from '@filegrove/sdk';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { createFile } from '../../../../test/mocks/create-node.js';
import { API_URL, mockCore } from '../../../../test/mocks/mock-core.js';
import { MAX_ITEMS_PER_CHANGE } from '../../items/index.js';
import { changeWholeTrash } from './change-whole-trash.js';

const NODES_URL = `${API_URL}/v1/nodes`;
const PAGE_SIZE = 100;

/** A trash with this many items. Returns how many each request has deleted. */
function mockTrash(itemCount: number): number[] {
  const deletions: number[] = [];
  let nodes = Array.from({ length: itemCount }, () => createFile());
  mockCore.use(
    http.get(NODES_URL, ({ request }) => {
      const start = Number(new URL(request.url).searchParams.get('cursor'));
      const end = start + PAGE_SIZE;

      return HttpResponse.json({
        items: nodes.slice(start, end),
        nextCursor: end < nodes.length ? String(end) : null,
      });
    }),
    http.post<never, { nodeIds: string[] }>(
      `${NODES_URL}/delete`,
      async ({ request }) => {
        const { nodeIds } = await request.json();
        deletions.push(nodeIds.length);
        nodes = nodes.filter(({ id }) => !nodeIds.includes(id));

        return HttpResponse.json({});
      },
    ),
  );

  return deletions;
}

describe('changeWholeTrash', () => {
  it.each([
    [0, []],
    [250, [250]],
    [MAX_ITEMS_PER_CHANGE, [MAX_ITEMS_PER_CHANGE]],
    [1050, [MAX_ITEMS_PER_CHANGE, 50]],
  ])('deletes %i items', async (itemCount, expected) => {
    const deletions = mockTrash(itemCount);

    await changeWholeTrash(new DriveClient(), 'delete');

    expect(deletions).toEqual(expected);
  });
});

import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { createErrorResponse } from '../../../../test/mocks/create-error-response.js';
import { createFile } from '../../../../test/mocks/create-node.js';
import { API_URL, mockCore } from '../../../../test/mocks/mock-core.js';
import { MONA } from '../../../../test/mocks/users.constant.js';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { Filegrove } from '../../../filegrove.component.js';

const NODES_URL = `${API_URL}/v1/nodes`;

/** Lists the item until a change is sent to the path, and returns the bodies. */
function mockItem(
  node: Schemas['NodeViewResponseDto'],
  changePath: string,
): unknown[] {
  const bodies: unknown[] = [];
  mockCore.use(
    http.get(NODES_URL, () =>
      HttpResponse.json({
        items: bodies.length === 0 ? [node] : [],
        nextCursor: null,
      }),
    ),
    http.post(`${NODES_URL}/${changePath}`, async ({ request }) => {
      bodies.push(await request.json());

      return HttpResponse.json({ items: [] });
    }),
  );

  return bodies;
}

function renderDrive(): void {
  render(
    <Filegrove apiUrl={API_URL} getToken={() => Promise.resolve('token')} />,
  );
}

async function chooseAction(action: string): Promise<void> {
  renderDrive();
  await userEvent.click(
    await screen.findByRole('button', { name: 'Actions for plan.pdf' }),
  );
  await userEvent.click(await screen.findByRole('menuitem', { name: action }));
}

const PLAN = createFile({ id: 'plan', name: 'plan.pdf' });
const TRASHED_PLAN = { ...PLAN, isInTrash: true, canMove: false };

describe('Trash', () => {
  it.each([
    ['Move to trash', 'trash', PLAN],
    ['Restore', 'restore', TRASHED_PLAN],
  ])('changes at once: %s', async (action, path, node) => {
    const bodies = mockItem(node, path);

    await chooseAction(action);

    expect(await screen.findByText('You have no files yet.')).toBeVisible();
    expect(bodies).toEqual([{ nodeIds: ['plan'] }]);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('explains why an item cannot come back yet', async () => {
    mockItem(TRASHED_PLAN, 'restore');
    mockCore.use(
      http.post(`${NODES_URL}/restore`, () =>
        createErrorResponse(409, 'PARENT_IN_TRASH'),
      ),
    );

    await chooseAction('Restore');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Restore it first',
    );
  });

  it('deletes only after the user has agreed', async () => {
    const bodies = mockItem(TRASHED_PLAN, 'delete');

    await chooseAction('Delete forever');
    const dialog = await screen.findByRole('dialog', {
      name: 'Delete 1 item forever?',
    });
    expect(within(dialog).getByText('plan.pdf')).toBeVisible();
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Cancel' }),
    );
    expect(dialog).not.toBeInTheDocument();
    expect(bodies).toEqual([]);

    await userEvent.click(
      screen.getByRole('button', { name: 'Actions for plan.pdf' }),
    );
    await userEvent.click(
      await screen.findByRole('menuitem', { name: 'Delete forever' }),
    );
    await userEvent.click(
      await screen.findByRole('button', { name: 'Delete forever' }),
    );

    expect(await screen.findByText('You have no files yet.')).toBeVisible();
    expect(bodies).toEqual([{ nodeIds: ['plan'] }]);
  });

  it('names everything that a selection deletes', async () => {
    const bodies: unknown[] = [];
    mockCore.use(
      http.get(NODES_URL, () =>
        HttpResponse.json({
          items: [
            TRASHED_PLAN,
            { ...TRASHED_PLAN, id: 'old', name: 'old.txt' },
          ],
          nextCursor: null,
        }),
      ),
      http.post(`${NODES_URL}/delete`, async ({ request }) => {
        bodies.push(await request.json());

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderDrive();
    await userEvent.click(await screen.findByRole('row', { name: 'plan.pdf' }));
    await userEvent.keyboard('{Control>}a{/Control}');
    await userEvent.click(
      screen.getByRole('button', { name: 'Actions for the selection' }),
    );
    await userEvent.click(
      await screen.findByRole('menuitem', { name: 'Delete forever' }),
    );

    const dialog = await screen.findByRole('dialog', {
      name: 'Delete 2 items forever?',
    });
    expect(
      within(dialog)
        .getAllByRole('listitem')
        .map(({ textContent }) => textContent),
    ).toEqual(['plan.pdf', 'old.txt']);
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Delete forever' }),
    );
    await expect.poll(() => bodies).toEqual([{ nodeIds: ['plan', 'old'] }]);
  });

  it('cannot be asked twice for the same item', async () => {
    mockItem(PLAN, 'trash');
    mockCore.use(http.post(`${NODES_URL}/trash`, () => delay('infinite')));

    await chooseAction('Move to trash');
    await userEvent.click(
      screen.getByRole('button', { name: 'Actions for plan.pdf' }),
    );

    expect(
      await screen.findByRole('menuitem', { name: 'Move to trash' }),
    ).toHaveAttribute('aria-disabled', 'true');
  });

  it('tells whom a removal affects before it removes', async () => {
    const bodies = mockItem(
      { ...PLAN, role: 'editor', ownRole: 'editor' },
      'remove',
    );
    mockCore.use(
      http.post(`${NODES_URL}/remove/preview`, () =>
        HttpResponse.json({ itemCount: 12, affectedUserCount: 1 }),
      ),
    );

    await chooseAction('Remove from my drive');
    expect(
      await screen.findByText(
        'This removes 12 items in total, and 1 person can lose access.',
      ),
    ).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Remove' }));

    expect(await screen.findByText('You have no files yet.')).toBeVisible();
    expect(bodies).toEqual([{ nodeIds: ['plan'] }]);
  });

  it('removes nothing when the effect is unknown', async () => {
    mockItem({ ...PLAN, role: 'editor', ownRole: 'editor' }, 'remove');
    mockCore.use(
      http.post(`${NODES_URL}/remove/preview`, () =>
        createErrorResponse(404, 'NODE_NOT_FOUND'),
      ),
    );

    await chooseAction('Remove from my drive');

    expect(await screen.findByRole('alert')).toHaveTextContent('no longer');
    expect(screen.getByRole('button', { name: 'Remove' })).toBeDisabled();
  });

  it('gives up the own access', async () => {
    const leavers: unknown[] = [];
    mockItem(
      { ...PLAN, role: 'viewer', ownRole: 'viewer', isInOwnDrive: false },
      'none',
    );
    mockCore.use(
      http.delete(`${NODES_URL}/plan/grants/:externalId`, ({ params }) => {
        leavers.push(params.externalId);

        return HttpResponse.json({ role: null, sourceNodeId: null });
      }),
    );

    await chooseAction('Remove my access');
    await userEvent.click(
      await screen.findByRole('button', { name: 'Remove' }),
    );

    await expect.poll(() => leavers).toEqual([MONA.externalId]);
    await expect
      .poll(() => screen.queryByRole('dialog'))
      .not.toBeInTheDocument();
  });
});

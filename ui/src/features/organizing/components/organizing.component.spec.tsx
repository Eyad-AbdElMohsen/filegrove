import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { createErrorResponse } from '../../../../test/mocks/create-error-response.js';
import {
  createFile,
  createFolder,
} from '../../../../test/mocks/create-node.js';
import { API_URL, mockCore } from '../../../../test/mocks/mock-core.js';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { Filegrove } from '../../../filegrove.component.js';
import type { FilegroveLocation } from '../../../types/filegrove-location.type.js';

const NODES_URL = `${API_URL}/v1/nodes`;

function renderDrive(location?: FilegroveLocation): void {
  render(
    <Filegrove
      apiUrl={API_URL}
      getToken={() => Promise.resolve('token')}
      location={location}
    />,
  );
}

/** Lists these items, and remembers what is sent to change them. */
function mockItems(nodes: Schemas['NodeViewResponseDto'][]): unknown[] {
  const bodies: unknown[] = [];
  const answer = async ({
    request,
  }: {
    request: Request;
  }): Promise<Response> => {
    bodies.push(await request.json());

    return HttpResponse.json({});
  };
  mockCore.use(
    http.get(NODES_URL, () =>
      HttpResponse.json({ items: nodes, nextCursor: null }),
    ),
    http.post(`${API_URL}/v1/folders`, answer),
    http.post(`${NODES_URL}/move`, answer),
    http.post(`${NODES_URL}/group`, answer),
    http.patch(`${NODES_URL}/:nodeId`, answer),
  );

  return bodies;
}

function mockFolder(
  folder: Schemas['NodeViewResponseDto'],
  items: Schemas['NodeViewResponseDto'][] = [],
): void {
  mockCore.use(
    http.get(`${NODES_URL}/${folder.id}`, () =>
      HttpResponse.json({ ...folder, ancestors: [] }),
    ),
    http.get(`${NODES_URL}/${folder.id}/children`, () =>
      HttpResponse.json({ items, nextCursor: null }),
    ),
  );
}

async function chooseAction(menuName: string, action: string): Promise<void> {
  await userEvent.click(await screen.findByRole('button', { name: menuName }));
  await userEvent.click(await screen.findByRole('menuitem', { name: action }));
}

describe('Organizing', () => {
  it('creates a folder', async () => {
    const bodies = mockItems([]);
    renderDrive();

    await userEvent.click(
      await screen.findByRole('button', { name: 'New folder' }),
    );
    const input = screen.getByRole('textbox', { name: 'Name' });
    expect(input).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Create' })).toBeDisabled();

    await userEvent.type(input, 'a/b');
    expect(screen.getByText(/cannot have a slash/)).toBeVisible();
    expect(screen.getByRole('button', { name: 'Create' })).toBeDisabled();

    await userEvent.clear(input);
    await userEvent.type(input, ' Work {Enter}');

    await expect
      .poll(() => screen.queryByRole('dialog'))
      .not.toBeInTheDocument();
    expect(bodies).toEqual([{ name: 'Work', parentId: null }]);
  });

  it.each([
    ['a folder to view', { role: 'viewer', ownRole: 'viewer' } as const],
    ['a folder in trash', { isInTrash: true }],
  ])('has no button for a new folder in %s', async (_, values) => {
    mockFolder(createFolder({ id: 'work', name: 'Work', ...values }));
    renderDrive({ section: 'myFiles', folderId: 'work' });

    await screen.findByRole('heading', { name: 'Work' });
    expect(
      screen.queryByRole('button', { name: 'New folder' }),
    ).not.toBeInTheDocument();
  });

  it('selects the name without the extension, and keeps the dialog after a failure', async () => {
    mockItems([createFile({ id: 'plan', name: 'plan.pdf' })]);
    mockCore.use(
      http.patch(`${NODES_URL}/plan`, () =>
        createErrorResponse(403, 'INSUFFICIENT_ROLE'),
      ),
    );
    renderDrive();
    await chooseAction('Actions for plan.pdf', 'Rename');

    await userEvent.keyboard('budget{Enter}');

    expect(await screen.findByRole('alert')).toHaveTextContent('not allowed');
    expect(screen.getByRole('textbox')).toHaveValue('budget.pdf');
  });

  it('groups the selected items', async () => {
    const bodies = mockItems([
      createFile({ id: 'a', name: 'a.pdf' }),
      createFile({ id: 'b', name: 'b.pdf' }),
    ]);
    renderDrive();
    await userEvent.click(await screen.findByRole('row', { name: 'a.pdf' }));
    await userEvent.keyboard('{Control>}a{/Control}');

    await chooseAction(
      'Actions for the selection',
      'New folder with selection',
    );
    expect(
      screen.getByRole('dialog', { name: 'New folder with 2 items' }),
    ).toBeVisible();
    await userEvent.keyboard('Work{Enter}');

    await expect
      .poll(() => bodies)
      .toEqual([{ name: 'Work', nodeIds: ['a', 'b'] }]);
  });

  it('moves an item to a folder that the user opens in the dialog', async () => {
    const work = createFolder({ id: 'work', name: 'Work' });
    const home = createFolder({ id: 'home', name: 'Home' });
    const bodies = mockItems([home, work]);
    mockFolder(work);
    renderDrive();
    await chooseAction('Actions for Home', 'Move');

    const dialog = await screen.findByRole('dialog', { name: 'Move 1 item' });
    const moveButton = within(dialog).getByRole('button', {
      name: 'Move here',
    });
    expect(moveButton).toBeDisabled();
    expect(
      await within(dialog).findByRole('button', { name: /Home/ }),
    ).toBeDisabled();

    await userEvent.click(within(dialog).getByRole('button', { name: /Work/ }));
    expect(
      await within(dialog).findByText('There are no folders here.'),
    ).toBeVisible();
    expect(within(dialog).getByRole('heading', { name: 'Work' })).toHaveFocus();
    await userEvent.click(moveButton);

    await expect
      .poll(() => bodies)
      .toEqual([{ nodeIds: ['home'], destinationId: 'work' }]);
  });

  it('stays open and in the same folder until core has answered', async () => {
    const work = createFolder({ id: 'work', name: 'Work' });
    mockItems([createFolder({ name: 'Home' }), work]);
    mockFolder(work);
    mockCore.use(http.post(`${NODES_URL}/move`, () => delay('infinite')));
    renderDrive();
    await chooseAction('Actions for Home', 'Move');
    const dialog = await screen.findByRole('dialog');
    await userEvent.click(
      await within(dialog).findByRole('button', { name: /Work/ }),
    );
    await within(dialog).findByText('There are no folders here.');
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Move here' }),
    );

    await userEvent.keyboard('{Escape}');
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'My files' }),
    );

    expect(within(dialog).getByRole('heading', { name: 'Work' })).toBeVisible();
    expect(
      within(dialog).getByRole('button', { name: 'Cancel' }),
    ).toBeDisabled();
  });

  it('groups inside a folder that is open by link only', async () => {
    const folder = createFolder({
      id: 'work',
      name: 'Work',
      isInOwnDrive: false,
      ownRole: null,
      role: 'editor',
    });
    mockFolder(folder, [
      createFile({ name: 'plan.pdf', isInOwnDrive: false, parentId: null }),
    ]);
    renderDrive({ section: 'sharedWithMe', folderId: 'work' });

    await userEvent.click(
      await screen.findByRole('button', { name: 'Actions for plan.pdf' }),
    );

    expect(
      await screen.findByRole('menuitem', {
        name: 'New folder with selection',
      }),
    ).toBeVisible();
  });

  it('explains why a move is refused', async () => {
    const work = createFolder({ id: 'work', name: 'Work' });
    mockItems([createFolder({ name: 'Home' }), work]);
    mockFolder(work);
    mockCore.use(
      http.post(`${NODES_URL}/move`, () =>
        createErrorResponse(409, 'TOO_DEEP'),
      ),
    );
    renderDrive();
    await chooseAction('Actions for Home', 'Move');
    const dialog = await screen.findByRole('dialog');

    await userEvent.click(
      await within(dialog).findByRole('button', { name: /Work/ }),
    );
    await within(dialog).findByText('There are no folders here.');
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Move here' }),
    );

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'too many folders',
    );
  });
});

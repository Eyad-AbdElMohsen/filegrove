import type { NodeView } from '@filegrove/sdk';
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import {
  createFile,
  createFolder,
} from '../../../../test/mocks/create-node.js';
import { API_URL, mockCore } from '../../../../test/mocks/mock-core.js';
import { Filegrove } from '../../../filegrove.js';

const NODES_URL = `${API_URL}/v1/nodes`;

const FILES = [
  createFile({ id: 'a', name: 'a.pdf' }),
  createFile({ id: 'b', name: 'b.pdf' }),
];

/** Lists these items, and remembers what moves to the trash and back. */
function renderItems(nodes: NodeView[]): unknown[] {
  const changes: unknown[] = [];
  mockCore.use(
    http.get(NODES_URL, () =>
      HttpResponse.json({ items: nodes, nextCursor: null }),
    ),
    ...['trash', 'restore'].map((action) =>
      http.post(`${NODES_URL}/${action}`, async ({ request }) => {
        changes.push([action, await request.json()]);

        return HttpResponse.json({});
      }),
    ),
  );
  render(<Filegrove />);

  return changes;
}

async function rightClick(element: Element): Promise<void> {
  await userEvent.pointer({ keys: '[MouseRight]', target: element });
}

function getMenuTexts(): (string | null)[] {
  return screen.getAllByRole('menuitem').map(({ textContent }) => textContent);
}

describe('Acting on items', () => {
  it('opens the menu of an item with the right button, and selects it', async () => {
    renderItems(FILES);
    await userEvent.click(await screen.findByRole('row', { name: 'a.pdf' }));

    await rightClick(screen.getByText('b.pdf'));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Rename' }));

    expect(screen.getByRole('textbox')).toHaveValue('b.pdf');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('keeps the selection when the right button clicks inside it', async () => {
    renderItems(FILES);
    await userEvent.click(await screen.findByRole('row', { name: 'a.pdf' }));
    await userEvent.keyboard('{Control>}a{/Control}');

    await rightClick(screen.getByText('b.pdf'));

    expect(getMenuTexts()).toContain('Move to trash');
    expect(getMenuTexts()).not.toContain('Rename');
    expect(screen.getByText('2 selected')).toBeInTheDocument();
  });

  it('adds items from the menu beside them', async () => {
    renderItems(FILES);
    await screen.findByText('a.pdf');

    await rightClick(screen.getByRole('grid'));

    expect(getMenuTexts()).toEqual([
      'New folder',
      'Upload files',
      'Upload folder',
      'Select all',
    ]);
    await userEvent.click(screen.getByRole('menuitem', { name: 'New folder' }));
    expect(screen.getByRole('dialog', { name: 'New folder' })).toBeVisible();
  });

  it('moves items to the trash with Delete, and brings them back', async () => {
    const changes = renderItems(FILES);
    await userEvent.click(await screen.findByRole('row', { name: 'a.pdf' }));

    await userEvent.keyboard('{Delete}');
    expect(await screen.findByText('Moved 1 item to the trash.')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));

    await expect
      .poll(() => changes)
      .toEqual([
        ['trash', { nodeIds: ['a'] }],
        ['restore', { nodeIds: ['a'] }],
      ]);
    expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull();
  });

  it('asks before Delete removes something forever', async () => {
    renderItems([createFile({ id: 'a', name: 'a.pdf', isInTrash: true })]);
    await userEvent.click(await screen.findByRole('row', { name: 'a.pdf' }));

    await userEvent.keyboard('{Delete}');

    expect(
      await screen.findByRole('dialog', { name: 'Delete 1 item forever?' }),
    ).toBeVisible();
  });

  it('renames with F2, and leaves the keys of the dialog alone', async () => {
    const changes = renderItems(FILES);
    await userEvent.click(await screen.findByRole('row', { name: 'a.pdf' }));

    await userEvent.keyboard('{F2}');
    await userEvent.keyboard('{Delete}');

    expect(screen.getByRole('textbox')).toHaveValue('.pdf');
    expect(changes).toEqual([]);
  });

  it('does nothing with Delete when the user may not delete', async () => {
    const changes = renderItems([
      createFolder({ name: 'Work', role: 'viewer', ownRole: 'viewer' }),
    ]);
    await userEvent.click(
      await screen.findByRole('row', { name: 'Folder Work' }),
    );

    await userEvent.keyboard('{Delete}{F2}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(changes).toEqual([]);
  });

  it('selects the items with Control+A after a click beside them', async () => {
    renderItems(FILES);
    await screen.findByText('a.pdf');

    await userEvent.click(screen.getByRole('grid'));
    await userEvent.keyboard('{Control>}a{/Control}');

    expect(screen.getByText('2 selected')).toBeInTheDocument();
  });
});

import type { NodeView } from '@filegrove/sdk';
import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { createFile } from '../../../../test/mocks/create-node.js';
import { API_URL, mockCore } from '../../../../test/mocks/mock-core.js';
import { Filegrove } from '../../../filegrove.js';

const NODES_URL = `${API_URL}/v1/nodes`;

/** Shows a trash with these items, and remembers what happens to them. */
function renderTrash(nodes: NodeView[]): string[] {
  const changes: string[] = [];
  mockCore.use(
    http.get(NODES_URL, () =>
      HttpResponse.json({
        items: changes.length === 0 ? nodes : [],
        nextCursor: null,
      }),
    ),
    ...['delete', 'restore'].map((action) =>
      http.post(`${NODES_URL}/${action}`, () => {
        changes.push(action);

        return HttpResponse.json({});
      }),
    ),
  );
  render(<Filegrove location={{ section: 'trash' }} />);

  return changes;
}

const TRASHED = [createFile({ name: 'old.pdf', isInTrash: true })];

describe('TrashActions', () => {
  it('asks before it empties the trash', async () => {
    const changes = renderTrash(TRASHED);

    await userEvent.click(
      await screen.findByRole('button', { name: 'Empty trash' }),
    );
    const dialog = screen.getByRole('dialog', { name: 'Empty the trash?' });
    expect(changes).toEqual([]);
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Empty trash' }),
    );

    expect(await screen.findByText('The trash is empty.')).toBeVisible();
    expect(changes).toEqual(['delete']);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Empty trash' }),
    ).not.toBeInTheDocument();
  });

  it('brings everything back', async () => {
    const changes = renderTrash(TRASHED);

    await userEvent.click(
      await screen.findByRole('button', { name: 'Restore all' }),
    );

    expect(await screen.findByText('The trash is empty.')).toBeVisible();
    expect(changes).toEqual(['restore']);
  });

  it('has nothing to offer for an empty trash', async () => {
    renderTrash([]);

    await screen.findByText('The trash is empty.');
    expect(
      screen.queryByRole('button', { name: 'Restore all' }),
    ).not.toBeInTheDocument();
  });
});

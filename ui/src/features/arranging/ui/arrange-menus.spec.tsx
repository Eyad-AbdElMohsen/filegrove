import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  createFile,
  createFolder,
} from '../../../../test/mocks/create-node.js';
import { API_URL, mockCore } from '../../../../test/mocks/mock-core.js';
import { Filegrove } from '../../../filegrove.js';

/** The largest file is on the second page. */
const FIRST_PAGE = [
  createFolder({ name: 'Work' }),
  createFile({ name: 'a.pdf', sizeBytes: 1 }),
  createFile({ name: 'b.png', mimeType: 'image/png', sizeBytes: 2 }),
];
const SECOND_PAGE = [createFile({ name: 'c.pdf', sizeBytes: 3 })];

async function choose(button: string, option: string): Promise<void> {
  await userEvent.click(await screen.findByRole('button', { name: button }));
  await userEvent.click(screen.getByRole('menuitemradio', { name: option }));
}

function getNames(): (string | null | undefined)[] {
  return screen
    .getAllByRole('row')
    .slice(1)
    .map((row) => row.querySelector('bdi')?.textContent)
    .filter(Boolean);
}

describe('ArrangeMenus', () => {
  beforeEach(() => {
    mockCore.use(
      http.get(`${API_URL}/v1/nodes`, ({ request }) =>
        HttpResponse.json(
          new URL(request.url).searchParams.has('cursor')
            ? { items: SECOND_PAGE, nextCursor: null }
            : { items: FIRST_PAGE, nextCursor: 'next' },
        ),
      ),
    );
    render(<Filegrove />);
  });

  it('sorts the whole folder, also what was not loaded yet', async () => {
    await choose('Sort by', 'Size');
    await choose('Sort by', 'Descending');

    await expect.poll(getNames).toEqual(['Work', 'c.pdf', 'b.png', 'a.pdf']);
  });

  it('sorts with the header of a column', async () => {
    const header = await screen.findByRole('columnheader', { name: 'Name' });

    await userEvent.click(header);
    await userEvent.click(header);

    await expect.poll(getNames).toEqual(['Work', 'c.pdf', 'b.png', 'a.pdf']);
    expect(header).toHaveAttribute('aria-sort', 'descending');
  });

  it('remembers the order, but not the filter', async () => {
    await choose('Sort by', 'Name');
    await choose('Show only', 'PDF files');
    await expect.poll(getNames).toEqual(['a.pdf', 'c.pdf']);

    cleanup();
    render(<Filegrove />);

    await expect
      .poll(() => screen.queryAllByText('Work').length)
      .toBeGreaterThan(0);
    expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
  });

  it('says when nothing has the chosen type', async () => {
    await choose('Show only', 'Videos');

    expect(
      await screen.findByText('Nothing of this type is here.'),
    ).toBeVisible();
  });
});

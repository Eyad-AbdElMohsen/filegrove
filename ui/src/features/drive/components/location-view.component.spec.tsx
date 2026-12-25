import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createErrorResponse } from '../../../../test/mocks/create-error-response.js';
import {
  createFile,
  createFolder,
} from '../../../../test/mocks/create-node.js';
import { API_URL, mockCore } from '../../../../test/mocks/mock-core.js';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { Filegrove } from '../../../filegrove.component.js';
import { ARABIC } from '../../../i18n/constants/arabic.constant.js';

const NODES_URL = `${API_URL}/v1/nodes`;

function renderDrive(locale: 'en' | 'ar' = 'en'): void {
  render(
    <Filegrove
      apiUrl={API_URL}
      getToken={() => Promise.resolve('token')}
      locale={locale}
    />,
  );
}

function mockMyFiles(items: Schemas['NodeViewResponseDto'][]): void {
  mockCore.use(
    http.get(NODES_URL, () => HttpResponse.json({ items, nextCursor: null })),
  );
}

/** Comes back to the page after a minute, when the data is old. */
function refresh(): void {
  vi.setSystemTime(Date.now() + 60_000);
  window.dispatchEvent(new Event('visibilitychange'));
}

describe('LocationView', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows what a user needs to know about each item', async () => {
    mockMyFiles([
      createFolder({ name: 'Work' }),
      createFile({ name: 'plan.pdf', ownerId: 'user-ali', ownerName: 'Ali' }),
    ]);
    renderDrive();

    const folder = await screen.findByRole('row', { name: 'Folder Work' });
    const file = screen.getByRole('row', { name: 'plan.pdf' });

    expect(within(folder).getByRole('img', { name: 'Folder' })).toBeVisible();
    expect(folder).toHaveTextContent('WorkMeJan 5, 2026—');
    expect(file).toHaveTextContent('plan.pdfAliJan 5, 20261.5 kB');
  });

  it('says that there is nothing yet', async () => {
    renderDrive();

    expect(await screen.findByText('You have no files yet.')).toBeVisible();
  });

  it('can try again after a failure', async () => {
    mockCore.use(
      http.get(NODES_URL, () => createErrorResponse(404, 'NOT_FOUND'), {
        once: true,
      }),
    );
    renderDrive();

    await userEvent.click(
      await screen.findByRole('button', { name: 'Try again' }),
    );

    expect(await screen.findByText('You have no files yet.')).toBeVisible();
  });

  it('loads all pages, and stops when one fails', async () => {
    const cursors: (string | null)[] = [];
    mockCore.use(
      http.get(NODES_URL, ({ request }) => {
        const cursor = new URL(request.url).searchParams.get('cursor');
        cursors.push(cursor);

        if (cursors.length === 2) {
          return createErrorResponse(404, 'NOT_FOUND');
        }

        return cursor === null
          ? HttpResponse.json({
              items: [createFolder({ name: 'First' })],
              nextCursor: 'next',
            })
          : HttpResponse.json({
              items: [createFolder({ name: 'Last' })],
              nextCursor: null,
            });
      }),
    );
    renderDrive();

    const retry = await screen.findByRole('button', { name: 'Try again' });
    expect(screen.getByRole('row', { name: 'Folder First' })).toBeVisible();

    await userEvent.click(retry);

    expect(
      await screen.findByRole('row', { name: 'Folder Last' }),
    ).toBeVisible();
    expect(cursors).toEqual([null, 'next', 'next']);
  });

  it('opens a folder, moves the focus there, and goes back', async () => {
    const work = createFolder({ id: 'work', name: 'Work' });
    mockMyFiles([work]);
    mockCore.use(
      http.get(`${NODES_URL}/work`, () =>
        HttpResponse.json({ ...work, ancestors: [] }),
      ),
      http.get(`${NODES_URL}/work/children`, () =>
        HttpResponse.json({
          items: [createFile({ name: 'plan.pdf' })],
          nextCursor: null,
        }),
      ),
    );
    renderDrive();

    await userEvent.dblClick(
      await screen.findByRole('row', { name: 'Folder Work' }),
    );

    expect(await screen.findByRole('row', { name: 'plan.pdf' })).toBeVisible();
    expect(await screen.findByRole('heading', { name: 'Work' })).toHaveFocus();

    const path = screen.getByRole('navigation', { name: 'Path' });
    await userEvent.click(
      within(path).getByRole('button', { name: 'My files' }),
    );

    expect(
      await screen.findByRole('row', { name: 'Folder Work' }),
    ).toBeVisible();
  });

  it('selects by click, checkbox and keyboard', async () => {
    mockMyFiles(['A', 'B', 'C'].map((name) => createFolder({ name })));
    renderDrive();

    await userEvent.click(await screen.findByRole('row', { name: 'Folder A' }));
    await userEvent.click(screen.getByRole('row', { name: 'Folder B' }));
    expect(screen.getByText('1 selected')).toBeVisible();

    await userEvent.click(
      within(screen.getByRole('row', { name: 'Folder C' })).getByRole(
        'checkbox',
      ),
    );
    expect(screen.getByText('2 selected')).toBeVisible();

    await userEvent.keyboard('{Control>}a{/Control}');
    expect(screen.getByText('3 selected')).toBeVisible();

    await userEvent.click(
      screen.getByRole('button', { name: 'Clear selection' }),
    );
    expect(screen.queryByText(/^\d selected$/)).not.toBeInTheDocument();
    expect(document.activeElement).toHaveAttribute('data-theme');
  });

  it('selects a range that can grow and shrink', async () => {
    mockMyFiles(['A', 'B', 'C', 'D'].map((name) => createFolder({ name })));
    renderDrive();
    const user = userEvent.setup();

    await user.click(await screen.findByRole('row', { name: 'Folder A' }));
    await user.keyboard('{Shift>}');
    await user.click(screen.getByRole('row', { name: 'Folder D' }));
    expect(screen.getByText('4 selected')).toBeVisible();

    await user.click(screen.getByRole('row', { name: 'Folder B' }));
    expect(screen.getByText('2 selected')).toBeVisible();
  });

  it('follows changes that others make', async () => {
    const first = createFolder({ name: 'A' });
    const second = createFolder({ name: 'B' });
    mockMyFiles([first, second]);
    renderDrive();
    await userEvent.click(await screen.findByRole('row', { name: 'Folder B' }));

    // B is gone, and A is on both pages because of a new name.
    mockCore.use(
      http.get(NODES_URL, ({ request }) =>
        HttpResponse.json(
          request.url.includes('cursor')
            ? { items: [{ ...first, name: 'Z' }], nextCursor: null }
            : { items: [first], nextCursor: 'next' },
        ),
      ),
    );
    refresh();

    expect(await screen.findByRole('row', { name: 'Folder Z' })).toBeVisible();
    expect(screen.getAllByRole('row')).toHaveLength(2);
    expect(screen.queryByText('1 selected')).not.toBeInTheDocument();
  });

  it('keeps the rows when a refresh fails', async () => {
    mockMyFiles([createFolder({ name: 'A' })]);
    renderDrive();
    await screen.findByRole('row', { name: 'Folder A' });

    mockCore.use(
      http.get(NODES_URL, () => createErrorResponse(400, 'BAD_REQUEST')),
    );
    refresh();

    expect(await screen.findByRole('alert')).toBeVisible();
    expect(screen.getByRole('row', { name: 'Folder A' })).toBeVisible();
  });

  it('takes the rows away when the access is gone', async () => {
    mockMyFiles([createFolder({ name: 'A' })]);
    renderDrive();
    await screen.findByRole('row', { name: 'Folder A' });

    mockCore.use(
      http.get(NODES_URL, () => createErrorResponse(404, 'NODE_NOT_FOUND')),
    );
    refresh();

    expect(await screen.findByRole('alert')).toHaveTextContent('no longer');
    expect(screen.queryByRole('row')).not.toBeInTheDocument();
  });

  it('is in Arabic', async () => {
    const name = `${ARABIC.myFiles}.pdf`;
    mockMyFiles([createFile({ name })]);
    renderDrive('ar');

    await userEvent.click(await screen.findByRole('row', { name }));

    expect(screen.getByText(ARABIC.selectedCount(1))).toBeVisible();
    expect(
      screen.getByRole('columnheader', { name: ARABIC.columns.owner }),
    ).toBeVisible();
  });
});

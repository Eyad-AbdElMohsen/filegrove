import { render, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createErrorResponse } from '../../../../test/mocks/create-error-response.js';
import {
  createFile,
  createFolder,
} from '../../../../test/mocks/create-node.js';
import { API_URL, mockCore } from '../../../../test/mocks/mock-core.js';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { Filegrove } from '../../../filegrove.component.js';
import type { FilegroveLocation } from '../../../types/filegrove-location.type.js';
import type { FilegroveProps } from '../../../types/filegrove-props.type.js';

const NODES_URL = `${API_URL}/v1/nodes`;

function renderDrive(props: Partial<FilegroveProps> = {}): void {
  render(
    <Filegrove
      apiUrl={API_URL}
      getToken={() => Promise.resolve('token')}
      {...props}
    />,
  );
}

function mockSections(
  sections: Record<string, Schemas['NodeViewResponseDto'][]>,
): void {
  mockCore.use(
    http.get(NODES_URL, ({ request }) => {
      const section = new URL(request.url).searchParams.get('section') ?? '';

      return HttpResponse.json({
        items: sections[section] ?? [],
        nextCursor: null,
      });
    }),
  );
}

function mockFolder(folder: Schemas['NodeViewResponseDto']): void {
  mockCore.use(
    http.get(`${NODES_URL}/${folder.id}`, () =>
      HttpResponse.json({ ...folder, ancestors: [] }),
    ),
    http.get(`${NODES_URL}/${folder.id}/children`, () =>
      HttpResponse.json({ items: [], nextCursor: null }),
    ),
  );
}

async function openSection(name: string): Promise<void> {
  const sections = await screen.findByRole('navigation', { name: 'Sections' });
  await userEvent.click(within(sections).getByRole('button', { name }));
}

async function openMenu(name: string): Promise<HTMLElement> {
  await userEvent.click(
    await screen.findByRole('button', { name: `Actions for ${name}` }),
  );

  return screen.findByRole('menu');
}

describe('Drive', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    ['Recent', 'recent'],
    ['Shared with me', 'sharedWithMe'],
    ['Starred', 'starred'],
    ['Trash', 'trash'],
  ])('opens the section %s', async (name, section) => {
    mockSections({ [section]: [createFile({ name: 'plan.pdf' })] });
    renderDrive();

    await openSection(name);

    expect(await screen.findByRole('row', { name: 'plan.pdf' })).toBeVisible();
    expect(screen.getByRole('heading', { name })).toBeVisible();
    expect(screen.getByRole('button', { name })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('button', { name })).toHaveFocus();
  });

  it('opens a folder in the section where it really is', async () => {
    const folder = createFolder({ name: 'Work', isInOwnDrive: false });
    mockSections({ starred: [folder] });
    mockFolder(folder);
    renderDrive();
    await openSection('Starred');

    await userEvent.dblClick(
      await screen.findByRole('row', { name: 'Folder Work' }),
    );

    const path = screen.getByRole('navigation', { name: 'Path' });
    expect(
      within(path).getByRole('button', { name: 'Shared with me' }),
    ).toBeVisible();
    expect(await screen.findByText('This folder is empty.')).toBeVisible();
  });

  it('searches on Enter, and goes back when the search is cleared', async () => {
    const searches: (string | null)[] = [];
    mockSections({ trash: [createFile({ name: 'old.pdf' })] });
    mockCore.use(
      http.get(`${API_URL}/v1/search`, ({ request }) => {
        searches.push(new URL(request.url).searchParams.get('name'));

        return HttpResponse.json({ items: [], nextCursor: null });
      }),
    );
    renderDrive();
    await openSection('Trash');

    const searchBox = screen.getByRole('searchbox', { name: 'Search by name' });
    await userEvent.type(searchBox, ' plan {Enter}');

    expect(
      await screen.findByRole('heading', {
        name: 'Results for “\u2068plan\u2069”',
      }),
    ).toBeVisible();
    const emptyText = 'Nothing has this in its name.';
    // Screen readers hear it, because the focus stays in the search box.
    expect(
      await screen.findByText(emptyText, { selector: '[role="status"] *' }),
    ).toBeInTheDocument();
    expect(within(screen.getByRole('grid')).getByText(emptyText)).toBeVisible();
    expect(searches).toEqual(['plan']);
    expect(searchBox).toHaveFocus();

    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));

    expect(await screen.findByRole('row', { name: 'old.pdf' })).toBeVisible();
    expect(searchBox).toHaveValue('');
  });

  it('empties the search box when a section is opened', async () => {
    mockCore.use(
      http.get(`${API_URL}/v1/search`, () =>
        HttpResponse.json({ items: [], nextCursor: null }),
      ),
    );
    renderDrive();
    const searchBox = await screen.findByRole('searchbox');
    await userEvent.type(searchBox, 'plan{Enter}');

    await openSection('Recent');

    expect(searchBox).toHaveValue('');
    expect(screen.getByRole('heading', { name: 'Recent' })).toBeVisible();
  });

  it('lets the app own the location', async () => {
    const onLocationChange = vi.fn<(location: FilegroveLocation) => void>();
    renderDrive({ location: { section: 'recent' }, onLocationChange });

    await openSection('Trash');

    expect(onLocationChange).toHaveBeenCalledExactlyOnceWith({
      section: 'trash',
    });
    expect(screen.getByRole('heading', { name: 'Recent' })).toBeVisible();
  });

  it('moves the focus only when the app accepts the new location', async () => {
    const folder = createFolder({ name: 'Work' });
    mockSections({ recent: [folder] });
    renderDrive({ location: { section: 'recent' } });
    const row = await screen.findByRole('row', { name: 'Folder Work' });

    await userEvent.dblClick(row);

    expect(row).toHaveFocus();
  });

  it('shows only the actions that an item allows', async () => {
    mockSections({
      myFiles: [createFolder({ name: 'Work' })],
      trash: [createFile({ name: 'old.pdf', isInTrash: true, canMove: false })],
    });
    renderDrive();

    const menu = await openMenu('Work');
    const items = within(menu).getAllByRole('menuitem');
    expect(items.map(({ textContent }) => textContent)).toEqual([
      'Open',
      'Download',
      'Share',
      'Add star',
      'Rename',
      'Move',
      'New folder with selection',
      'Move to trash',
    ]);
    await userEvent.keyboard('{Escape}');

    await openSection('Trash');
    const trashMenu = await openMenu('old.pdf');
    expect(
      within(trashMenu)
        .getAllByRole('menuitem')
        .map(({ textContent }) => textContent),
    ).toEqual(['Restore', 'Delete forever']);
  });

  it('shows a star before core answers', async () => {
    let isStarred = false;
    mockCore.use(
      http.get(NODES_URL, () =>
        HttpResponse.json({
          items: [createFolder({ id: 'work', name: 'Work', isStarred })],
          nextCursor: null,
        }),
      ),
      http.put(`${NODES_URL}/work/star`, async () => {
        await delay(100);
        isStarred = true;

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderDrive();

    const menu = await openMenu('Work');
    await userEvent.click(
      within(menu).getByRole('menuitem', { name: 'Add star' }),
    );

    expect(await screen.findByRole('img', { name: 'Starred' })).toBeVisible();
    expect(isStarred).toBe(false);
    await waitFor(() => {
      expect(isStarred).toBe(true);
    });
    expect(screen.getByRole('img', { name: 'Starred' })).toBeVisible();
  });

  it('does not bring back a folder that was denied', async () => {
    const work = createFolder({ id: 'work', name: 'Work' });
    mockSections({ myFiles: [work, createFolder({ id: 'b', name: 'B' })] });
    mockFolder(work);
    let isDenied = false;
    mockCore.use(
      http.get(`${NODES_URL}/work/children`, () =>
        isDenied
          ? createErrorResponse(404, 'NODE_NOT_FOUND')
          : HttpResponse.json({
              items: [createFile({ name: 'secret.pdf' })],
              nextCursor: null,
            }),
      ),
      http.put(`${NODES_URL}/b/star`, () => delay('infinite')),
    );
    renderDrive();
    await userEvent.dblClick(
      await screen.findByRole('row', { name: 'Folder Work' }),
    );
    await screen.findByRole('row', { name: 'secret.pdf' });
    isDenied = true;
    vi.setSystemTime(Date.now() + 60_000);
    window.dispatchEvent(new Event('visibilitychange'));
    await screen.findByRole('alert');

    await openSection('My files');
    const menu = await openMenu('B');
    await userEvent.click(
      within(menu).getByRole('menuitem', { name: 'Add star' }),
    );
    await screen.findByRole('img', { name: 'Starred' });
    await userEvent.dblClick(screen.getByRole('row', { name: 'Folder Work' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('no longer');
    expect(
      screen.queryByRole('row', { name: 'secret.pdf' }),
    ).not.toBeInTheDocument();
  });

  it('explains a refused star also after leaving the section', async () => {
    mockSections({ myFiles: [createFolder({ id: 'work', name: 'Work' })] });
    let requestCount = 0;
    mockCore.use(
      http.put(`${NODES_URL}/work/star`, async () => {
        requestCount += 1;
        await delay(200);

        return createErrorResponse(404, 'NODE_NOT_FOUND');
      }),
    );
    renderDrive();
    const menu = await openMenu('Work');
    await userEvent.click(
      within(menu).getByRole('menuitem', { name: 'Add star' }),
    );

    await openSection('Trash');

    expect(await screen.findByRole('alert')).toBeVisible();
    expect(requestCount).toBe(1);
  });

  it('takes the star back and explains when core refuses', async () => {
    mockSections({ myFiles: [createFolder({ id: 'work', name: 'Work' })] });
    mockCore.use(
      http.put(`${NODES_URL}/work/star`, () =>
        createErrorResponse(404, 'NODE_NOT_FOUND'),
      ),
    );
    const onError = vi.fn();
    renderDrive({ onError });

    const menu = await openMenu('Work');
    await userEvent.click(
      within(menu).getByRole('menuitem', { name: 'Add star' }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('no longer');
    expect(
      screen.queryByRole('img', { name: 'Starred' }),
    ).not.toBeInTheDocument();
    expect(onError).toHaveBeenCalledExactlyOnceWith({
      code: 'NODE_NOT_FOUND',
      status: 404,
    });

    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

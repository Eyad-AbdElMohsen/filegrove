import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createErrorResponse } from '../../../../test/mocks/create-error-response.js';
import {
  createFile,
  createFolder,
} from '../../../../test/mocks/create-node.js';
import { API_URL, mockCore } from '../../../../test/mocks/mock-core.js';
import { Filegrove } from '../../../filegrove.component.js';
import type { FilegroveLocation } from '../../../types/filegrove-location.type.js';

const DOWNLOAD_URL = `${API_URL}/v1/nodes/:nodeId/download`;

let requests: string[] = [];

async function openFile(
  name: string,
  location?: FilegroveLocation,
): Promise<HTMLElement> {
  render(
    <Filegrove
      apiUrl={API_URL}
      getToken={() => Promise.resolve('token')}
      location={location}
    />,
  );
  await userEvent.dblClick(await screen.findByRole('row', { name }));

  return screen.findByRole('dialog');
}

describe('Previewing', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  beforeEach(() => {
    requests = [];
    mockCore.use(
      http.get(`${API_URL}/v1/nodes`, () =>
        HttpResponse.json({
          items: [
            createFolder({ name: 'Work' }),
            createFile({ id: 'sea', name: 'sea.png', mimeType: 'image/png' }),
            createFile({
              id: 'page',
              name: 'page.html',
              mimeType: 'text/html',
            }),
            createFile({ id: 'plan', name: 'plan.pdf' }),
          ],
          nextCursor: null,
        }),
      ),
      http.get(DOWNLOAD_URL, ({ params, request }) => {
        const id = String(params.nodeId);
        requests.push(`${id}${new URL(request.url).search}`);

        return HttpResponse.json({
          url: `https://storage.test/${id}`,
          expiresAt: '2026-01-05T10:00:00.000Z',
        });
      }),
    );
  });

  it('goes through the files, and leaves out the folders', async () => {
    const dialog = await openFile('sea.png');

    expect(
      await within(dialog).findByRole('img', { name: 'sea.png' }),
    ).toHaveAttribute('src', 'https://storage.test/sea');

    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Next file' }),
    );
    expect(within(dialog).getByText(/cannot be shown here/)).toBeVisible();

    await userEvent.keyboard('{ArrowRight}');
    expect(await within(dialog).findByTitle('plan.pdf')).toHaveAttribute(
      'src',
      'https://storage.test/plan',
    );
    expect(requests).toEqual([
      'sea?disposition=inline',
      'plan?disposition=inline',
    ]);

    await userEvent.keyboard('{ArrowRight}');
    expect(await within(dialog).findByRole('img')).toBeVisible();

    await userEvent.keyboard('{Escape}');
    expect(dialog).not.toBeInTheDocument();
  });

  it('leaves nothing selected, so new files can be added after it', async () => {
    await openFile('sea.png');

    await userEvent.keyboard('{Escape}');

    expect(await screen.findByRole('button', { name: 'Upload' })).toBeVisible();
    expect(screen.queryByText('1 selected')).not.toBeInTheDocument();
    expect(screen.getByRole('row', { name: 'sea.png' })).toHaveFocus();
  });

  it('keeps the focus when it was opened from the bar of the selection', async () => {
    await openFile('sea.png');
    await userEvent.keyboard('{Escape}');
    await userEvent.click(screen.getByRole('row', { name: 'sea.png' }));
    await userEvent.click(
      screen.getByRole('button', { name: 'Actions for the selection' }),
    );
    await userEvent.click(screen.getByRole('menuitem', { name: 'Open' }));
    await screen.findByRole('dialog', { name: 'sea.png' });

    await userEvent.keyboard('{Escape}');

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(
        screen
          .getByRole('region', { name: 'Files' })
          .contains(document.activeElement),
      ).toBe(true);
    });
    // This selection was made on purpose.
    expect(screen.getByText('1 selected')).toBeVisible();
  });

  it('gets a new URL when the browser could not load the file', async () => {
    const dialog = await openFile('sea.png');

    fireEvent.error(await within(dialog).findByRole('img'));
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Try again' }),
    );

    expect(await within(dialog).findByRole('img')).toBeVisible();
    expect(requests).toHaveLength(2);
  });

  it('closes when the user loses access to the folder', async () => {
    const childrenUrl = `${API_URL}/v1/nodes/work/children`;
    mockCore.use(
      http.get(`${API_URL}/v1/nodes/work`, () =>
        HttpResponse.json({ ...createFolder({ id: 'work' }), ancestors: [] }),
      ),
      http.get(childrenUrl, () =>
        HttpResponse.json({
          items: [createFile({ id: 'sea', name: 'sea.png' })],
          nextCursor: null,
        }),
      ),
    );
    const dialog = await openFile('sea.png', {
      section: 'sharedWithMe',
      folderId: 'work',
    });
    mockCore.use(
      http.get(childrenUrl, () => createErrorResponse(404, 'NODE_NOT_FOUND')),
    );

    vi.setSystemTime(Date.now() + 60_000);
    window.dispatchEvent(new Event('visibilitychange'));

    await waitFor(() => {
      expect(dialog).not.toBeInTheDocument();
    });
  });

  it('explains a refusal inside the preview', async () => {
    const dialog = await openFile('page.html');
    mockCore.use(
      http.get(DOWNLOAD_URL, () => createErrorResponse(404, 'NODE_NOT_FOUND')),
    );

    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Download' }),
    );

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'no longer',
    );
  });
});

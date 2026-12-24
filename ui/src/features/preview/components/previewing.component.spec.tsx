import { fireEvent, render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { createErrorResponse } from '../../../../test/mocks/create-error-response.js';
import {
  createFile,
  createFolder,
} from '../../../../test/mocks/create-node.js';
import { API_URL, mockCore } from '../../../../test/mocks/mock-core.js';
import { Filegrove } from '../../../filegrove.component.js';

const DOWNLOAD_URL = `${API_URL}/v1/nodes/:nodeId/download`;

let requests: string[] = [];

async function openFile(name: string): Promise<HTMLElement> {
  render(
    <Filegrove apiUrl={API_URL} getToken={() => Promise.resolve('token')} />,
  );
  await userEvent.dblClick(await screen.findByRole('row', { name }));

  return screen.findByRole('dialog');
}

describe('Previewing', () => {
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

  it('gets a new URL when the browser could not load the file', async () => {
    const dialog = await openFile('sea.png');

    fireEvent.error(await within(dialog).findByRole('img'));
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Try again' }),
    );

    expect(await within(dialog).findByRole('img')).toBeVisible();
    expect(requests).toHaveLength(2);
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

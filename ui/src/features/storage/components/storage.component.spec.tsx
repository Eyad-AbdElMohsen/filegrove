import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { createErrorResponse } from '../../../../test/mocks/create-error-response.js';
import { createFile } from '../../../../test/mocks/create-node.js';
import { API_URL, mockCore } from '../../../../test/mocks/mock-core.js';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { Filegrove } from '../../../filegrove.component.js';

const UPLOAD: Schemas['OpenUploadResponseDto'] = {
  id: 'upload-1',
  fileName: 'film.mp4',
  sizeBytes: 300,
  createdAt: '2026-01-05T10:00:00.000Z',
  expiresAt: '2026-01-12T10:00:00.000Z',
};

/** One file in the trash, and one upload that never ended. */
function mockStorage(): void {
  let uploads = [UPLOAD];
  let files = [
    createFile({
      id: 'plan',
      name: 'plan.pdf',
      isInTrash: true,
      canMove: false,
    }),
  ];
  mockCore.use(
    http.get(`${API_URL}/v1/storage/usage`, () =>
      HttpResponse.json({
        limitBytes: 1000,
        usedBytes: files.length * 500,
        reservedBytes: uploads.length * 300,
        remainingBytes: 200,
      }),
    ),
    http.get(`${API_URL}/v1/storage/files`, () =>
      HttpResponse.json({
        items: files.map((file) => ({ file, folderName: null })),
        nextCursor: null,
      }),
    ),
    http.get(`${API_URL}/v1/uploads`, () =>
      HttpResponse.json({ items: uploads, nextCursor: null }),
    ),
    http.delete(`${API_URL}/v1/uploads/upload-1`, () => {
      uploads = [];

      return new HttpResponse(null, { status: 204 });
    }),
    http.post(`${API_URL}/v1/nodes/delete`, () => {
      files = [];

      return new HttpResponse(null, { status: 204 });
    }),
  );
}

function renderStorage(): void {
  render(
    <Filegrove
      apiUrl={API_URL}
      getToken={() => Promise.resolve('token')}
      location={{ section: 'storage' }}
    />,
  );
}

describe('Storage', () => {
  it('counts again after a file is deleted', async () => {
    mockStorage();
    renderStorage();
    const meter = await screen.findByRole('meter');
    expect(meter).toHaveAttribute('aria-valuenow', '800');
    expect(meter).toHaveTextContent('500 bytes of 1,000 bytes used');

    await userEvent.click(
      await screen.findByRole('button', { name: 'Actions for plan.pdf' }),
    );
    await userEvent.click(
      await screen.findByRole('menuitem', { name: 'Delete forever' }),
    );
    await userEvent.click(
      await screen.findByRole('button', { name: 'Delete forever' }),
    );

    expect(await screen.findByText('You have no files yet.')).toBeVisible();
    await expect.poll(() => meter.getAttribute('aria-valuenow')).toBe('300');
  });

  it('frees the space of an unfinished upload', async () => {
    mockStorage();
    renderStorage();
    const uploads = await screen.findByRole('region', {
      name: 'Unfinished uploads',
    });

    await userEvent.click(
      within(uploads).getByRole('button', { name: 'Cancel film.mp4' }),
    );

    await expect.poll(() => uploads.isConnected).toBe(false);
    await expect
      .poll(() => screen.queryByText(/held for unfinished/))
      .not.toBeInTheDocument();
  });

  it('shows the files when the usage cannot be loaded', async () => {
    mockStorage();
    mockCore.use(
      http.get(`${API_URL}/v1/storage/usage`, () =>
        createErrorResponse(400, 'BAD_REQUEST'),
      ),
    );

    renderStorage();

    expect(await screen.findByRole('alert')).toBeVisible();
    expect(await screen.findByRole('row', { name: 'plan.pdf' })).toBeVisible();
  });
});

import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createErrorResponse } from '../../../../test/mocks/create-error-response.js';
import {
  createFile,
  createFolder,
} from '../../../../test/mocks/create-node.js';
import { API_URL, mockCore } from '../../../../test/mocks/mock-core.js';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { Filegrove } from '../../../filegrove.component.js';
import { saveUrl } from '../../../common/services/save-url.service.js';

vi.mock('../../../common/services/save-url.service.js', () => ({
  saveUrl: vi.fn(),
}));
vi.mock('../constants/download.constant.js', () => ({
  ZIP_KEY: ['zip'],
  ZIP_CHECK_MILLISECONDS: 20,
}));

const FILE_URL = 'https://storage.test/plan';
const ZIP_URL = 'https://storage.test/zip';

function answerZip(
  status: Schemas['DownloadResponseDto']['status'],
): HttpResponse<Schemas['DownloadResponseDto']> {
  return HttpResponse.json({
    id: 'zip',
    status,
    url: status === 'ready' ? ZIP_URL : null,
    expiresAt: '2026-01-05T10:00:00.000Z',
  });
}

async function download(menuName: string): Promise<void> {
  await userEvent.click(await screen.findByRole('button', { name: menuName }));
  await userEvent.click(
    await screen.findByRole('menuitem', { name: 'Download' }),
  );
}

describe('Downloading', () => {
  beforeEach(() => {
    vi.mocked(saveUrl).mockClear();
    mockCore.use(
      http.get(`${API_URL}/v1/nodes`, () =>
        HttpResponse.json({
          items: [
            createFolder({ id: 'work', name: 'Work' }),
            createFile({ id: 'plan', name: 'plan.pdf' }),
          ],
          nextCursor: null,
        }),
      ),
      http.get(`${API_URL}/v1/nodes/plan/download`, () =>
        HttpResponse.json({
          url: FILE_URL,
          expiresAt: '2026-01-05T10:00:00.000Z',
        }),
      ),
    );
  });

  function renderDrive(): { unmount: () => void } {
    return render(
      <Filegrove
        apiUrl={API_URL}
        getToken={() => Promise.resolve('token')}
        onError={onError}
      />,
    );
  }

  const onError = vi.fn();

  it('saves one file without a zip', async () => {
    renderDrive();

    await download('Actions for plan.pdf');

    await expect
      .poll(() => vi.mocked(saveUrl).mock.calls)
      .toEqual([[FILE_URL]]);
  });

  it('waits for the zip of a selection, also in another place', async () => {
    let status: Schemas['DownloadResponseDto']['status'] = 'pending';
    const bodies: unknown[] = [];
    mockCore.use(
      http.post(`${API_URL}/v1/downloads`, async ({ request }) => {
        bodies.push(await request.json());

        return answerZip('pending');
      }),
      http.get(`${API_URL}/v1/downloads/zip`, () => answerZip(status)),
    );
    renderDrive();
    await userEvent.click(await screen.findByRole('row', { name: /Work/ }));
    await userEvent.keyboard('{Control>}a{/Control}');

    await download('Actions for the selection');
    expect(await screen.findByText(/Preparing your zip/)).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Starred' }));
    expect(saveUrl).not.toHaveBeenCalled();
    status = 'ready';

    await expect.poll(() => vi.mocked(saveUrl).mock.calls).toEqual([[ZIP_URL]]);
    expect(bodies).toEqual([{ nodeIds: ['work', 'plan'] }]);
    await expect
      .poll(() => screen.queryByText(/Preparing your zip/))
      .not.toBeInTheDocument();
  });

  it.each([
    ['core cannot build it', answerZip('failed'), 'could not be built'],
    [
      'others are not ready',
      createErrorResponse(409, 'TOO_MANY_DOWNLOADS'),
      'Wait until',
    ],
    [
      'it is too much',
      createErrorResponse(409, 'TOO_MANY_ITEMS'),
      'too many files',
    ],
  ])('explains when there is no zip: %s', async (_, answer, text) => {
    mockCore.use(http.post(`${API_URL}/v1/downloads`, (): Response => answer));
    renderDrive();

    await download('Actions for Work');

    expect(await screen.findByRole('alert')).toHaveTextContent(text);
    expect(saveUrl).not.toHaveBeenCalled();
  });

  it('saves nothing after the drive has gone away', async () => {
    const onRequest = vi.fn();
    mockCore.use(
      http.get(`${API_URL}/v1/nodes/plan/download`, async () => {
        onRequest();
        await delay(50);

        return HttpResponse.json({
          url: FILE_URL,
          expiresAt: '2026-01-05T10:00:00.000Z',
        });
      }),
    );
    const { unmount } = renderDrive();
    await download('Actions for plan.pdf');
    await expect.poll(() => onRequest).toHaveBeenCalled();

    unmount();
    await delay(150);

    expect(saveUrl).not.toHaveBeenCalled();
  });

  it('stops asking when the drive goes away', async () => {
    const onCheck = vi.fn();
    onError.mockClear();
    mockCore.use(
      http.post(`${API_URL}/v1/downloads`, () => answerZip('pending')),
      http.get(`${API_URL}/v1/downloads/zip`, () => {
        onCheck();

        return answerZip('pending');
      }),
    );
    const { unmount } = renderDrive();
    await download('Actions for Work');
    await expect.poll(() => onCheck).toHaveBeenCalled();

    unmount();
    await delay(50);
    const count = onCheck.mock.calls.length;
    await delay(100);

    expect(onCheck).toHaveBeenCalledTimes(count);
    expect(onError).not.toHaveBeenCalled();
  });
});

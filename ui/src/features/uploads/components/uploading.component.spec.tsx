import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { createErrorResponse } from '../../../../test/mocks/create-error-response.js';
import {
  createFile,
  createFolder,
} from '../../../../test/mocks/create-node.js';
import { API_URL, mockCore } from '../../../../test/mocks/mock-core.js';
import {
  answerStart,
  mockUploads,
} from '../../../../test/mocks/mock-uploads.js';
import { STORAGE_URL } from '../../../../test/mocks/storage-url.constant.js';
import { Filegrove } from '../../../filegrove.component.js';
import type { FilegroveProps } from '../../../types/filegrove-props.type.js';

const PART_URL = `${STORAGE_URL}/part-1`;

function renderDrive(props: Partial<FilegroveProps> = {}): HTMLElement {
  return render(
    <Filegrove
      apiUrl={API_URL}
      getToken={() => Promise.resolve('token')}
      {...props}
    />,
  ).container;
}

/** The window of the browser cannot open here, so this fills its input. */
async function chooseFiles(
  container: HTMLElement,
  files: File[],
): Promise<void> {
  await screen.findByRole('button', { name: 'Upload' });
  const input = container.querySelector<HTMLInputElement>('input[multiple]');

  if (!input) {
    throw new Error('There is no input for files');
  }

  await userEvent.upload(input, files);
}

describe('Uploading', () => {
  it('uploads the chosen files, and loads the list again', async () => {
    mockUploads();
    const container = renderDrive();
    await screen.findByText('You have no files yet.');
    mockCore.use(
      http.get(`${API_URL}/v1/nodes`, () =>
        HttpResponse.json({
          items: [createFile({ name: 'plan.pdf' })],
          nextCursor: null,
        }),
      ),
    );

    await chooseFiles(container, [new File(['plan'], 'plan.pdf')]);

    const panel = await screen.findByRole('region', { name: 'Uploads' });
    expect(await within(panel).findByText('1 file uploaded')).toBeVisible();
    expect(
      await screen.findByRole('button', { name: 'Actions for plan.pdf' }),
    ).toBeVisible();

    await userEvent.click(
      within(panel).getByRole('button', { name: 'Close uploads' }),
    );
    await expect.poll(() => panel).not.toBeInTheDocument();
  });

  it('explains a refusal, and tells the app', async () => {
    mockUploads();
    mockCore.use(
      http.post(`${API_URL}/v1/uploads`, () =>
        createErrorResponse(409, 'QUOTA_EXCEEDED'),
      ),
    );
    const onError = vi.fn();
    const container = renderDrive({ onError });

    await chooseFiles(container, [new File(['plan'], 'plan.pdf')]);

    expect(await screen.findByText(/not enough space/)).toBeVisible();
    expect(onError).toHaveBeenCalledWith({
      code: 'QUOTA_EXCEEDED',
      status: 409,
    });

    mockUploads();
    await userEvent.click(
      screen.getByRole('button', { name: 'Try plan.pdf again' }),
    );
    expect(await screen.findByText('1 file uploaded')).toBeVisible();
  });

  it('has no other try for a file that core never takes', async () => {
    mockCore.use(
      http.post(`${API_URL}/v1/uploads`, () =>
        createErrorResponse(413, 'FILE_TOO_LARGE'),
      ),
    );
    const container = renderDrive();

    await chooseFiles(container, [new File(['plan'], 'plan.pdf')]);

    expect(await screen.findByText('This file is too large.')).toBeVisible();
    expect(
      screen.queryByRole('button', { name: /^Try/ }),
    ).not.toBeInTheDocument();
  });

  it('goes on in another place, and asks before the page closes', async () => {
    mockUploads();
    mockCore.use(http.put(PART_URL, () => delay('infinite')));
    const container = renderDrive();
    await chooseFiles(container, [new File(['plan'], 'plan.pdf')]);
    await userEvent.click(
      await screen.findByRole('button', { name: 'Starred' }),
    );

    expect(await screen.findByText('Uploading 1 file')).toBeVisible();
    await expect.poll(closePage).toBe(false);

    await userEvent.click(screen.getByRole('button', { name: 'Cancel all' }));
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: 'Cancel all',
      }),
    );
    await expect
      .poll(() => screen.queryByRole('region', { name: 'Uploads' }))
      .not.toBeInTheDocument();
    await expect.poll(closePage).toBe(true);
  });

  it('frees the space when the drive goes away', async () => {
    mockUploads();
    const discard = vi.fn();
    mockCore.use(
      http.put(PART_URL, () => delay('infinite')),
      http.delete(`${API_URL}/v1/uploads/upload`, () => {
        discard();

        return new HttpResponse(null, { status: 204 });
      }),
    );
    const { container, unmount } = render(
      <Filegrove apiUrl={API_URL} getToken={() => Promise.resolve('token')} />,
    );
    await chooseFiles(container, [new File(['plan'], 'plan.pdf')]);
    await screen.findByText('Uploading 1 file');

    unmount();

    await expect.poll(() => discard).toHaveBeenCalledOnce();
  });

  it('replaces the content that the user has seen', async () => {
    mockUploads();
    const bodies: unknown[] = [];
    mockCore.use(
      http.get(`${API_URL}/v1/nodes`, () =>
        HttpResponse.json({
          items: [
            createFile({
              id: 'plan',
              name: 'plan.pdf',
              contentId: 'old-content',
            }),
          ],
          nextCursor: null,
        }),
      ),
      http.post(`${API_URL}/v1/nodes/plan/content`, async ({ request }) => {
        bodies.push(await request.json());

        return answerStart(1);
      }),
    );
    renderDrive();
    await userEvent.click(
      await screen.findByRole('button', { name: 'Actions for plan.pdf' }),
    );
    await userEvent.click(
      await screen.findByRole('menuitem', { name: 'Replace content' }),
    );
    const dialog = screen.getByRole('dialog', { name: 'Replace content' });
    const input = dialog.querySelector('input');

    if (!input) {
      throw new Error('There is no input for the file');
    }

    await userEvent.upload(
      input,
      new File(['new'], 'other.txt', { type: 'text/plain' }),
    );

    expect(await screen.findByText('1 file uploaded')).toBeVisible();
    expect(dialog).not.toBeInTheDocument();
    expect(bodies).toEqual([
      {
        contentId: 'old-content',
        mimeType: 'text/plain',
        requestId: expect.any(String) as string,
        sizeBytes: 3,
      },
    ]);
  });

  it('keeps the focus on the button that pauses and resumes', async () => {
    mockUploads();
    mockCore.use(http.put(PART_URL, () => delay('infinite')));
    const container = renderDrive();
    await chooseFiles(container, [new File(['plan'], 'plan.pdf')]);

    await userEvent.click(
      await screen.findByRole('button', { name: 'Pause plan.pdf' }),
    );
    const resumeButton = await screen.findByRole('button', {
      name: 'Resume plan.pdf',
    });
    expect(resumeButton).toHaveFocus();

    mockUploads();
    await userEvent.click(resumeButton);
    expect(await screen.findByText('1 file uploaded')).toBeVisible();
    expect(container.querySelector('[data-theme]')).toHaveFocus();
  });

  it('has no button in a folder that the user can only view', async () => {
    mockCore.use(
      http.get(`${API_URL}/v1/nodes/work`, () =>
        HttpResponse.json({
          ...createFolder({ id: 'work', name: 'Work', role: 'viewer' }),
          ancestors: [],
        }),
      ),
      http.get(`${API_URL}/v1/nodes/work/children`, () =>
        HttpResponse.json({ items: [], nextCursor: null }),
      ),
    );
    renderDrive({ location: { section: 'sharedWithMe', folderId: 'work' } });

    await screen.findByRole('heading', { name: 'Work' });
    expect(
      screen.queryByRole('button', { name: 'Upload' }),
    ).not.toBeInTheDocument();
  });
});

/** False when the browser would ask the user first. */
function closePage(): boolean {
  return window.dispatchEvent(new Event('beforeunload', { cancelable: true }));
}

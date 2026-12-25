import type { DriveClient } from '@filegrove/sdk';
import { render, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createErrorResponse } from '../test/mocks/create-error-response.js';
import { createFolder } from '../test/mocks/create-node.js';
import { API_URL, mockCore, ROUTE_URL } from '../test/mocks/mock-core.js';
import { MONA_SESSION } from '../test/mocks/users.constant.js';
import { ARABIC } from './i18n/constants/arabic.constant.js';
import { useDrive } from './connection/hooks/use-drive.hook.js';
import { FilegroveProvider } from './filegrove-provider.component.js';
import { Filegrove } from './filegrove.component.js';

describe('Filegrove', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('opens the drive of the user that the app signed in', async () => {
    render(<Filegrove />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading');
    expect(
      await screen.findByRole('heading', { name: 'My files' }),
    ).toBeVisible();
  });

  it('is in Arabic, from right to left', async () => {
    render(<Filegrove locale="ar" />);

    const text = await screen.findByRole('heading', {
      name: ARABIC.myFiles,
    });
    expect(text.closest('[dir]')).toHaveAttribute('dir', 'rtl');
    expect(text.closest('[lang]')).toHaveAttribute('lang', 'ar');
  });

  it('uses the texts of the app', async () => {
    render(
      <Filegrove messages={{ myFiles: 'Team files', loading: undefined }} />,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Loading');
    expect(
      await screen.findByRole('heading', { name: 'Team files' }),
    ).toBeVisible();
  });

  it('explains a failure, tells the app, and can try again', async () => {
    mockCore.use(
      http.post(ROUTE_URL, () => createErrorResponse(403, 'USER_SUSPENDED'), {
        once: true,
      }),
    );
    const onError = vi.fn();
    render(<Filegrove onError={onError} />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This account is suspended.',
    );
    expect(onError).toHaveBeenCalledExactlyOnceWith({
      code: 'USER_SUSPENDED',
      status: 403,
    });

    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(
      await screen.findByRole('heading', { name: 'My files' }),
    ).toBeVisible();
    // The button is gone, but the keyboard is still in the drive.
    expect(document.activeElement).toHaveAttribute('data-theme');
  });

  it('tells the app about changes, and survives its mistakes', async () => {
    mockCore.use(
      http.post(`${API_URL}/v1/folders`, () =>
        HttpResponse.json(createFolder({ id: 'plans' }), { status: 201 }),
      ),
    );
    const mistake = new Error('A mistake in the app');
    const onChange = vi.fn(() => {
      throw mistake;
    });
    const reportError = vi
      .spyOn(window, 'reportError')
      .mockReturnValue(undefined);
    render(<Filegrove onChange={onChange} />);
    await userEvent.click(
      await screen.findByRole('button', { name: 'New folder' }),
    );
    await userEvent.type(
      within(await screen.findByRole('dialog')).getByRole('textbox'),
      'Plans{Enter}',
    );

    await waitFor(() => {
      expect(onChange).toHaveBeenCalledExactlyOnceWith({
        action: 'createFolder',
        nodeIds: ['plans'],
      });
    });
    expect(reportError).toHaveBeenCalledWith(mistake);
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('says when the backend of the app has no route', async () => {
    mockCore.use(
      http.post(ROUTE_URL, () => new HttpResponse('<html>', { status: 404 })),
    );
    render(<Filegrove />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This app is not connected to Filegrove yet.',
    );
    expect(
      screen.getByText(/No Filegrove route at \/api\/filegrove/),
    ).toBeVisible();
  });

  it('calls the route of the app with its newest headers', async () => {
    const requests: string[] = [];
    mockCore.use(
      http.post('*/files-route', ({ request }) => {
        requests.push(request.headers.get('X-App') ?? '');

        return HttpResponse.json(MONA_SESSION);
      }),
    );
    const { rerender } = render(
      <Filegrove endpoint="/files-route" headers={() => ({ 'X-App': '1' })} />,
    );
    await screen.findByRole('heading', { name: 'My files' });

    rerender(
      <Filegrove endpoint="/files-route" headers={() => ({ 'X-App': '2' })} />,
    );
    expect(screen.getByRole('heading', { name: 'My files' })).toBeVisible();
    comeBackLater();

    await expect.poll(() => requests).toEqual(['1', '2']);
  });

  it.each([
    [401, 'NOT_SIGNED_IN', 'You are signed out.'],
    [403, 'USER_SUSPENDED', 'This account is suspended.'],
  ] as const)(
    'takes everything away when the user may not be here: %s %s',
    async (status, code, text) => {
      render(<Filegrove />);
      await screen.findByRole('heading', { name: 'My files' });
      mockCore.use(
        http.post(ROUTE_URL, () =>
          HttpResponse.json({ error: { code } }, { status }),
        ),
      );

      comeBackLater();

      expect(await screen.findByRole('alert')).toHaveTextContent(text);
      expect(screen.queryByRole('heading')).not.toBeInTheDocument();

      // Losing the connection after that brings nothing back.
      mockCore.use(
        http.post(ROUTE_URL, () => new HttpResponse('', { status: 418 })),
      );
      await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

      await expect
        .poll(() => screen.getByRole('alert').textContent)
        .not.toContain(text);
      expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    },
  );

  it('connects again when the app uses another backend', async () => {
    const requests: string[] = [];
    mockCore.use(
      http.post('*/routes/:name', ({ params, request }) => {
        requests.push(
          `${String(params.name)} ${String(request.headers.get('X-App'))}`,
        );

        return HttpResponse.json(MONA_SESSION);
      }),
    );
    const { rerender } = render(
      <Filegrove endpoint="/routes/one" headers={() => ({ 'X-App': '1' })} />,
    );
    await screen.findByRole('heading', { name: 'My files' });

    rerender(
      <Filegrove endpoint="/routes/two" headers={() => ({ 'X-App': '2' })} />,
    );
    await expect.poll(() => requests).toEqual(['one 1', 'two 2']);
    comeBackLater();

    await expect.poll(() => requests).toEqual(['one 1', 'two 2', 'two 2']);
  });

  it('shows a change that comes while the list loads', async () => {
    let answerFirst = (): void => undefined;
    const isAnswered = new Promise<void>((resolve) => {
      answerFirst = resolve;
    });
    let requestCount = 0;
    mockCore.use(
      http.get(`${API_URL}/v1/nodes`, async () => {
        requestCount += 1;

        if (requestCount > 1) {
          return HttpResponse.json({
            items: [createFolder({ name: 'Plans' })],
            nextCursor: null,
          });
        }

        await isAnswered;

        return HttpResponse.json({ items: [], nextCursor: null });
      }),
      http.post(`${API_URL}/v1/folders`, () =>
        HttpResponse.json(createFolder({ name: 'Plans' }), { status: 201 }),
      ),
    );
    let drive: DriveClient | undefined;
    function DriveReader(): null {
      drive = useDrive();

      return null;
    }
    render(
      <FilegroveProvider>
        <DriveReader />
        <Filegrove />
      </FilegroveProvider>,
    );
    await expect.poll(() => requestCount).toBe(1);

    await drive?.folders.create({ name: 'Plans' });
    answerFirst();

    expect(await screen.findByText('Plans')).toBeVisible();
  });

  it('shows the drive of the next user when someone else signs in', async () => {
    const onError = vi.fn();
    mockCore.use(
      http.get(`${API_URL}/v1/nodes`, ({ request }) =>
        HttpResponse.json({
          items: [
            createFolder({
              name: `Files for ${String(request.headers.get('Authorization'))}`,
            }),
          ],
          nextCursor: null,
        }),
      ),
    );
    render(<Filegrove onError={onError} />);
    await screen.findByText('Files for Bearer token-of-mona');
    mockCore.use(
      http.post(ROUTE_URL, () =>
        HttpResponse.json({
          ...MONA_SESSION,
          token: 'token-of-ali',
          userId: 'ali',
        }),
      ),
    );

    comeBackLater();

    expect(
      await screen.findByText('Files for Bearer token-of-ali'),
    ).toBeVisible();
    expect(
      screen.queryByText('Files for Bearer token-of-mona'),
    ).not.toBeInTheDocument();
    expect(onError).not.toHaveBeenCalled();
  });
});

/** The user looks at another page for a minute. */
function comeBackLater(): void {
  vi.setSystemTime(Date.now() + 60_000);
  window.dispatchEvent(new Event('visibilitychange'));
}

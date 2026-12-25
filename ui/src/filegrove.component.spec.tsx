import { render, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createErrorResponse } from '../test/mocks/create-error-response.js';
import { createFolder } from '../test/mocks/create-node.js';
import { API_URL, mockCore } from '../test/mocks/mock-core.js';
import { MONA } from '../test/mocks/users.constant.js';
import { ARABIC } from './i18n/constants/arabic.constant.js';
import { Filegrove } from './filegrove.component.js';

const getToken = (): Promise<string> => Promise.resolve('token');

describe('Filegrove', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('opens the drive of the user that the app signed in', async () => {
    render(<Filegrove apiUrl={API_URL} getToken={getToken} />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading');
    expect(
      await screen.findByRole('heading', { name: 'My files' }),
    ).toBeVisible();
  });

  it('is in Arabic, from right to left', async () => {
    render(<Filegrove apiUrl={API_URL} getToken={getToken} locale="ar" />);

    const text = await screen.findByRole('heading', {
      name: ARABIC.myFiles,
    });
    expect(text.closest('[dir]')).toHaveAttribute('dir', 'rtl');
    expect(text.closest('[lang]')).toHaveAttribute('lang', 'ar');
  });

  it('uses the texts of the app', async () => {
    render(
      <Filegrove
        apiUrl={API_URL}
        getToken={getToken}
        messages={{ myFiles: 'Team files', loading: undefined }}
      />,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Loading');
    expect(
      await screen.findByRole('heading', { name: 'Team files' }),
    ).toBeVisible();
  });

  it('explains a failure, tells the app, and can try again', async () => {
    mockCore.use(
      http.get(
        `${API_URL}/v1/me`,
        () => createErrorResponse(403, 'USER_SUSPENDED'),
        { once: true },
      ),
    );
    const onError = vi.fn();
    render(
      <Filegrove apiUrl={API_URL} getToken={getToken} onError={onError} />,
    );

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
    render(
      <Filegrove apiUrl={API_URL} getToken={getToken} onChange={onChange} />,
    );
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

  it('takes everything away when the user is suspended', async () => {
    render(<Filegrove apiUrl={API_URL} getToken={getToken} />);
    await screen.findByRole('heading', { name: 'My files' });
    mockCore.use(
      http.get(`${API_URL}/v1/me`, () =>
        createErrorResponse(403, 'USER_SUSPENDED'),
      ),
    );

    vi.setSystemTime(Date.now() + 60_000);
    window.dispatchEvent(new Event('visibilitychange'));

    expect(await screen.findByRole('alert')).toBeVisible();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('uses the newest function of the app, and only when needed', async () => {
    const { rerender } = render(
      <Filegrove apiUrl={API_URL} getToken={getToken} />,
    );
    await screen.findByRole('heading', { name: 'My files' });
    const newGetToken = vi.fn(() => Promise.resolve('new-token'));

    rerender(<Filegrove apiUrl={API_URL} getToken={newGetToken} />);
    expect(screen.getByRole('heading', { name: 'My files' })).toBeVisible();
    expect(newGetToken).not.toHaveBeenCalled();

    mockCore.use(
      http.get(`${API_URL}/v1/me`, ({ request }) =>
        request.headers.get('Authorization') === 'Bearer new-token'
          ? HttpResponse.json(MONA)
          : createErrorResponse(401, 'INVALID_USER_TOKEN'),
      ),
    );
    vi.setSystemTime(Date.now() + 60_000);
    window.dispatchEvent(new Event('visibilitychange'));

    await waitFor(() => {
      expect(newGetToken).toHaveBeenCalledOnce();
    });
    expect(screen.getByRole('heading', { name: 'My files' })).toBeVisible();
  });
});

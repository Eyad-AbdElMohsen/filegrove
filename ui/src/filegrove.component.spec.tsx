import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createErrorResponse } from '../test/mocks/create-error-response.js';
import { API_URL, mockCore } from '../test/mocks/mock-core.js';
import { Filegrove } from './filegrove.component.js';

const getToken = (): Promise<string> => Promise.resolve('token');

describe('Filegrove', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the user that the app signed in', async () => {
    render(<Filegrove apiUrl={API_URL} getToken={getToken} />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading');
    expect(await screen.findByText('Signed in as Mona')).toBeVisible();
  });

  it('is in Arabic, from right to left', async () => {
    render(<Filegrove apiUrl={API_URL} getToken={getToken} locale="ar" />);

    const text = await screen.findByText('تم تسجيل الدخول باسم Mona');
    expect(text.closest('[dir]')).toHaveAttribute('dir', 'rtl');
    expect(text.closest('[lang]')).toHaveAttribute('lang', 'ar');
  });

  it('uses the texts of the app', async () => {
    render(
      <Filegrove
        apiUrl={API_URL}
        getToken={getToken}
        messages={{ signedInAs: (name) => `Hi ${name}`, loading: undefined }}
      />,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Loading');
    expect(await screen.findByText('Hi Mona')).toBeVisible();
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
      'Your account is suspended.',
    );
    expect(onError).toHaveBeenCalledExactlyOnceWith({
      code: 'USER_SUSPENDED',
      status: 403,
    });

    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Signed in as Mona')).toBeVisible();
    // The button is gone, but the keyboard is still in the drive.
    expect(document.activeElement).toHaveAttribute('data-theme');
  });

  it('takes everything away when the user is suspended', async () => {
    render(<Filegrove apiUrl={API_URL} getToken={getToken} />);
    await screen.findByText('Signed in as Mona');
    mockCore.use(
      http.get(`${API_URL}/v1/me`, () =>
        createErrorResponse(403, 'USER_SUSPENDED'),
      ),
    );

    vi.setSystemTime(Date.now() + 60_000);
    window.dispatchEvent(new Event('visibilitychange'));

    expect(await screen.findByRole('alert')).toBeVisible();
    expect(screen.queryByText('Signed in as Mona')).not.toBeInTheDocument();
  });

  it('uses the newest function of the app, and only when needed', async () => {
    const { rerender } = render(
      <Filegrove apiUrl={API_URL} getToken={getToken} />,
    );
    await screen.findByText('Signed in as Mona');
    const newGetToken = vi.fn(() => Promise.resolve('new-token'));

    rerender(<Filegrove apiUrl={API_URL} getToken={newGetToken} />);
    expect(screen.getByText('Signed in as Mona')).toBeVisible();
    expect(newGetToken).not.toHaveBeenCalled();

    mockCore.use(
      http.get(`${API_URL}/v1/me`, ({ request }) =>
        request.headers.get('Authorization') === 'Bearer new-token'
          ? HttpResponse.json({ name: 'New Mona' })
          : createErrorResponse(401, 'INVALID_USER_TOKEN'),
      ),
    );
    vi.setSystemTime(Date.now() + 60_000);
    window.dispatchEvent(new Event('visibilitychange'));

    expect(await screen.findByText('Signed in as New Mona')).toBeVisible();
  });
});

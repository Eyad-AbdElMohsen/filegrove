import type { DriveClient } from '@filegrove/sdk';
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { StrictMode, useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { createFolder } from '../test/mocks/create-node.js';
import { API_URL, mockCore, ROUTE_URL } from '../test/mocks/mock-core.js';
import { MONA_SESSION } from '../test/mocks/users.constant.js';
import { useDrive } from './connection/hooks/use-drive.hook.js';
import { FilegroveProvider } from './filegrove-provider.component.js';
import { Filegrove } from './filegrove.component.js';

let drives: DriveClient[] = [];

/** A component of the app. */
function NewPlans(): ReactElement {
  const drive = useDrive();
  const [userId, setUserId] = useState('');

  useEffect(() => {
    drives.push(drive);
    void drive.getSession().then((session) => {
      setUserId(session.userId);
    });
  }, [drive]);

  return (
    <button onClick={() => void drive.folders.create({ name: 'Plans' })}>
      Plans of {userId}
    </button>
  );
}

function mockFolders(): void {
  const folders = [createFolder({ id: 'work', name: 'Work' })];
  mockCore.use(
    http.get(`${API_URL}/v1/nodes`, () =>
      HttpResponse.json({ items: folders, nextCursor: null }),
    ),
    http.post(`${API_URL}/v1/folders`, () => {
      const folder = createFolder({ id: 'plans', name: 'Plans' });
      folders.push(folder);

      return HttpResponse.json(folder, { status: 201 });
    }),
  );
}

describe('FilegroveProvider', () => {
  it('shows a change of the app in the open drive', async () => {
    drives = [];
    mockFolders();
    const onChange = vi.fn();
    const { unmount } = render(
      // Takes everything off the page and puts it back, like in development.
      <StrictMode>
        <FilegroveProvider>
          <NewPlans />
          <Filegrove onChange={onChange} />
        </FilegroveProvider>
      </StrictMode>,
    );
    await screen.findByText('Work');

    await userEvent.click(
      await screen.findByRole('button', { name: 'Plans of mona' }),
    );

    expect(await screen.findByText('Plans')).toBeVisible();
    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      action: 'createFolder',
      nodeIds: ['plans'],
    });
    expect(new Set(drives).size).toBe(1);

    unmount();
    await expect
      .poll(() => drives[0]?.nodes.list().catch((error: unknown) => error))
      .toMatchObject({ name: 'AbortError' });
  });

  it('gives the app a new client when someone else signs in', async () => {
    drives = [];
    render(
      <FilegroveProvider>
        <NewPlans />
      </FilegroveProvider>,
    );
    await screen.findByRole('button', { name: 'Plans of mona' });
    mockCore.use(
      http.post(ROUTE_URL, () =>
        HttpResponse.json({ ...MONA_SESSION, userId: 'ali' }),
      ),
    );

    await expect(
      drives[0]?.getSession({ refresh: true }),
    ).rejects.toMatchObject({ code: 'USER_CHANGED' });

    expect(
      await screen.findByRole('button', { name: 'Plans of ali' }),
    ).toBeVisible();
    expect(new Set(drives).size).toBe(2);
  });

  it('says where useDrive works', () => {
    vi.spyOn(console, 'error').mockReturnValue(undefined);

    expect(() => render(<NewPlans />)).toThrow(
      'Render this inside <FilegroveProvider>',
    );
  });
});

import { screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createErrorResponse } from '../../../../test/mocks/create-error-response.js';
import { createFolder } from '../../../../test/mocks/create-node.js';
import { API_URL, mockCore } from '../../../../test/mocks/mock-core.js';
import {
  PLAN_URL,
  SHARE_LINK,
  mockSharing,
} from '../../../../test/mocks/mock-sharing.js';
import {
  choose,
  openShareDialog,
} from '../../../../test/mocks/open-share-dialog.js';
import type { SharingCore } from '../../../../test/mocks/sharing-core.type.js';

describe('Links of an item', () => {
  let core: SharingCore;

  beforeEach(() => {
    core = mockSharing();
  });

  it('opens an item to anyone with the link, and copies it', async () => {
    const user = userEvent.setup();
    const dialog = await openShareDialog('Links');

    await choose(/Anyone with the link/, 'Can view');
    await user.click(
      await within(dialog).findByRole('button', { name: 'Copy link' }),
    );

    expect(await within(dialog).findByText('Copied')).toBeVisible();
    expect(await navigator.clipboard.readText()).toBe(
      'https://files.test/shared#node=plan',
    );
    expect(core.changes).toEqual(['PUT link-access {"role":"viewer"}']);
  });

  it('shows the link when the browser refuses to copy', async () => {
    core.links = [SHARE_LINK];
    const dialog = await openShareDialog('Links');
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error());

    await userEvent.click(
      await within(dialog).findByRole('button', { name: 'Copy link' }),
    );

    expect(await within(dialog).findByRole('textbox')).toHaveValue(
      'https://files.test/shared#share=id.secret',
    );
  });

  it('creates a share link with a password', async () => {
    const dialog = await openShareDialog('Links');
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'New link' }),
    );

    await userEvent.click(
      within(dialog).getByRole('checkbox', { name: 'Allow downloads' }),
    );
    await userEvent.click(
      within(dialog).getByRole('checkbox', { name: 'Ask for a password' }),
    );
    const password = within(dialog).getByRole('textbox', { name: 'Password' });
    await userEvent.type(password, 'abc');
    expect(
      within(dialog).getByRole('button', { name: 'Create' }),
    ).toBeDisabled();
    await userEvent.type(password, 'd{Enter}');

    expect(
      await within(dialog).findByText('With a password · No downloads'),
    ).toBeVisible();
    expect(core.changes).toEqual([
      'POST share-links {"allowDownload":false,"password":"abcd"}',
    ]);
  });

  it('changes a link and keeps its password', async () => {
    core.links = [SHARE_LINK];
    const dialog = await openShareDialog('Links');
    await userEvent.click(
      await within(dialog).findByRole('button', { name: /^Change Link from/ }),
    );

    await userEvent.click(
      within(dialog).getByRole('checkbox', { name: 'Allow downloads' }),
    );
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));

    await expect
      .poll(() => core.changes)
      .toEqual(['PATCH share-links/link {"allowDownload":true}']);
  });

  it('deletes a link only after the user has agreed', async () => {
    core.links = [SHARE_LINK];
    const dialog = await openShareDialog('Links');

    await userEvent.click(
      await within(dialog).findByRole('button', { name: /^Delete Link from/ }),
    );
    expect(core.changes).toEqual([]);
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Delete link' }),
    );

    await expect
      .poll(() => within(dialog).queryByText(/^Link from/))
      .not.toBeInTheDocument();
    expect(core.changes).toEqual(['DELETE share-links/link']);
  });

  it('shows that a folder above opens the item', async () => {
    core.linkAccess = {
      role: null,
      effectiveRole: 'editor',
      sourceNodeId: 'work',
    };
    const dialog = await openShareDialog('Links');

    expect(
      await within(dialog).findByRole('button', {
        name: 'Anyone with the link: Same as the folder',
      }),
    ).toBeVisible();
    expect(
      within(dialog).getByText(/The folder is open too: “Can edit”/),
    ).toBeVisible();
  });

  it('hides the links from someone who may not see them any more', async () => {
    core.links = [SHARE_LINK];
    const dialog = await openShareDialog('Links');
    await within(dialog).findByText(/^Link from/);
    mockCore.use(
      http.get(`${PLAN_URL}/share-links`, () =>
        createErrorResponse(403, 'INSUFFICIENT_ROLE'),
      ),
    );

    await choose(/Anyone with the link/, 'Can view');

    await expect
      .poll(() => within(dialog).queryByText(/^Link from/))
      .not.toBeInTheDocument();
  });

  it.each([
    // The page of core cannot lead anyone to their drive.
    [undefined, ['No access', 'Can view'], 'https://files.test/shared'],
    [
      'https://app.test/links',
      ['No access', 'Can view', 'Can edit'],
      'https://app.test/links',
    ],
  ])(
    'opens links on the page of the app, or else of core: %s',
    async (sharePageUrl, roles, pageUrl) => {
      const user = userEvent.setup();
      mockCore.use(
        http.get(`${API_URL}/v1/nodes`, () =>
          HttpResponse.json({
            items: [createFolder({ id: 'plan', name: 'plan.pdf' })],
            nextCursor: null,
          }),
        ),
      );
      core.links = [SHARE_LINK];
      const dialog = await openShareDialog('Links', { sharePageUrl });

      await user.click(
        await within(dialog).findByRole('button', { name: 'Copy link' }),
      );
      await user.click(
        within(dialog).getByRole('button', { name: /Anyone with the link/ }),
      );

      expect(await navigator.clipboard.readText()).toBe(
        `${pageUrl}#share=id.secret`,
      );
      expect(
        screen
          .getAllByRole('menuitemradio')
          .map(({ textContent }) => textContent),
      ).toEqual(roles);
    },
  );
});

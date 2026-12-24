import { screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { http } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { createErrorResponse } from '../../../../test/mocks/create-error-response.js';
import { mockCore } from '../../../../test/mocks/mock-core.js';
import { PLAN_URL, mockSharing } from '../../../../test/mocks/mock-sharing.js';
import type { SharingCore } from '../../../../test/mocks/sharing-core.type.js';
import {
  choose,
  openShareDialog,
} from '../../../../test/mocks/open-share-dialog.js';

describe('People', () => {
  let core: SharingCore;

  beforeEach(() => {
    core = mockSharing();
  });

  it('adds a person only after the role is chosen', async () => {
    const dialog = await openShareDialog('People');

    await userEvent.type(within(dialog).getByRole('combobox'), 'al');
    await userEvent.click(await screen.findByRole('option', { name: 'Ali' }));
    expect(core.changes).toEqual([]);
    await choose(/Role of Ali/, 'Can edit');
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Share' }),
    );

    await expect
      .poll(() =>
        within(dialog)
          .getAllByRole('listitem')
          .map(({ textContent }) => textContent),
      )
      .toHaveLength(2);
    expect(core.changes).toEqual(['PUT grants/ali {"role":"editor"}']);
    expect(within(dialog).getByRole('combobox')).toHaveValue('');
  });

  it('says when nobody is found', async () => {
    const dialog = await openShareDialog('People');

    await userEvent.type(within(dialog).getByRole('combobox'), 'xyz');

    expect(await screen.findByText('Nobody new found.')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByText('Nobody new found.')).not.toBeInTheDocument();
    expect(dialog).toBeVisible();
  });

  it('takes access away', async () => {
    core.members.push({
      externalId: 'ali',
      name: 'Ali',
      role: 'viewer',
      sourceNodeId: 'plan',
    });
    const dialog = await openShareDialog('People');

    await choose(/Role of Ali/, 'Same as the folder');

    await expect
      .poll(() => within(dialog).queryByText('Ali'))
      .not.toBeInTheDocument();
    expect(core.changes).toEqual(['DELETE grants/ali']);
  });

  it('does not change roles that come from elsewhere', async () => {
    core.members.push(
      { externalId: 'ali', name: 'Ali', role: 'viewer', sourceNodeId: 'work' },
      { externalId: 'sara', name: 'Sara', role: 'editor', sourceNodeId: null },
    );
    const dialog = await openShareDialog('People');

    expect(
      await within(dialog).findByText(
        'Access comes from the folder “\u2068Work\u2069”.',
      ),
    ).toBeVisible();
    expect(
      within(dialog).getByText('Access comes from a folder above.'),
    ).toBeVisible();
    expect(
      within(dialog).queryByRole('button', { name: /Role of/ }),
    ).not.toBeInTheDocument();
  });

  it('explains why someone cannot be added', async () => {
    mockCore.use(
      http.put(`${PLAN_URL}/grants/ali`, () =>
        createErrorResponse(404, 'USER_NOT_FOUND'),
      ),
    );
    const dialog = await openShareDialog('People');
    await userEvent.type(within(dialog).getByRole('combobox'), 'al');
    await userEvent.click(await screen.findByRole('option', { name: 'Ali' }));

    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Share' }),
    );

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'has not used the files yet',
    );
    expect(within(dialog).getByRole('button', { name: 'Share' })).toBeVisible();
  });
});

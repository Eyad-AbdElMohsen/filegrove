import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { createFile } from '../../../../test/mocks/create-node.js';
import { API_URL, mockCore } from '../../../../test/mocks/mock-core.js';
import { Filegrove } from '../../../filegrove.component.js';

/** What core was asked to find. */
let searches: (string | null)[] = [];

function renderDrive(): void {
  render(
    <Filegrove apiUrl={API_URL} getToken={() => Promise.resolve('token')} />,
  );
}

describe('SearchBox', () => {
  beforeEach(() => {
    searches = [];
    mockCore.use(
      http.get(`${API_URL}/v1/search`, ({ request }) => {
        searches.push(new URL(request.url).searchParams.get('name'));

        return HttpResponse.json({ items: [], nextCursor: null });
      }),
    );
  });

  it('searches on Enter, and goes back when the search is cleared', async () => {
    mockCore.use(
      http.get(`${API_URL}/v1/nodes`, ({ request }) =>
        HttpResponse.json({
          items: request.url.includes('section=trash')
            ? [createFile({ name: 'old.pdf' })]
            : [],
          nextCursor: null,
        }),
      ),
    );
    renderDrive();
    await userEvent.click(await screen.findByRole('button', { name: 'Trash' }));

    const searchBox = await screen.findByRole('searchbox', {
      name: 'Search by name',
    });
    await userEvent.type(searchBox, ' plan {Enter}');

    expect(
      await screen.findByRole('heading', {
        name: 'Results for “\u2068plan\u2069”',
      }),
    ).toBeVisible();
    const emptyText = 'Nothing has this in its name.';
    // Screen readers hear it, because the focus stays in the search box.
    expect(
      await screen.findByText(emptyText, { selector: '[role="status"] *' }),
    ).toBeInTheDocument();
    expect(within(screen.getByRole('grid')).getByText(emptyText)).toBeVisible();
    expect(searches).toEqual(['plan']);
    expect(searchBox).toHaveFocus();

    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));

    expect(await screen.findByRole('row', { name: 'old.pdf' })).toBeVisible();
    expect(searchBox).toHaveValue('');
  });

  it('searches with the button, which shows only while there is something new', async () => {
    renderDrive();
    const searchBox = await screen.findByRole('searchbox');
    expect(
      screen.queryByRole('button', { name: 'Search' }),
    ).not.toBeInTheDocument();
    await userEvent.type(searchBox, 'plan');

    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(
      await screen.findByRole('heading', { name: /^Results for/ }),
    ).toBeVisible();
    expect(searchBox).toHaveValue('plan');
    expect(searchBox).toHaveFocus();
    expect(
      screen.queryByRole('button', { name: 'Search' }),
    ).not.toBeInTheDocument();
  });

  it('can be left after its text is deleted', async () => {
    renderDrive();
    const searchBox = await screen.findByRole('searchbox');
    await userEvent.type(searchBox, 'plan{Enter}');
    await userEvent.clear(searchBox);

    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));

    expect(
      await screen.findByRole('heading', { name: 'My files' }),
    ).toBeVisible();
  });

  it('empties the search box when a section is opened', async () => {
    renderDrive();
    const searchBox = await screen.findByRole('searchbox');
    await userEvent.type(searchBox, 'plan{Enter}');

    await userEvent.click(screen.getByRole('button', { name: 'Recent' }));

    expect(searchBox).toHaveValue('');
    expect(screen.getByRole('heading', { name: 'Recent' })).toBeVisible();
  });
});

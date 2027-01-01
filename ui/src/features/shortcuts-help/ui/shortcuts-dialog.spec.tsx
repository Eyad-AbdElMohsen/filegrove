import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { createFile } from '../../../../test/mocks/create-node.js';
import { API_URL, mockCore } from '../../../../test/mocks/mock-core.js';
import { Filegrove } from '../../../filegrove.js';

describe('ShortcutsDialog', () => {
  beforeEach(() => {
    mockCore.use(
      http.get(`${API_URL}/v1/nodes`, () =>
        HttpResponse.json({
          items: [createFile({ name: 'a.pdf' })],
          nextCursor: null,
        }),
      ),
    );
    render(<Filegrove />);
  });

  it('opens with a question mark', async () => {
    await userEvent.click(await screen.findByRole('row', { name: 'a.pdf' }));
    await userEvent.keyboard('?');

    expect(
      screen.getByRole('dialog', { name: 'Keyboard shortcuts' }),
    ).toHaveTextContent('Ctrl + X');
  });

  it('leaves the question mark to text fields', async () => {
    const searchBox = await screen.findByRole('searchbox');

    await userEvent.type(searchBox, 'why?');

    expect(searchBox).toHaveValue('why?');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

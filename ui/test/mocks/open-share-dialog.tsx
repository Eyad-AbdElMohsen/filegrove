import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { Filegrove } from '../../src/filegrove.component.js';
import type { FilegroveProps } from '../../src/types/filegrove-props.type.js';
import { API_URL } from './mock-core.js';

export async function openShareDialog(
  tab: 'People' | 'Links',
  props: Partial<FilegroveProps> = {},
): Promise<HTMLElement> {
  render(
    <Filegrove
      apiUrl={API_URL}
      getToken={() => Promise.resolve('token')}
      searchUsers={(query) =>
        Promise.resolve(
          [
            { externalId: 'ali', name: 'Ali', details: 'ali@app.test' },
            { externalId: 'sara', name: 'Sara' },
          ].filter(({ name }) => name.toLowerCase().includes(query)),
        )
      }
      sharePageUrl="https://app.test/shared"
      {...props}
    />,
  );
  await userEvent.click(
    await screen.findByRole('button', { name: 'Actions for plan.pdf' }),
  );
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Share' }));
  const dialog = await screen.findByRole('dialog', {
    name: 'Share “\u2068plan.pdf\u2069”',
  });
  await userEvent.click(within(dialog).getByRole('tab', { name: tab }));

  return dialog;
}

export async function choose(
  selectName: RegExp,
  option: string,
): Promise<void> {
  await userEvent.click(
    await screen.findByRole('button', { name: selectName }),
  );
  await userEvent.click(
    await screen.findByRole('menuitemradio', { name: option }),
  );
}

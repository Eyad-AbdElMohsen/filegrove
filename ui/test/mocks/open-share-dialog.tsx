import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { Filegrove } from '../../src/filegrove.component.js';
import type { FilegroveProps } from '../../src/types/filegrove-props.type.js';

export async function openShareDialog(
  tab: 'People' | 'Links',
  props: FilegroveProps = {},
): Promise<HTMLElement> {
  render(<Filegrove {...props} />);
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

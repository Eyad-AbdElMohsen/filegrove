import type { ReactElement, ReactNode } from 'react';
import { MenuTrigger, Popover } from 'react-aria-components';
import { ActionItems } from './action-items.js';
import type { ActionItem } from './action-items.js';
import styles from './action-menu.module.css';

type ActionMenuProps = {
  actions: ActionItem[];
  /** The button. */
  children: ReactNode;
};

/** A button with a menu of things to do. */
export function ActionMenu({
  actions,
  children,
}: ActionMenuProps): ReactElement {
  return (
    <MenuTrigger>
      {children}
      <Popover className={styles.popover} placement="bottom end">
        <ActionItems actions={actions} />
      </Popover>
    </MenuTrigger>
  );
}

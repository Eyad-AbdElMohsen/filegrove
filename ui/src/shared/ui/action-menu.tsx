import type { LucideIcon } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { Menu, MenuItem, MenuTrigger, Popover } from 'react-aria-components';
import styles from './action-menu.module.css';

type ActionMenuProps = {
  actions: {
    icon: LucideIcon;
    isDisabled?: boolean;
    label: string;
    onAction: () => void;
  }[];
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
        <Menu className={styles.menu}>
          {actions.map(({ icon: Icon, isDisabled, label, onAction }) => (
            <MenuItem
              className={styles.item}
              isDisabled={isDisabled}
              key={label}
              onAction={onAction}
              textValue={label}
            >
              <Icon className={styles.icon} />
              {label}
            </MenuItem>
          ))}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}

import type { LucideIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import { Menu, MenuItem } from 'react-aria-components';
import styles from './action-menu.module.css';

export type ActionItem = {
  icon: LucideIcon;
  isDisabled?: boolean;
  label: string;
  onAction: () => void;
};

type ActionItemsProps = {
  actions: ActionItem[];
  /** Needed without a button, which would give the menu its name. */
  label?: string;
  onClose?: () => void;
};

/** The things to do inside a menu. */
export function ActionItems({
  actions,
  label,
  onClose,
}: ActionItemsProps): ReactElement {
  return (
    <Menu
      aria-label={label}
      autoFocus={onClose && 'first'}
      className={styles.menu}
      onClose={onClose}
    >
      {actions.map(({ icon: Icon, isDisabled, label: text, onAction }) => (
        <MenuItem
          className={styles.item}
          isDisabled={isDisabled}
          key={text}
          onAction={onAction}
          textValue={text}
        >
          <Icon className={styles.icon} />
          {text}
        </MenuItem>
      ))}
    </Menu>
  );
}

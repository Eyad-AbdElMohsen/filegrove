import { Check } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import {
  Header,
  Menu,
  MenuItem,
  MenuSection,
  MenuTrigger,
  Popover,
} from 'react-aria-components';
import styles from './choice-menu.module.css';
import { IconButton } from './icon-button.js';

export type ChoiceGroup = {
  label: string;
  onChange: (value: string) => void;
  options: { label: string; value: string }[];
  value: string;
};

type ChoiceMenuProps = {
  groups: ChoiceGroup[];
  icon: LucideIcon;
  /** Marks the button when the choice is not the usual one. */
  isActive: boolean;
  label: string;
};

/** A button that is an icon, with one or more fixed choices. */
export function ChoiceMenu({
  groups,
  icon,
  isActive,
  label,
}: ChoiceMenuProps): ReactElement {
  return (
    <MenuTrigger>
      <span className={styles.button} data-active={isActive || undefined}>
        <IconButton icon={icon} label={label} />
      </span>
      <Popover className={styles.popover} placement="bottom end">
        <Menu className={styles.menu}>
          {groups.map((group) => (
            <ChoiceSection {...group} key={group.label} />
          ))}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}

function ChoiceSection({
  label,
  onChange,
  options,
  value,
}: ChoiceGroup): ReactElement {
  return (
    <MenuSection
      className={styles.section}
      disallowEmptySelection
      onSelectionChange={(keys) => {
        const [key] = keys;

        if (key !== undefined) {
          onChange(String(key));
        }
      }}
      selectedKeys={[value]}
      selectionMode="single"
    >
      <Header className={styles.heading}>{label}</Header>
      {options.map((option) => (
        <MenuItem
          className={styles.option}
          id={option.value}
          key={option.value}
          textValue={option.label}
        >
          <span className={styles.icon}>
            {option.value === value && <Check className={styles.icon} />}
          </span>
          {option.label}
        </MenuItem>
      ))}
    </MenuSection>
  );
}

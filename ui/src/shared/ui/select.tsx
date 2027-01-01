import { Check, ChevronDown } from 'lucide-react';
import type { ReactElement } from 'react';
import {
  Button,
  Menu,
  MenuItem,
  MenuTrigger,
  Popover,
} from 'react-aria-components';
import styles from './select.module.css';

type SelectProps<Value extends string> = {
  autoFocus?: boolean;
  /** For screen readers. What is beside it tells the others. */
  label: string;
  onChange: (value: Value) => void;
  options: { label: string; value: Value }[];
  value: Value;
};

/**
 * One of a few fixed choices. It is a menu, because the arrow keys change a
 * select that is closed, and a choice here can open an item to everyone.
 */
export function Select<Value extends string>({
  autoFocus,
  label,
  onChange,
  options,
  value,
}: SelectProps<Value>): ReactElement {
  const valueLabel = options.find((option) => option.value === value)?.label;

  return (
    <MenuTrigger>
      <Button
        aria-label={`${label}: ${valueLabel ?? ''}`}
        autoFocus={autoFocus}
        className={styles.button}
      >
        {valueLabel}
        <ChevronDown className={styles.icon} />
      </Button>
      <Popover className={styles.popover} placement="bottom end">
        <Menu
          className={styles.menu}
          selectedKeys={[value]}
          selectionMode="single"
        >
          {options.map((option) => (
            <MenuItem
              className={styles.option}
              id={option.value}
              key={option.value}
              onAction={() => {
                if (option.value !== value) {
                  onChange(option.value);
                }
              }}
              textValue={option.label}
            >
              <span className={styles.icon}>
                {option.value === value && <Check className={styles.icon} />}
              </span>
              {option.label}
            </MenuItem>
          ))}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}

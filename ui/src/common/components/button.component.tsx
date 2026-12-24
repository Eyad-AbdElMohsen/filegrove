import type { ReactElement } from 'react';
import { Button as AriaButton } from 'react-aria-components';
import type { ButtonProps } from 'react-aria-components';
import styles from './button.module.css';

export function Button({
  isQuiet = false,
  ...props
}: Omit<ButtonProps, 'className'> & {
  /** Without a border, for buttons beside or inside text. */
  isQuiet?: boolean;
}): ReactElement {
  return (
    <AriaButton
      {...props}
      className={isQuiet ? styles.quietButton : styles.button}
    />
  );
}

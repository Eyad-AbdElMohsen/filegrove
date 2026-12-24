import type { ReactElement, Ref } from 'react';
import { Button as AriaButton } from 'react-aria-components';
import type { ButtonProps } from 'react-aria-components';
import styles from './button.module.css';

export function Button({
  isPrimary = false,
  isQuiet = false,
  ...props
}: Omit<ButtonProps, 'className'> & {
  ref?: Ref<HTMLButtonElement>;

  /** For the one button that finishes a dialog. */
  isPrimary?: boolean;

  /** Without a border, for buttons beside or inside text. */
  isQuiet?: boolean;
}): ReactElement {
  return <AriaButton {...props} className={getClassName(isPrimary, isQuiet)} />;
}

function getClassName(
  isPrimary: boolean,
  isQuiet: boolean,
): string | undefined {
  if (isPrimary) {
    return styles.primaryButton;
  }

  return isQuiet ? styles.quietButton : styles.button;
}

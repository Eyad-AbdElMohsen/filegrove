import type { ReactElement } from 'react';
import { Button as AriaButton } from 'react-aria-components';
import type { ButtonProps as AriaButtonProps } from 'react-aria-components';
import styles from './button.module.css';

export function Button(
  props: Omit<AriaButtonProps, 'className'>,
): ReactElement {
  return <AriaButton {...props} className={styles.button} />;
}

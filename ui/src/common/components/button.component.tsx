import type { LucideIcon } from 'lucide-react';
import type { ReactElement, ReactNode, Ref } from 'react';
import { Button as AriaButton } from 'react-aria-components';
import type { ButtonProps } from 'react-aria-components';
import type { ButtonVariant } from '../types/button-variant.type.js';
import styles from './button.module.css';

export function Button({
  children,
  icon: Icon,
  variant = 'plain',
  ...props
}: Omit<ButtonProps, 'children' | 'className'> & {
  children: ReactNode;

  /** Beside the text. `IconButton` is for an icon alone. */
  icon?: LucideIcon;
  ref?: Ref<HTMLButtonElement>;

  variant?: ButtonVariant;
}): ReactElement {
  return (
    <AriaButton {...props} className={styles[variant]}>
      {Icon ? (
        <span className={styles.content}>
          <Icon className={styles.icon} />
          {children}
        </span>
      ) : (
        children
      )}
    </AriaButton>
  );
}

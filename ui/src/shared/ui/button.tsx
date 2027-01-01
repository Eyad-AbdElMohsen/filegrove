import type { LucideIcon } from 'lucide-react';
import type { ReactElement, ReactNode, Ref } from 'react';
import { Button as AriaButton } from 'react-aria-components';
import type { ButtonProps as AriaButtonProps } from 'react-aria-components';
import styles from './button.module.css';

/**
 * `primary` finishes a dialog, and `danger` does so when nothing can undo it.
 * `quiet` has no border, for buttons beside or inside text.
 */
export type ButtonVariant = 'plain' | 'primary' | 'danger' | 'quiet';

type ButtonProps = Omit<AriaButtonProps, 'children' | 'className'> & {
  children: ReactNode;

  /** Beside the text. `IconButton` is for an icon alone. */
  icon?: LucideIcon;
  ref?: Ref<HTMLButtonElement>;

  variant?: ButtonVariant;
};

export function Button({
  children,
  icon: Icon,
  variant = 'plain',
  ...props
}: ButtonProps): ReactElement {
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

import type { LucideIcon } from 'lucide-react';
import type { ReactElement, ReactNode, Ref } from 'react';
import { Button as AriaButton } from 'react-aria-components';
import type { ButtonProps } from 'react-aria-components';
import styles from './button.module.css';

export function Button({
  children,
  icon: Icon,
  isPrimary = false,
  isQuiet = false,
  ...props
}: Omit<ButtonProps, 'children' | 'className'> & {
  children: ReactNode;

  /** Beside the text. `IconButton` is for an icon alone. */
  icon?: LucideIcon;
  ref?: Ref<HTMLButtonElement>;

  /** For the one button that finishes a dialog. */
  isPrimary?: boolean;

  /** Without a border, for buttons beside or inside text. */
  isQuiet?: boolean;
}): ReactElement {
  return (
    <AriaButton {...props} className={getClassName(isPrimary, isQuiet)}>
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

function getClassName(
  isPrimary: boolean,
  isQuiet: boolean,
): string | undefined {
  if (isPrimary) {
    return styles.primaryButton;
  }

  return isQuiet ? styles.quietButton : styles.button;
}

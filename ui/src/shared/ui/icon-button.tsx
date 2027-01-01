import type { LucideIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import type { ButtonProps } from 'react-aria-components';
import { Button } from './button.js';
import styles from './icon-button.module.css';

type IconButtonProps = Omit<
  ButtonProps,
  'aria-label' | 'children' | 'className'
> & {
  icon: LucideIcon;
  label: string;
};

/** A button that is only an icon. The label is for screen readers. */
export function IconButton({
  icon: Icon,
  label,
  ...props
}: IconButtonProps): ReactElement {
  return (
    <Button {...props} aria-label={label} variant="quiet">
      <Icon className={styles.icon} />
    </Button>
  );
}

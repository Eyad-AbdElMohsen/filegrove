import { Check, Minus } from 'lucide-react';
import type { ReactElement } from 'react';
import { CheckboxButton, CheckboxField } from 'react-aria-components';
import type { CheckboxFieldProps } from 'react-aria-components';
import styles from './checkbox.module.css';

export function Checkbox({
  label,
  ...props
}: Omit<CheckboxFieldProps, 'children' | 'className'> & {
  /** Beside the box. In a table, the row names it. */
  label?: string;
}): ReactElement {
  return (
    <CheckboxField {...props} className={styles.field}>
      <CheckboxButton className={styles.checkbox}>
        {({ isIndeterminate, isSelected }) => (
          <>
            <span className={styles.box}>
              {isIndeterminate ? <Minus /> : isSelected && <Check />}
            </span>
            {label}
          </>
        )}
      </CheckboxButton>
    </CheckboxField>
  );
}

import { Check, Minus } from 'lucide-react';
import type { ReactElement } from 'react';
import { CheckboxButton, CheckboxField } from 'react-aria-components';
import type { CheckboxFieldProps } from 'react-aria-components';
import styles from './checkbox.module.css';

type CheckboxProps = Omit<CheckboxFieldProps, 'children' | 'className'> & {
  /** Beside the box. In a table, the row names it. */
  label?: string;
};

export function Checkbox({ label, ...props }: CheckboxProps): ReactElement {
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

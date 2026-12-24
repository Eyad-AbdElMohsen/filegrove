import type { FocusEventHandler, ReactElement } from 'react';
import {
  FieldError,
  Input,
  Label,
  TextField as AriaTextField,
} from 'react-aria-components';
import type { TextFieldProps } from 'react-aria-components';
import styles from './text-field.module.css';

export function TextField({
  errorText,
  label,
  min,
  onInputFocus,
  ...props
}: Omit<TextFieldProps, 'children' | 'className'> & {
  /** Shown while `isInvalid`. */
  errorText?: string;
  label: string;
  /** The first day that a date can have. */
  min?: string;
  onInputFocus?: FocusEventHandler<HTMLInputElement>;
}): ReactElement {
  return (
    <AriaTextField {...props} className={styles.field}>
      <Label>{label}</Label>
      <Input
        className={styles.input}
        dir="auto"
        min={min}
        onFocus={onInputFocus}
      />
      <FieldError className={styles.error}>{errorText}</FieldError>
    </AriaTextField>
  );
}

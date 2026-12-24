import { useState } from 'react';
import type { FocusEvent, ReactElement } from 'react';
import {
  FieldError,
  Form,
  Input,
  Label,
  TextField,
} from 'react-aria-components';
import { DialogActions } from '../../../common/components/dialog-actions.component.js';
import { Dialog } from '../../../common/components/dialog.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { isAllowedName } from '../utilities/is-allowed-name.utility.js';
import styles from './name-dialog.module.css';

/** The longest name that core allows. */
const MAX_LENGTH = 255;

/** Asks for the name of a new or existing item. */
export function NameDialog({
  confirmLabel,
  error,
  initialName = '',
  isPending,
  onClose,
  onSubmit,
  title,
}: {
  confirmLabel: string;
  error: Error | null;
  initialName?: string;
  isPending: boolean;
  onClose: () => void;
  onSubmit: (name: string) => void;
  title: string;
}): ReactElement {
  const { messages } = useFilegrove();
  const [text, setText] = useState(initialName);
  // A name that is not edited stays as it is, also with spaces around it.
  const name = text === initialName ? text : text.trim();
  const isAllowed = isAllowedName(name);

  return (
    <Dialog isPending={isPending} onClose={onClose} title={title}>
      <Form
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault();

          // Enter also gets here while the button is waiting.
          if (!isPending) {
            onSubmit(name);
          }
        }}
      >
        <TextField
          autoFocus
          className={styles.field}
          isInvalid={!isAllowed}
          maxLength={MAX_LENGTH}
          onChange={setText}
          value={text}
        >
          <Label>{messages.columns.name}</Label>
          <Input className={styles.input} dir="auto" onFocus={selectBaseName} />
          <FieldError className={styles.error}>
            {messages.nameNotAllowed}
          </FieldError>
        </TextField>
        <DialogActions
          error={error}
          isConfirmDisabled={name.trim() === '' || !isAllowed}
          isPending={isPending}
          label={confirmLabel}
          onCancel={onClose}
        />
      </Form>
    </Dialog>
  );
}

/** Typing replaces the name but keeps an extension such as .pdf. */
function selectBaseName({ target }: FocusEvent<HTMLInputElement>): void {
  const extensionStart = target.value.lastIndexOf('.');

  target.setSelectionRange(
    0,
    extensionStart > 0 ? extensionStart : target.value.length,
  );
}

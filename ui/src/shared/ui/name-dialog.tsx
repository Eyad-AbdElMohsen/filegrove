import { useState } from 'react';
import type { FocusEvent, ReactElement } from 'react';
import { Form } from 'react-aria-components';
import { useFilegrove } from '../hooks/use-filegrove.js';
import { isAllowedName } from '../utils/is-allowed-name.js';
import { DialogActions } from './dialog-actions.js';
import { Dialog } from './dialog.js';
import styles from './name-dialog.module.css';
import { TextField } from './text-field.js';

/** The longest name that core allows. */
const MAX_LENGTH = 255;

type NameDialogProps = {
  confirmLabel: string;
  error: Error | null;
  initialName?: string;
  isPending: boolean;
  onClose: () => void;
  onSubmit: (name: string) => void;
  title: string;
};

/** Asks for the name of a new or existing item. */
export function NameDialog({
  confirmLabel,
  error,
  initialName = '',
  isPending,
  onClose,
  onSubmit,
  title,
}: NameDialogProps): ReactElement {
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
          errorText={messages.nameNotAllowed}
          isInvalid={!isAllowed}
          label={messages.columns.name}
          maxLength={MAX_LENGTH}
          onChange={setText}
          onInputFocus={selectBaseName}
          value={text}
        />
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

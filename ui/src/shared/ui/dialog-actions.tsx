import type { ReactElement } from 'react';
import { useFilegrove } from '../hooks/use-filegrove.js';
import { Button } from './button.js';
import styles from './dialog-actions.module.css';
import { ErrorText } from './error-text.js';

type DialogActionsProps = {
  /** For when "Cancel" could be misunderstood. */
  cancelLabel?: string;
  error: Error | null;
  isConfirmDisabled: boolean;
  /** For what nobody can undo. */
  isDangerous?: boolean;
  isPending: boolean;
  label: string;
  onCancel: () => void;
  /** Leave it out inside a form, which the button then submits. */
  onConfirm?: () => void;
};

/** The end of a dialog: what went wrong, and the buttons. */
export function DialogActions({
  cancelLabel,
  error,
  isConfirmDisabled,
  isDangerous = false,
  isPending,
  label,
  onCancel,
  onConfirm,
}: DialogActionsProps): ReactElement {
  const { messages } = useFilegrove();

  return (
    <>
      <ErrorText error={error} />
      <div className={styles.actions}>
        <Button isDisabled={isPending} onPress={onCancel}>
          {cancelLabel ?? messages.cancel}
        </Button>
        <Button
          isDisabled={isConfirmDisabled}
          isPending={isPending}
          onPress={onConfirm}
          type={onConfirm ? 'button' : 'submit'}
          variant={isDangerous ? 'danger' : 'primary'}
        >
          {label}
        </Button>
      </div>
    </>
  );
}

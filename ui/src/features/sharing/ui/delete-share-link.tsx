import { useEffect } from 'react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { DialogActions } from '../../../shared/ui/dialog-actions.js';
import { useDeleteShareLink } from '../hooks/use-delete-share-link.js';
import { useOpenerFocus } from '../hooks/use-opener-focus.js';
import styles from './delete-share-link.module.css';

type DeleteShareLinkProps = {
  onCancel: () => void;
  shareLinkId: string;
};

/** Asks first, because the link stops for everyone who has it. */
export function DeleteShareLink({
  onCancel,
  shareLinkId,
}: DeleteShareLinkProps): ReactElement {
  const { messages } = useFilegrove();
  const deleteLink = useDeleteShareLink();
  const ref = useOpenerFocus<HTMLDivElement>();

  // Screen readers read the question when it gets the focus.
  useEffect(() => {
    ref.current?.focus();
  }, [ref]);

  return (
    <div
      aria-label={messages.deleteLinkQuestion}
      className={styles.question}
      ref={ref}
      role="group"
      tabIndex={-1}
    >
      <p>{messages.deleteLinkQuestion}</p>
      <DialogActions
        error={deleteLink.error}
        isConfirmDisabled={false}
        isDangerous
        isPending={deleteLink.isPending}
        label={messages.deleteForGood}
        onCancel={onCancel}
        onConfirm={() => {
          deleteLink.mutate(shareLinkId);
        }}
      />
    </div>
  );
}

import { useEffect } from 'react';
import type { ReactElement } from 'react';
import { DialogActions } from '../../../common/components/dialog-actions.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useOpenerFocus } from '../../../common/hooks/use-opener-focus.hook.js';
import { useDeleteShareLink } from '../hooks/use-delete-share-link.hook.js';
import styles from './delete-share-link.module.css';

/** Asks first, because the link stops for everyone who has it. */
export function DeleteShareLink({
  nodeId,
  onCancel,
  shareLinkId,
}: {
  nodeId: string;
  onCancel: () => void;
  shareLinkId: string;
}): ReactElement {
  const { messages } = useFilegrove();
  const deleteLink = useDeleteShareLink(nodeId);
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

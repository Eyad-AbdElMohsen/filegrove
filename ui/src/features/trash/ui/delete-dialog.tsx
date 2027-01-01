import type { NodeView } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { DialogActions } from '../../../shared/ui/dialog-actions.js';
import { Dialog } from '../../../shared/ui/dialog.js';
import { useDeleteNodes } from '../hooks/use-delete-nodes.js';
import styles from './delete-dialog.module.css';

type DeleteDialogProps = {
  nodes: NodeView[];
  onClose: () => void;
};

/** Nothing can bring the items back, so this asks first. */
export function DeleteDialog({
  nodes,
  onClose,
}: DeleteDialogProps): ReactElement {
  const { messages } = useFilegrove();
  const deleteNodes = useDeleteNodes();

  return (
    <Dialog
      isPending={deleteNodes.isPending}
      onClose={onClose}
      title={messages.deleteTitle(nodes.length)}
    >
      {/* A selection can have items that are not in view. */}
      <ul className={styles.names}>
        {nodes.map(({ id, name }) => (
          <li className={styles.name} key={id}>
            <bdi>{name}</bdi>
          </li>
        ))}
      </ul>
      <p>{messages.deleteExplanation}</p>
      <DialogActions
        error={deleteNodes.error}
        isConfirmDisabled={false}
        isDangerous
        isPending={deleteNodes.isPending}
        label={messages.actions.delete}
        onCancel={onClose}
        onConfirm={() => {
          deleteNodes.mutate(
            nodes.map(({ id }) => id),
            { onSuccess: onClose },
          );
        }}
      />
    </Dialog>
  );
}

import type { ReactElement } from 'react';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { DialogActions } from '../../../common/components/dialog-actions.component.js';
import { Dialog } from '../../../common/components/dialog.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useDeleteNodes } from '../hooks/use-delete-nodes.hook.js';
import styles from './delete-dialog.module.css';

/** Nothing can bring the items back, so this asks first. */
export function DeleteDialog({
  nodes,
  onClose,
}: {
  nodes: Schemas['NodeViewResponseDto'][];
  onClose: () => void;
}): ReactElement {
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

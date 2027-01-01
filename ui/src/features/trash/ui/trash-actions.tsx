import { useState } from 'react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { Button } from '../../../shared/ui/button.js';
import { ErrorText } from '../../../shared/ui/error-text.js';
import { useLocationNodes } from '../../items/index.js';
import { useChangeWholeTrash } from '../hooks/use-change-whole-trash.js';
import { EmptyTrashDialog } from './empty-trash-dialog.js';
import styles from './trash-actions.module.css';

/** What can be done with everything in the trash. */
export function TrashActions(): ReactElement | null {
  const { messages } = useFilegrove();
  const { data: nodes } = useLocationNodes({ section: 'trash' });
  const changeTrash = useChangeWholeTrash();
  const [isAsking, setIsAsking] = useState(false);

  if (!nodes?.length && !isAsking && !changeTrash.error) {
    return null;
  }

  return (
    <div className={styles.actions}>
      <Button
        isPending={changeTrash.isPending}
        onPress={() => {
          changeTrash.mutate('restore');
        }}
      >
        {messages.restoreAll}
      </Button>
      <Button
        isDisabled={changeTrash.isPending}
        onPress={() => {
          setIsAsking(true);
        }}
      >
        {messages.emptyTrash}
      </Button>
      <ErrorText error={changeTrash.error} />
      {isAsking && (
        <EmptyTrashDialog
          onClose={() => {
            setIsAsking(false);
          }}
        />
      )}
    </div>
  );
}

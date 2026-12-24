import type { ReactElement } from 'react';
import type { DragItem } from 'react-aria';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import styles from './drag-preview.module.css';

/** What follows the pointer during a drag. */
export function DragPreview({ items }: { items: DragItem[] }): ReactElement {
  const { messages } = useFilegrove();

  return (
    <div className={styles.preview}>
      {items.length === 1 ? (
        <bdi>{items[0]?.['text/plain']}</bdi>
      ) : (
        messages.itemCount(items.length)
      )}
    </div>
  );
}

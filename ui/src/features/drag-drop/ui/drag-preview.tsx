import type { ReactElement } from 'react';
import type { DragItem } from 'react-aria';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import styles from './drag-preview.module.css';

type DragPreviewProps = { items: DragItem[] };

/** What follows the pointer during a drag. */
export function DragPreview({ items }: DragPreviewProps): ReactElement {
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
